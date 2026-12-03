'use client'

import { useState, useTransition } from 'react'
import { MessageCircle, Check, X, Mail, Copy } from 'lucide-react'
import { marcarContato, marcarTheMembers } from '@/app/actions/central'
import { linkWhatsapp } from '@/lib/mensagens'

type Props = {
  id: string
  titulo: string
  cor: string
  nome: string
  email: string
  telefone: string | null
  mensagem: string
  criadoEm: string
}

export function ContatoCard({ id, titulo, cor, nome, email, telefone, mensagem, criadoEm }: Props) {
  const [texto, setTexto] = useState(mensagem)
  const [aberto, setAberto] = useState(false)
  const [pending, start] = useTransition()
  const [copiado, setCopiado] = useState(false)
  const link = linkWhatsapp(telefone, texto)

  function enviar() {
    if (!link) return
    window.open(link, '_blank', 'noopener')
    setAberto(true)
  }

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex flex-col gap-3" style={{ borderLeft: `4px solid ${cor}` }}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: cor }}>{titulo}</p>
          <p className="font-semibold text-gray-900 truncate">{nome}</p>
          <p className="text-xs text-gray-500 truncate flex items-center gap-1"><Mail size={11} /> {email}</p>
          <p className="text-xs text-gray-500">{telefone ? `WhatsApp: ${telefone}` : 'Sem WhatsApp cadastrado'}</p>
        </div>
        <span className="text-[11px] text-gray-400 shrink-0">{criadoEm}</span>
      </div>

      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        rows={5}
        className="w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-200"
      />

      <div className="flex flex-wrap items-center gap-2">
        {link ? (
          <button onClick={enviar} disabled={pending}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-3.5 py-2 rounded-xl">
            <MessageCircle size={15} /> Abrir no WhatsApp
          </button>
        ) : (
          <button
            onClick={() => { navigator.clipboard.writeText(texto); setCopiado(true) }}
            className="inline-flex items-center gap-1.5 bg-gray-700 hover:bg-gray-800 text-white text-sm font-semibold px-3.5 py-2 rounded-xl">
            <Copy size={15} /> {copiado ? 'Copiado!' : 'Copiar texto'}
          </button>
        )}
        <button
          onClick={() => start(() => marcarContato(id, 'enviado', texto))}
          disabled={pending}
          className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3.5 py-2 rounded-xl border ${aberto ? 'bg-emerald-50 border-emerald-300 text-emerald-800 animate-pulse' : 'border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
          <Check size={15} /> Marcar como enviada
        </button>
        <button
          onClick={() => start(() => marcarContato(id, 'ignorado'))}
          disabled={pending}
          className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-600 px-2 py-2">
          <X size={15} /> Não enviar
        </button>
      </div>
    </div>
  )
}

export function TheMembersButton({ vendaId }: { vendaId: string }) {
  const [pending, start] = useTransition()
  return (
    <button
      onClick={() => start(() => marcarTheMembers(vendaId))}
      disabled={pending}
      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-50">
      <Check size={13} /> Feito na The Members
    </button>
  )
}
