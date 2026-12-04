import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { sendWelcomeEmail } from '@/lib/email'
import {
  tokenValido, lerEvento, classificarProduto, calcularAcesso,
  EVENTOS_LIBERAM, EVENTOS_CORTAM_JA, EVENTOS_CANCELAM,
} from '@/lib/kiwify'
import { montarMensagem } from '@/lib/mensagens'

// Recebe TODAS as vendas da Kiwify (comunidade e calculadora):
//  - registra cada evento na tabela Venda (painel da Central);
//  - comunidade: cria/renova/corta o acesso ao fórum e envia e-mail para criar senha;
//  - calculadora: só registra — quem cadastra é a própria ZAR Calc (o painel confere).

export async function POST(req: NextRequest) {
  const raw = await req.text()
  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ error: 'Body inválido' }, { status: 400 })
  }

  if (!tokenValido(raw, body, req.nextUrl)) {
    console.warn('[kiwify] token inválido ou KIWIFY_WEBHOOK_TOKEN ausente')
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
  }

  const ev = lerEvento(body)
  const produto = classificarProduto(ev.produtoId, ev.produtoNome)
  console.log(`[kiwify] ${ev.evento} | ${produto} | ${ev.email} | produto=${ev.produtoId}`)

  const registrar = (status: string, detalhe: string, theMembers = 'nao_aplica') =>
    db.venda.create({
      data: {
        orderId: ev.orderId, evento: ev.evento || 'desconhecido', produto,
        produtoId: ev.produtoId, produtoNome: ev.produtoNome,
        email: ev.email || '(sem e-mail)', nome: ev.nome || null, telefone: ev.telefone,
        valorCentavos: ev.valorCentavos, status, detalhe, theMembers,
      },
    })

  if (!ev.email) {
    await registrar('ignorado', 'Evento sem e-mail do comprador')
    return NextResponse.json({ ok: true, ignored: 'sem e-mail' })
  }

  if (produto !== 'comunidade') {
    const detalhe = produto === 'calculadora'
      ? 'Cadastro feito pela ZAR Calc; conferência no painel'
      : 'Produto não reconhecido. Configure KIWIFY_PRODUCT_COMUNIDADE / KIWIFY_PRODUCT_CALCULADORA'
    await registrar(produto === 'calculadora' ? 'processado' : 'ignorado', detalhe)
    return NextResponse.json({ ok: true, produto })
  }

  // ── Comunidade ────────────────────────────────────────────────────────────
  try {
    if (EVENTOS_LIBERAM.includes(ev.evento)) {
      const { expiraEm, vitalicio } = calcularAcesso(ev)
      const existente = await db.user.findUnique({ where: { email: ev.email } })

      if (!existente) {
        // Conta + link de senha numa única escrita: ou cria os dois, ou nenhum
        const token = randomBytes(32).toString('hex')
        const user = await db.user.create({
          data: {
            name: ev.nome || ev.email.split('@')[0],
            email: ev.email,
            password: await bcrypt.hash(randomBytes(16).toString('hex'), 12),
            phone: ev.telefone,
            role: 'member',
            isLifetime: vitalicio,
            accessExpiresAt: expiraEm,
            memberSince: new Date(),
            passwordResetTokens: { create: { token, expiresAt: new Date(Date.now() + 7 * 86400000) } },
          },
        })

        let detalhe = 'Conta criada no fórum'
        try {
          await sendWelcomeEmail({ to: ev.email, name: user.name, token })
          detalhe += ' e e-mail de senha enviado'
        } catch (err) {
          console.error('[kiwify] falha no e-mail de boas-vindas:', err)
          detalhe += ' — ATENÇÃO: e-mail NÃO enviado (' + String(err).slice(0, 120) + ')'
        }

        await db.contato.upsert({
          where: { chave: `boas_vindas_comunidade:${ev.email}` },
          update: {},
          create: {
            chave: `boas_vindas_comunidade:${ev.email}`, produto: 'comunidade', motivo: 'boas_vindas_comunidade',
            nome: user.name, email: ev.email, telefone: ev.telefone,
            mensagem: montarMensagem('boas_vindas_comunidade', user.name, {
              link: `${(process.env.NEXT_PUBLIC_BASE_URL ?? '').replace(/\/$/, '')}/definir-senha?token=${token}`,
            }),
          },
        })
        await registrar('processado', detalhe, 'pendente')
        return NextResponse.json({ ok: true, acao: 'criado', userId: user.id })
      }

      // Já existe: renova (nunca encurta um acesso maior que já exista)
      const manterAtual = existente.accessExpiresAt && expiraEm && existente.accessExpiresAt > expiraEm
      await db.user.update({
        where: { id: existente.id },
        data: {
          blocked: false,
          isLifetime: existente.isLifetime || vitalicio,
          accessExpiresAt: existente.isLifetime || vitalicio ? null : manterAtual ? existente.accessExpiresAt : expiraEm,
          phone: existente.phone ?? ev.telefone,
        },
      })
      const primeiraCompra = ev.evento === 'order_approved'
      await registrar('processado', 'Acesso ao fórum renovado', primeiraCompra ? 'pendente' : 'nao_aplica')
      return NextResponse.json({ ok: true, acao: 'renovado', userId: existente.id })
    }

    if (EVENTOS_CORTAM_JA.includes(ev.evento)) {
      const r = await db.user.updateMany({
        where: { email: ev.email, isLifetime: false, role: 'member' },
        data: { accessExpiresAt: new Date() },
      })
      await registrar('processado', r.count ? 'Acesso ao fórum encerrado (reembolso/chargeback). Remover também da The Members.' : 'Usuário não encontrado no fórum', r.count ? 'pendente' : 'nao_aplica')
      return NextResponse.json({ ok: true, acao: 'cortado' })
    }

    if (EVENTOS_CANCELAM.includes(ev.evento)) {
      // Cancelou a assinatura: mantém o acesso até o fim do período já pago.
      await registrar('processado', 'Assinatura cancelada — acesso segue até o fim do período pago')
      return NextResponse.json({ ok: true, acao: 'cancelado' })
    }

    await registrar('ignorado', 'Evento sem ação automática')
    return NextResponse.json({ ok: true, ignored: ev.evento })
  } catch (err) {
    console.error('[kiwify] erro ao processar:', err)
    try { await registrar('erro', String(err).slice(0, 300)) } catch {}
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
