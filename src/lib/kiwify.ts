import { createHmac, timingSafeEqual } from 'crypto'

// Formato real do webhook da Kiwify (mesmo usado pela ZAR Calc):
//   { token?, webhook_event_type, order_id, order_status,
//     Product: { product_id, product_name },
//     Customer: { full_name, email, mobile },
//     Subscription?: { id, status, next_payment, plan: { frequency } },
//     Commissions?: { charge_amount } }
// A assinatura vem como ?signature=HMAC-SHA1(corpo, token) na URL.

export type KiwifyEvento = {
  evento: string
  orderId: string | null
  produtoId: string | null
  produtoNome: string | null
  email: string
  nome: string
  telefone: string | null
  valorCentavos: number | null
  temAssinatura: boolean
  proximoPagamento: Date | null
  frequencia: string | null
}

type Obj = Record<string, unknown>
const obj = (v: unknown): Obj => (v && typeof v === 'object' ? (v as Obj) : {})
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : typeof v === 'number' ? String(v) : null)

function iguais(a: string, b: string) {
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  return ba.length === bb.length && timingSafeEqual(ba, bb)
}

/** Aceita: token no corpo, ?token= na URL ou ?signature= (HMAC-SHA1). */
export function tokenValido(rawBody: string, body: Obj, url: URL): boolean {
  const segredos = (process.env.KIWIFY_WEBHOOK_TOKEN ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (!segredos.length) return false

  const noCorpo = str(body.token)
  const naUrl = url.searchParams.get('token')
  const assinatura = url.searchParams.get('signature')

  return segredos.some((s) => {
    if (noCorpo && iguais(noCorpo, s)) return true
    if (naUrl && iguais(naUrl, s)) return true
    if (assinatura) {
      const esperado = createHmac('sha1', s).update(rawBody).digest('hex')
      if (iguais(assinatura, esperado)) return true
    }
    return false
  })
}

export function lerEvento(body: Obj): KiwifyEvento {
  const customer = obj(body.Customer ?? body.customer)
  const product = obj(body.Product ?? body.product)
  const sub = obj(body.Subscription ?? body.subscription)
  const plan = obj(sub.plan)
  const comm = obj(body.Commissions)

  const valorRaw = comm.charge_amount ?? comm.product_base_price ?? body.charge_amount
  const valor = valorRaw != null && !isNaN(Number(valorRaw)) ? Math.round(Number(valorRaw)) : null

  const proximo = str(sub.next_payment) ?? str(sub.next_billing_date) ?? str(body.next_billing_date)
  const proximoData = proximo ? new Date(proximo) : null

  return {
    evento: str(body.webhook_event_type) ?? str(body.event) ?? '',
    orderId: str(body.order_id),
    produtoId: str(product.product_id) ?? str(body.product_id),
    produtoNome: str(product.product_name) ?? str(body.product_name),
    email: (str(customer.email) ?? str(body.customer_email) ?? '').toLowerCase(),
    nome: str(customer.full_name) ?? str(customer.name) ?? str(customer.first_name) ?? str(body.customer_name) ?? '',
    telefone: str(customer.mobile) ?? str(customer.phone) ?? null,
    valorCentavos: valor,
    temAssinatura: Object.keys(sub).length > 0 || !!str(body.subscription_id),
    proximoPagamento: proximoData && !isNaN(proximoData.getTime()) ? proximoData : null,
    frequencia: str(plan.frequency) ?? str(plan.frequency_type),
  }
}

const lista = (v: string | undefined) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean)

/** Classifica o produto pelo ID configurado; se não configurado, pelo nome. */
export function classificarProduto(produtoId: string | null, produtoNome: string | null): 'comunidade' | 'calculadora' | 'outro' {
  const idsCom = lista(process.env.KIWIFY_PRODUCT_COMUNIDADE)
  const idsCalc = lista(process.env.KIWIFY_PRODUCT_CALCULADORA)
  if (produtoId && idsCom.includes(produtoId)) return 'comunidade'
  if (produtoId && idsCalc.includes(produtoId)) return 'calculadora'
  // Sem IDs cadastrados para aquele lado, usa o nome do produto como pista
  const nome = (produtoNome ?? '').toLowerCase()
  if (!idsCalc.length && /calc/.test(nome)) return 'calculadora'
  if (!idsCom.length && /comunidade/.test(nome)) return 'comunidade'
  return 'outro'
}

const FREQ_MESES: Record<string, number> = {
  weekly: 0.25, monthly: 1, month: 1, bimonthly: 2, quarterly: 3, semiannual: 6, semiannually: 6,
  annual: 12, annually: 12, yearly: 12, year: 12,
}

/**
 * Até quando a compra dá acesso à comunidade.
 * Assinatura: próximo pagamento + 5 dias de tolerância (ou a frequência do plano).
 * Pagamento único: COMUNIDADE_ACESSO_DIAS (padrão 365). 0 = vitalício (retorna null).
 */
export function calcularAcesso(ev: KiwifyEvento, agora = new Date()): { expiraEm: Date | null; vitalicio: boolean } {
  const TOLERANCIA = 5 * 24 * 60 * 60 * 1000
  if (ev.temAssinatura) {
    if (ev.proximoPagamento && ev.proximoPagamento > agora) {
      return { expiraEm: new Date(ev.proximoPagamento.getTime() + TOLERANCIA), vitalicio: false }
    }
    const meses = FREQ_MESES[(ev.frequencia ?? '').toLowerCase()] ?? 1
    const d = new Date(agora)
    if (meses < 1) d.setDate(d.getDate() + 7)
    else d.setMonth(d.getMonth() + meses)
    return { expiraEm: new Date(d.getTime() + TOLERANCIA), vitalicio: false }
  }
  const dias = Number(process.env.COMUNIDADE_ACESSO_DIAS ?? '365')
  if (dias === 0) return { expiraEm: null, vitalicio: true }
  return { expiraEm: new Date(agora.getTime() + (isNaN(dias) ? 365 : dias) * 86400000), vitalicio: false }
}

export const EVENTOS_LIBERAM = ['order_approved', 'subscription_renewed', 'subscription_active', 'subscription_reactivated']
export const EVENTOS_CORTAM_JA = ['order_refunded', 'chargeback']
export const EVENTOS_CANCELAM = ['subscription_canceled']
