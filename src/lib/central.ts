import { db } from '@/lib/db'
import { montarMensagem, type Motivo } from '@/lib/mensagens'

// ── Dados da ZAR Calc ────────────────────────────────────────────────────────

export type AlunoCalc = {
  id: string
  nome: string
  escritorio: string
  email: string
  whatsapp: string | null
  ativo: boolean
  criado_em: string | null
  origem: 'kiwify' | 'stripe' | 'cadastro'
  plano: string
  status: string | null
  situacao: 'teste_cartao' | 'trial_nao_iniciado' | 'trial_ativo' | 'trial_esgotado' | 'trial_expirado' | 'pago_ativo' | 'pagamento_pendente' | 'cancelado'
  trial_expira_em: string | null
  periodo_expira_em: string | null
  calculos_total: number
  calculos_mes: number
  ultimo_calculo_em: string | null
}

export type CalcResultado =
  | { ok: true; alunos: AlunoCalc[]; limiteTrial: number }
  | { ok: false; erro: string }

export async function buscarCalc(): Promise<CalcResultado> {
  const base = (process.env.CALC_API_URL ?? '').replace(/\/$/, '')
  const token = process.env.INTEGRACAO_TOKEN
  if (!base || !token) return { ok: false, erro: 'CALC_API_URL ou INTEGRACAO_TOKEN não configurado no fórum' }
  try {
    const res = await fetch(`${base}/api/integracao/alunos`, {
      headers: { 'X-Integracao-Token': token },
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    })
    if (!res.ok) return { ok: false, erro: `Calculadora respondeu ${res.status}: ${(await res.text()).slice(0, 200)}` }
    const data = await res.json()
    return { ok: true, alunos: data.alunos ?? [], limiteTrial: data.limite_trial ?? 10 }
  } catch (err) {
    return { ok: false, erro: `Não consegui falar com a calculadora: ${String(err).slice(0, 200)}` }
  }
}

/** Pede à calculadora um link de criar senha (válido 7 dias) para o aluno. */
export async function gerarLinkCalc(email: string): Promise<string | null> {
  const base = (process.env.CALC_API_URL ?? '').replace(/\/$/, '')
  const token = process.env.INTEGRACAO_TOKEN
  if (!base || !token) return null
  try {
    const res = await fetch(`${base}/api/integracao/link-acesso`, {
      method: 'POST',
      headers: { 'X-Integracao-Token': token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, dias: 7 }),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) return null
    const data = await res.json()
    const front = (process.env.CALC_FRONTEND_URL ?? '').replace(/\/$/, '')
    return front && data.token ? `${front}/redefinir-senha?token=${data.token}` : (data.link ?? null)
  } catch {
    return null
  }
}

// ── Números ─────────────────────────────────────────────────────────────────

const DIA = 86400000
const dentroDe = (iso: string | Date | null | undefined, dias: number, agora: Date) => {
  if (!iso) return false
  const t = new Date(iso).getTime()
  return t >= agora.getTime() && t <= agora.getTime() + dias * DIA
}

export async function resumoComunidade(agora = new Date()) {
  const membros = await db.user.findMany({
    where: { role: 'member' },
    select: { id: true, name: true, email: true, phone: true, blocked: true, isLifetime: true, accessExpiresAt: true, memberSince: true, createdAt: true },
    orderBy: { accessExpiresAt: 'asc' },
  })
  const ativos = membros.filter((m) => !m.blocked && (m.isLifetime || !m.accessExpiresAt || m.accessExpiresAt > agora))
  const vencendo = ativos.filter((m) => !m.isLifetime && dentroDe(m.accessExpiresAt, 30, agora))
  const expirados = membros.filter((m) => !m.isLifetime && m.accessExpiresAt && m.accessExpiresAt <= agora)
  const semData = ativos.filter((m) => !m.isLifetime && !m.accessExpiresAt)
  return {
    total: membros.length,
    ativos: ativos.length,
    vitalicios: ativos.filter((m) => m.isLifetime).length,
    semData: semData.length,
    vencendo30: vencendo,
    expirados: expirados.length,
    bloqueados: membros.filter((m) => m.blocked).length,
    novos30: membros.filter((m) => (m.memberSince ?? m.createdAt) >= new Date(agora.getTime() - 30 * DIA)).length,
  }
}

