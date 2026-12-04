import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { carregarCentral } from '@/lib/central'

// Resumo da Central em JSON, para verificações automáticas (Claude / agendamentos).
// Autenticação: Authorization: Bearer <CENTRAL_API_TOKEN>

function autorizado(req: NextRequest) {
  const esperado = process.env.CENTRAL_API_TOKEN ?? ''
  const recebido = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!esperado || !recebido) return false
  const a = Buffer.from(esperado)
  const b = Buffer.from(recebido)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function GET(req: NextRequest) {
  if (!autorizado(req)) return NextResponse.json({ error: 'não autorizado' }, { status: 401 })

  const c = await carregarCentral()
  const calc = c.calcResumo
  return NextResponse.json({
    atualizadoEm: c.agora,
    comunidade: {
      ativos: c.comunidade.ativos,
      vencem30dias: c.comunidade.vencendo30.map((m) => ({ nome: m.name, email: m.email, vence: m.accessExpiresAt })),
      expirados: c.comunidade.expirados,
      novos30dias: c.comunidade.novos30,
      semDataDeVencimento: c.comunidade.semData,
    },
    calculadora: c.calc.ok && calc
      ? {
          assinantes: calc.pagos,
          porPlano: calc.porPlano,
          testeComCartao: calc.testeCartao,
          testeGratisAntigo: calc.emTeste,
          esgotaramGratis: calc.trialEsgotado,
          testeEncerrado: calc.trialExpirado,
          pagamentoPendente: calc.pendentes.map((a) => ({ nome: a.nome, email: a.email, plano: a.plano })),
          novos7dias: calc.novos7,
          calculosNoMes: calc.calculosMes,
        }
      : { erro: c.calc.ok ? null : c.calc.erro },
    pendencias: {
      mensagensParaEnviar: c.contatos.map((x) => ({ motivo: x.motivo, nome: x.nome, telefone: x.telefone, desde: x.createdAt })),
      theMembers: c.theMembersPendentes.map((v) => ({ nome: v.nome, email: v.email, evento: v.evento, quando: v.createdAt })),
      cadastrosCalculadoraComProblema: c.problemasCalc.map((p) => ({ email: p.venda.email, problema: p.problema })),
      vendasComErro: c.vendas.filter((v) => v.status === 'erro').map((v) => ({ email: v.email, detalhe: v.detalhe })),
    },
    novasMensagensCriadasAgora: c.novasMensagens,
  })
}
