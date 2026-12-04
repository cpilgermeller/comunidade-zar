export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Navbar } from '@/components/navbar'
import { carregarCentral } from '@/lib/central'
import { MOTIVOS, type Motivo } from '@/lib/mensagens'
import { ContatoCard, TheMembersButton } from '@/components/central-contato'
import {
  LayoutDashboard, Users, Calculator, AlertTriangle, MessageCircle, ShoppingCart,
  CheckCircle2, ArrowLeft, Clock,
} from 'lucide-react'

const fmtData = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'America/Sao_Paulo' }) : '—'
const fmtDataHora = (d: Date | string) =>
  new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })
const fmtReais = (c: number | null) => (c == null ? '' : (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))

const PLANO_COR: Record<string, string> = { silver: '#94a3b8', gold: '#d4a017', diamond: '#38bdf8' }

function Numero({ rotulo, valor, destaque, dica }: { rotulo: string; valor: number | string; destaque?: string; dica?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm" title={dica}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{rotulo}</p>
      <p className="text-3xl font-extrabold mt-1 tabular-nums" style={{ color: destaque ?? '#111827' }}>{valor}</p>
    </div>
  )
}

export default async function CentralPage() {
  const session = await getSession()
  if (!session || session.role !== 'admin') redirect('/')

  const c = await carregarCentral()
  const com = c.comunidade
  const calc = c.calcResumo
  const alertas = c.theMembersPendentes.length + c.problemasCalc.length + c.vendas.filter((v) => v.status === 'erro').length

  const contatosPorMotivo = c.contatos.reduce<Record<string, number>>((acc, x) => ({ ...acc, [x.motivo]: (acc[x.motivo] ?? 0) + 1 }), {})

  return (
    <div className="flex h-full">
      <Navbar />
      <main className="flex-1 overflow-y-auto bg-gray-50/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          {/* Cabeçalho */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#9f1030' }}>
                <LayoutDashboard size={19} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Central ZAR</h1>
                <p className="text-sm text-gray-500">Comunidade + ZAR Calc · atualizado {fmtDataHora(c.agora)}</p>
              </div>
            </div>
            <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-800 inline-flex items-center gap-1">
              <ArrowLeft size={14} /> Painel do fórum
            </Link>
          </div>

          {/* Resumo do que fazer */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a href="#mensagens" className="rounded-2xl p-4 text-white shadow-sm hover:opacity-95" style={{ background: 'linear-gradient(135deg,#059669,#047857)' }}>
              <p className="text-xs font-semibold uppercase opacity-80">Mensagens para enviar</p>
              <p className="text-4xl font-extrabold">{c.contatos.length}</p>
              {c.novasMensagens > 0 && <p className="text-xs opacity-90">{c.novasMensagens} nova(s) desde a última visita</p>}
            </a>
            <a href="#atencao" className="rounded-2xl p-4 text-white shadow-sm hover:opacity-95" style={{ background: alertas ? 'linear-gradient(135deg,#dc2626,#9f1030)' : 'linear-gradient(135deg,#64748b,#475569)' }}>
              <p className="text-xs font-semibold uppercase opacity-80">Precisa da sua atenção</p>
              <p className="text-4xl font-extrabold">{alertas}</p>
              <p className="text-xs opacity-90">The Members, cadastros e erros</p>
            </a>
            <a href="#vendas" className="rounded-2xl p-4 text-white shadow-sm hover:opacity-95" style={{ background: 'linear-gradient(135deg,#1e3a5f,#1d4ed8)' }}>
              <p className="text-xs font-semibold uppercase opacity-80">Alunos ativos (total)</p>
              <p className="text-4xl font-extrabold">{com.ativos + (calc?.pagos ?? 0)}</p>
              <p className="text-xs opacity-90">{com.ativos} na comunidade · {calc?.pagos ?? '?'} assinantes da calculadora</p>
            </a>
          </div>

          {/* Comunidade */}
          <section>
            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
              <Users size={16} className="text-[#9f1030]" /> Comunidade (fórum)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <Numero rotulo="Ativos" valor={com.ativos} destaque="#9f1030" />
              <Numero rotulo="Vencem em 30 dias" valor={com.vencendo30.length} destaque={com.vencendo30.length ? '#d97706' : undefined} />
              <Numero rotulo="Expirados" valor={com.expirados} />
              <Numero rotulo="Novos (30 dias)" valor={com.novos30} destaque="#059669" />
              <Numero rotulo="Vitalícios" valor={com.vitalicios} dica={`${com.semData} ativo(s) sem data de vencimento cadastrada`} />
            </div>
            {com.semData > 0 && (
              <p className="text-xs text-gray-500 mt-2">{com.semData} membro(s) ativo(s) sem data de vencimento. Se não forem vitalícios, ajuste no painel do fórum.</p>
            )}
          </section>

          {/* Calculadora */}
          <section>
            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
              <Calculator size={16} className="text-blue-700" /> ZAR Calc
            </h2>
            {!c.calc.ok || !calc ? (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 text-sm">
                <strong>Não consegui ler a calculadora.</strong> {!c.calc.ok && c.calc.erro}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                  <Numero rotulo="Assinantes" valor={calc.pagos} destaque="#1d4ed8" />
                  <Numero rotulo="Teste com cartão" valor={calc.testeCartao} destaque="#0891b2" dica="Viram assinantes sozinhos ao fim dos 7 dias" />
                  <Numero rotulo="Teste grátis (antigo)" valor={calc.emTeste} />
                  <Numero rotulo="Esgotaram o grátis" valor={calc.trialEsgotado} destaque={calc.trialEsgotado ? '#d97706' : undefined} />
                  <Numero rotulo="Teste encerrado" valor={calc.trialExpirado} />
                  <Numero rotulo="Pagamento pendente" valor={calc.pendentes.length} destaque={calc.pendentes.length ? '#dc2626' : undefined} />
                  <Numero rotulo="Cálculos no mês" valor={calc.calculosMes} destaque="#059669" />
                </div>
                {calc.pagos > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm mt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-2">Assinantes por plano</p>
                    <div className="flex h-4 rounded-full overflow-hidden bg-gray-100">
                      {calc.porPlano.filter((p) => p.qtd).map((p) => (
                        <div key={p.plano} style={{ width: `${(p.qtd / calc.pagos) * 100}%`, background: PLANO_COR[p.plano] }} title={`${p.plano}: ${p.qtd}`} />
                      ))}
                    </div>
                    <div className="flex gap-4 mt-2 text-xs text-gray-600">
                      {calc.porPlano.map((p) => (
                        <span key={p.plano} className="inline-flex items-center gap-1.5 capitalize">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: PLANO_COR[p.plano] }} /> {p.plano}: <strong>{p.qtd}</strong>
                        </span>
                      ))}
                      <span className="ml-auto text-gray-400">{calc.novos7} conta(s) nova(s) nos últimos 7 dias</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Atenção */}
          <section id="atencao">
            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
              <AlertTriangle size={16} className="text-red-600" /> Precisa da sua atenção
            </h2>
            {alertas === 0 ? (
              <div className="bg-white border border-gray-100 rounded-2xl p-4 text-sm text-gray-500 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600" /> Tudo em dia.
              </div>
            ) : (
              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm divide-y divide-gray-100">
                {c.theMembersPendentes.map((v) => (
                  <div key={v.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm">
                      <p className="font-semibold text-gray-900">
                        {v.evento === 'order_refunded' || v.evento === 'chargeback' ? 'Remover da The Members' : 'Liberar na The Members'}: {v.nome ?? v.email}
                      </p>
                      <p className="text-xs text-gray-500">{v.email} · {v.produtoNome} · {fmtDataHora(v.createdAt)}</p>
                    </div>
                    <TheMembersButton vendaId={v.id} />
                  </div>
                ))}
                {c.problemasCalc.map(({ venda, problema }) => (
                  <div key={venda.id} className="p-4 text-sm">
                    <p className="font-semibold text-gray-900">Calculadora: {venda.nome ?? venda.email}</p>
                    <p className="text-xs text-red-700">{problema}</p>
                    <p className="text-xs text-gray-500">{venda.email} · {venda.produtoNome} · comprou em {fmtDataHora(venda.createdAt)}</p>
                  </div>
                ))}
                {c.vendas.filter((v) => v.status === 'erro').map((v) => (
                  <div key={v.id} className="p-4 text-sm">
                    <p className="font-semibold text-gray-900">Erro ao processar venda: {v.email}</p>
                    <p className="text-xs text-red-700">{v.detalhe}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Mensagens */}
          <section id="mensagens">
            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase tracking-wide mb-1">
              <MessageCircle size={16} className="text-emerald-600" /> Mensagens para enviar ({c.contatos.length})
            </h2>
            <p className="text-xs text-gray-500 mb-3">
              Revise o texto, clique em <strong>Abrir no WhatsApp</strong>, envie e volte aqui para marcar como enviada.
              {Object.entries(contatosPorMotivo).map(([m, n]) => ` · ${MOTIVOS[m as Motivo]?.titulo ?? m}: ${n}`)}
            </p>
            {c.contatos.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-2xl p-4 text-sm text-gray-500 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600" /> Nenhuma mensagem pendente.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {c.contatos.map((x) => {
                  const m = MOTIVOS[x.motivo as Motivo]
                  return (
                    <ContatoCard key={x.id} id={x.id} titulo={m?.titulo ?? x.motivo} cor={m?.cor ?? '#334155'}
                      nome={x.nome} email={x.email} telefone={x.telefone} mensagem={x.mensagem} criadoEm={fmtDataHora(x.createdAt)} />
                  )
                })}
              </div>
            )}
          </section>

          {/* Vencimentos */}
          <section>
            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
              <Clock size={16} className="text-amber-600" /> Acessos perto do fim
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
                <p className="text-xs font-semibold text-gray-500 mb-2">Comunidade · próximos 30 dias</p>
                {com.vencendo30.length === 0 ? <p className="text-sm text-gray-400">Ninguém.</p> : (
                  <ul className="text-sm divide-y divide-gray-50">
                    {com.vencendo30.map((m) => (
                      <li key={m.id} className="py-1.5 flex justify-between gap-2"><span className="truncate">{m.name}</span><span className="text-amber-700 tabular-nums">{fmtData(m.accessExpiresAt)}</span></li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
                <p className="text-xs font-semibold text-gray-500 mb-2">Calculadora · renovam em 7 dias ou pendentes</p>
                {!calc || calc.vencendo7.length + calc.pendentes.length === 0 ? <p className="text-sm text-gray-400">Ninguém.</p> : (
                  <ul className="text-sm divide-y divide-gray-50">
                    {[...calc.pendentes, ...calc.vencendo7].map((a) => (
                      <li key={a.id} className="py-1.5 flex justify-between gap-2">
                        <span className="truncate">{a.nome} <span className="text-gray-400 capitalize">· {a.plano}</span></span>
                        <span className={`tabular-nums ${a.situacao === 'pagamento_pendente' ? 'text-red-600' : 'text-amber-700'}`}>
                          {a.situacao === 'pagamento_pendente' ? 'pendente' : fmtData(a.periodo_expira_em)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* Vendas */}
          <section id="vendas">
            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
              <ShoppingCart size={16} className="text-blue-700" /> Últimos eventos da Kiwify
            </h2>
            {c.vendas.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-2xl p-4 text-sm text-gray-500">
                Nenhum evento recebido ainda. Assim que o webhook estiver configurado na Kiwify, as vendas aparecem aqui.
              </div>
            ) : (
              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-[11px] uppercase text-gray-400 text-left">
                    <tr><th className="p-3">Quando</th><th className="p-3">Aluno</th><th className="p-3">Produto</th><th className="p-3">Evento</th><th className="p-3">Resultado</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {c.vendas.map((v) => (
                      <tr key={v.id} className="align-top">
                        <td className="p-3 whitespace-nowrap text-gray-500 tabular-nums">{fmtDataHora(v.createdAt)}</td>
                        <td className="p-3"><p className="font-medium text-gray-900">{v.nome ?? '—'}</p><p className="text-xs text-gray-500">{v.email}</p></td>
                        <td className="p-3"><span className="capitalize">{v.produto}</span><p className="text-xs text-gray-400">{v.produtoNome} {fmtReais(v.valorCentavos)}</p></td>
                        <td className="p-3 text-gray-600">{v.evento}</td>
                        <td className="p-3 text-xs">
                          <span className={v.status === 'erro' ? 'text-red-600 font-semibold' : v.status === 'ignorado' ? 'text-gray-400' : 'text-emerald-700'}>{v.detalhe}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
