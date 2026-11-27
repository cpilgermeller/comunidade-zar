import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { Navbar } from '@/components/navbar'
import { formatDate } from '@/lib/utils'
import { normalize, parseAreas, summarize } from '@/lib/temas'
import Link from 'next/link'
import { Compass, Search, ChevronRight, Plus } from 'lucide-react'

export default async function TemasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; area?: string }>
}) {
  const session = await getSession()
  const isAdmin = session?.role === 'admin'
  const { q, area } = await searchParams

  const temas = await db.tema.findMany({
    where: isAdmin ? {} : { publishedMd: { not: null } },
    orderBy: { title: 'asc' },
  })

  const allAreas = Array.from(new Set(temas.flatMap((t) => parseAreas(t.areas)))).sort((a, b) =>
    a.localeCompare(b, 'pt-BR')
  )

  const term = q ? normalize(q.trim()) : ''
  const filtered = temas.filter((t) => {
    const md = (isAdmin ? t.draftMd : t.publishedMd) ?? ''
    if (area && !parseAreas(t.areas).includes(area)) return false
    if (!term) return true
    return normalize(`${t.title} ${t.keywords ?? ''} ${t.areas ?? ''} ${md}`).includes(term)
  })

  return (
    <div className="flex h-full">
      <Navbar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-brand-100 rounded-lg flex items-center justify-center">
                <Compass size={18} className="text-brand-800" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Base de Conhecimento</h1>
                <p className="text-sm text-gray-500">
                  O que a Camila ensina, organizado por assunto. Comece por aqui antes de abrir uma dúvida.
                </p>
              </div>
            </div>
            {isAdmin && (
              <Link
                href="/temas/novo"
                className="flex items-center gap-1.5 bg-brand-800 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-brand-900 transition-colors"
              >
                <Plus size={13} />
                Novo tema
              </Link>
            )}
          </div>

          {isAdmin && (
            <p className="mt-4 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              Você vê também os rascunhos. Abra um tema para revisar e clicar em <b>Publicar</b>; só então os
              alunos passam a vê-lo.
            </p>
          )}

          <div className="bg-white border border-gray-100 rounded-xl p-4 my-6">
            <form className="flex gap-2" method="GET">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  name="q"
                  defaultValue={q}
                  placeholder="Buscar um tema (ex.: compensação, liminar, seguro)..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400"
                />
              </div>
              {area && <input type="hidden" name="area" value={area} />}
              <button
                type="submit"
                className="bg-brand-800 text-white text-sm px-4 py-2 rounded-lg hover:bg-brand-900 transition-colors"
              >
                Buscar
              </button>
            </form>
          </div>

          {allAreas.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              <Link
                href={q ? `/temas?q=${encodeURIComponent(q)}` : '/temas'}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${!area ? 'bg-brand-800 text-white border-brand-800' : 'border-gray-200 text-gray-600 hover:border-brand-300'}`}
              >
                Todos
              </Link>
              {allAreas.map((a) => (
                <Link
                  key={a}
                  href={`/temas?area=${encodeURIComponent(a)}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${area === a ? 'bg-brand-800 text-white border-brand-800' : 'border-gray-200 text-gray-600 hover:border-brand-300'}`}
                >
                  {a}
                </Link>
              ))}
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-xl p-12 text-center">
              <Compass size={32} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">
                {temas.length === 0
                  ? 'Os temas estão sendo preparados. Volte em breve.'
                  : 'Nenhum tema encontrado para essa busca.'}
              </p>
              {(q || area) && (
                <Link href="/temas" className="mt-3 inline-block text-sm text-brand-700 hover:text-brand-900">
                  Limpar filtros
                </Link>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {filtered.map((t) => {
                const md = (isAdmin ? t.draftMd : t.publishedMd) ?? ''
                const isDraft = t.publishedMd === null
                const hasUnpublished = !isDraft && t.publishedMd !== t.draftMd
                return (
                  <Link
                    key={t.id}
                    href={`/temas/${t.slug}`}
                    className="card-premium card-hover p-5 block"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      {parseAreas(t.areas).map((a) => (
                        <span
                          key={a}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-brand-50 text-brand-800 border border-brand-100"
                        >
                          {a}
                        </span>
                      ))}
                      {isAdmin && isDraft && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          Rascunho
                        </span>
                      )}
                      {isAdmin && hasUnpublished && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          Alterações não publicadas
                        </span>
                      )}
                    </div>
                    <h2 className="text-sm font-bold text-gray-900">{t.title}</h2>
                    <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{summarize(md)}</p>
                    <div className="flex items-center justify-between mt-3 text-xs">
                      <span className="text-gray-400">
                        {t.publishedAt ? `Atualizado ${formatDate(t.publishedAt)}` : 'Ainda não publicado'}
                      </span>
                      <span className="text-brand-700 font-medium flex items-center gap-0.5">
                        Estudar <ChevronRight size={12} />
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
