'use client'

import { useActionState, useRef, useState } from 'react'
import { updateTema } from '@/app/actions/temas'

const inputCls =
  'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400'

type Props = {
  id: string
  title: string
  areas: string | null
  keywords: string | null
  draftMd: string
}

export function EditTemaForm({ id, title, areas, keywords, draftMd }: Props) {
  const updateWithId = updateTema.bind(null, id)
  const [state, action, pending] = useActionState(updateWithId, undefined)
  const formRef = useRef<HTMLFormElement>(null)
  const [charCount, setCharCount] = useState(draftMd.length)

  return (
    <form ref={formRef} action={action} className="bg-white border border-gray-100 rounded-xl p-6 space-y-5">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Título *</label>
        <input name="title" required defaultValue={title} className={inputCls} />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Áreas</label>
        <input name="areas" defaultValue={areas ?? ''} placeholder="revisional bancária, busca e apreensão" className={inputCls} />
        <p className="text-xs text-gray-400 mt-1">Separe por vírgula.</p>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Palavras-chave</label>
        <input name="keywords" defaultValue={keywords ?? ''} placeholder="compensação, abatimento, saldo devedor" className={inputCls} />
        <p className="text-xs text-gray-400 mt-1">Separe por vírgula. Usadas para ligar ao banco de fundamentos e jurisprudências.</p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-medium text-gray-600">Conteúdo *</label>
          <span className="text-xs text-gray-400">{charCount.toLocaleString('pt-BR')} caracteres</span>
        </div>
        <textarea
          name="content"
          required
          rows={24}
          defaultValue={draftMd}
          onChange={(e) => setCharCount(e.target.value.length)}
          className={`${inputCls} resize-y font-mono text-xs leading-relaxed`}
        />
        <p className="text-xs text-gray-400 mt-1">
          Use <code className="bg-gray-100 px-1 rounded">## Título da seção</code> para seções.{' '}
          Esquemas visuais ficam em blocos <code className="bg-gray-100 px-1 rounded">```diagram</code> com SVG dentro.
        </p>
      </div>

      {state?.error && <p className="text-xs text-red-500">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-brand-800 hover:bg-brand-900 disabled:opacity-60 text-white text-sm font-medium py-2.5 rounded-lg transition-colors"
      >
        {pending ? 'Salvando...' : 'Salvar rascunho'}
      </button>
    </form>
  )
}
