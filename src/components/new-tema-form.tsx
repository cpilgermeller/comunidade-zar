'use client'

import { useActionState, useRef, useState } from 'react'
import { createTema } from '@/app/actions/temas'

const inputCls =
  'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400'

export function NewTemaForm() {
  const [state, action, pending] = useActionState(createTema, undefined)
  const [publishNow, setPublishNow] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  return (
    <form ref={formRef} action={action} className="bg-white border border-gray-100 rounded-xl p-6 space-y-5">
      <input type="hidden" name="publishNow" value={publishNow ? '1' : '0'} />

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Título *</label>
        <input
          name="title"
          required
          placeholder="Ex: Compensação de dívida bancária"
          className={inputCls}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Áreas</label>
        <input
          name="areas"
          placeholder="revisional bancária, busca e apreensão"
          className={inputCls}
        />
        <p className="text-xs text-gray-400 mt-1">Separe por vírgula. Usado para filtrar na lista.</p>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Palavras-chave</label>
        <input
          name="keywords"
          placeholder="compensação, abatimento, saldo devedor"
          className={inputCls}
        />
        <p className="text-xs text-gray-400 mt-1">
          Separe por vírgula. Usadas para ligar este tema a fundamentos e jurisprudências relacionados.
        </p>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Conteúdo *</label>
        <p className="text-xs text-gray-400 mb-2">
          Use <code className="bg-gray-100 px-1 rounded">## Título da seção</code> para dividir o tema em seções.
        </p>
        <textarea
          name="content"
          required
          rows={18}
          placeholder={`## O que é\n\nExplique o conceito com suas palavras...\n\n## Fundamento legal\n\nArt. 368 do Código Civil...\n\n## Como usar na prática\n\n- Passo 1\n- Passo 2\n\n## Pontos de atenção\n\nO que o advogado precisa saber antes de usar...`}
          className={`${inputCls} resize-y font-mono text-xs leading-relaxed`}
        />
      </div>

      <div className="flex items-center gap-2 pt-1">
        <input
          id="publishNow"
          type="checkbox"
          checked={publishNow}
          onChange={(e) => setPublishNow(e.target.checked)}
          className="w-4 h-4 rounded border-gray-300 accent-brand-800"
        />
        <label htmlFor="publishNow" className="text-sm text-gray-600 cursor-pointer">
          Publicar imediatamente (alunos vão ver)
        </label>
      </div>
      {!publishNow && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          Ficará como rascunho — só você verá. Publique depois diretamente no tema.
        </p>
      )}

      {state?.error && <p className="text-xs text-red-500">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-brand-800 hover:bg-brand-900 disabled:opacity-60 text-white text-sm font-medium py-2.5 rounded-lg transition-colors"
      >
        {pending ? 'Salvando...' : publishNow ? 'Criar e publicar' : 'Criar rascunho'}
      </button>
    </form>
  )
}