export function resumoCalc(alunos: AlunoCalc[], agora = new Date()) {
  const por = (s: AlunoCalc['situacao']) => alunos.filter((a) => a.situacao === s)
  const pagos = por('pago_ativo')
  return {
    total: alunos.length,
    pagos: pagos.length,
    porPlano: ['silver', 'gold', 'diamond'].map((p) => ({ plano: p, qtd: pagos.filter((a) => a.plano === p).length })),
    testeCartao: por('teste_cartao').length,
    emTeste: por('trial_ativo').length + por('trial_nao_iniciado').length,
    trialEsgotado: por('trial_esgotado').length,
    trialExpirado: por('trial_expirado').length,
    pendentes: por('pagamento_pendente'),
    cancelados: por('cancelado').length,
    vencendo7: pagos.filter((a) => dentroDe(a.periodo_expira_em, 7, agora)),
    novos7: alunos.filter((a) => a.criado_em && new Date(a.criado_em) >= new Date(agora.getTime() - 7 * DIA)).length,
    calculosMes: alunos.reduce((s, a) => s + a.calculos_mes, 0),
  }
}

// ── Conferência: venda da calculadora virou conta ativa? ─────────────────────

export async function conferirVendasCalc(alunos: AlunoCalc[], agora = new Date()) {
  const vendas = await db.venda.findMany({
    where: { produto: 'calculadora', evento: 'order_approved', createdAt: { gte: new Date(agora.getTime() - 30 * DIA) } },
    orderBy: { createdAt: 'desc' },
  })
  const porEmail = new Map(alunos.map((a) => [a.email, a]))
  const vistos = new Set<string>()
  const problemas: { venda: (typeof vendas)[number]; problema: string }[] = []
  for (const v of vendas) {
    if (vistos.has(v.email)) continue
    vistos.add(v.email)
    // Vendas de menos de 10 minutos ainda podem estar sendo processadas
    if (agora.getTime() - v.createdAt.getTime() < 10 * 60000) continue
    const a = porEmail.get(v.email)
    if (!a) problemas.push({ venda: v, problema: 'Comprou, mas não existe conta na calculadora com este e-mail' })
    else if (a.situacao !== 'pago_ativo') problemas.push({ venda: v, problema: `Conta existe, mas está como "${a.situacao}" (plano ${a.plano})` })
  }
  return problemas
}

// ── Fila de mensagens ───────────────────────────────────────────────────────

type NovoContato = { chave: string; produto: string; motivo: Motivo; nome: string; email: string; telefone: string | null; extra?: Record<string, string>; precisaLink?: boolean }

function candidatosCalc(alunos: AlunoCalc[], agora: Date): NovoContato[] {
  const out: NovoContato[] = []
  const criadoHa = (a: AlunoCalc) => (a.criado_em ? agora.getTime() - new Date(a.criado_em).getTime() : Infinity)
  for (const a of alunos) {
    if (!a.email) continue
    const base = { produto: 'calculadora', nome: a.nome, email: a.email, telefone: a.whatsapp }
    const gratuito = a.origem === 'cadastro'
    if (gratuito && criadoHa(a) <= 7 * DIA && ['trial_ativo', 'trial_nao_iniciado'].includes(a.situacao)) {
      out.push({ ...base, chave: `boas_vindas_gratuito:${a.email}`, motivo: 'boas_vindas_gratuito' })
    }
    if (a.situacao === 'trial_esgotado' && criadoHa(a) <= 60 * DIA) {
      out.push({ ...base, chave: `limite_gratuito:${a.email}`, motivo: 'limite_gratuito' })
    }
    if (a.situacao === 'trial_expirado' && a.trial_expira_em && agora.getTime() - new Date(a.trial_expira_em).getTime() <= 30 * DIA) {
      out.push({ ...base, chave: `teste_encerrado:${a.email}`, motivo: 'teste_encerrado' })
    }
    if (a.situacao === 'teste_cartao' && criadoHa(a) < 2 * DIA) {
      out.push({ ...base, chave: `boas_vindas_teste_cartao:${a.email}`, motivo: 'boas_vindas_teste_cartao' })
    }
    if (a.situacao === 'teste_cartao' && a.calculos_total === 0 && criadoHa(a) >= 2 * DIA &&
        a.trial_expira_em && new Date(a.trial_expira_em) > agora) {
      out.push({
        ...base, chave: `teste_sem_uso:${a.email}`, motivo: 'teste_sem_uso',
        extra: { data: new Date(a.trial_expira_em).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) },
      })
    }
    if (a.origem === 'kiwify' && criadoHa(a) <= 7 * DIA) {
      out.push({ ...base, chave: `boas_vindas_compra_calc:${a.email}`, motivo: 'boas_vindas_compra_calc', precisaLink: true })
    }
    if (a.situacao === 'pagamento_pendente') {
      out.push({ ...base, chave: `pagamento_pendente_calc:${a.email}:${(a.periodo_expira_em ?? '').slice(0, 10)}`, motivo: 'pagamento_pendente_calc' })
    }
  }
  return out
}

async function candidatosComunidade(agora: Date): Promise<NovoContato[]> {
  const membros = await db.user.findMany({
    where: { role: 'member', blocked: false, isLifetime: false, accessExpiresAt: { gt: agora, lte: new Date(agora.getTime() + 15 * DIA) } },
    select: { name: true, email: true, phone: true, accessExpiresAt: true },
  })
  return membros.map((m) => ({
    chave: `acesso_expirando_comunidade:${m.email}:${m.accessExpiresAt!.toISOString().slice(0, 10)}`,
    produto: 'comunidade', motivo: 'acesso_expirando_comunidade' as Motivo,
    nome: m.name, email: m.email, telefone: m.phone,
    extra: { data: m.accessExpiresAt!.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) },
  }))
}

/** Cria na fila as mensagens que ainda não existem. Retorna quantas foram criadas. */
export async function sincronizarContatos(alunosCalc: AlunoCalc[] | null, agora = new Date()): Promise<number> {
  const candidatos = [...(alunosCalc ? candidatosCalc(alunosCalc, agora) : []), ...(await candidatosComunidade(agora))]
  if (!candidatos.length) return 0
  const existentes = new Set(
    (await db.contato.findMany({ where: { chave: { in: candidatos.map((c) => c.chave) } }, select: { chave: true } })).map((c) => c.chave),
  )
  const novos = candidatos.filter((c) => !existentes.has(c.chave))
  for (const c of novos) {
    if (c.precisaLink) {
      const link = await gerarLinkCalc(c.email)
      if (!link) continue // tenta de novo na próxima sincronização
      c.extra = { ...c.extra, link }
    }
    await db.contato.create({
      data: {
        chave: c.chave, produto: c.produto, motivo: c.motivo, nome: c.nome, email: c.email, telefone: c.telefone,
        mensagem: montarMensagem(c.motivo, c.nome, c.extra),
      },
    }).catch(() => {}) // corrida entre duas abas: a chave única impede duplicar
  }
  return novos.length
}

/** Tudo que o painel e a verificação automática precisam, de uma vez. */
export async function carregarCentral() {
  const agora = new Date()
  const calc = await buscarCalc()
  const novasMensagens = await sincronizarContatos(calc.ok ? calc.alunos : null, agora)
  const [comunidade, contatos, vendas, theMembersPendentes, problemasCalc] = await Promise.all([
    resumoComunidade(agora),
    db.contato.findMany({ where: { status: 'pendente' }, orderBy: { createdAt: 'desc' } }),
    db.venda.findMany({ orderBy: { createdAt: 'desc' }, take: 25 }),
    db.venda.findMany({ where: { theMembers: 'pendente' }, orderBy: { createdAt: 'desc' } }),
    calc.ok ? conferirVendasCalc(calc.alunos, agora) : Promise.resolve([]),
  ])
  return {
    agora,
    calc,
    calcResumo: calc.ok ? resumoCalc(calc.alunos, agora) : null,
    comunidade,
    contatos,
    vendas,
    theMembersPendentes,
    problemasCalc,
    novasMensagens,
  }
}
