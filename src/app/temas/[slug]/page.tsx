import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { formatDate } from '@/lib/utils'
import { publishTema, unpublishTema } from '@/app/actions/temas'
import { countPendingReview, parseAreas, parseKeywords, parseSections, renderMarkdown } from '@/lib/temas'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Scale, MessageSquare, Plus, ChevronRight } from 'lucide-react'

export default async function TemaDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  const isAdmin = session?.role === 'admin'
  const { slug } = await params

  const tema = await db.tema.findUnique({ where: { slug } })
  if (!tema) notFound()
  if (!isAdmin && tema.publishedMd === null) notFound()

  const md = isAdmin ? tema.draftMd : tema.publishedMd!
  const isDraft = tema.publishedMd === null
  const hasUnpublished = !isDraft && tema.publishedMd !== tema.draftMd
  const pending = countPendingReview(tema.draftMd)

  // Só linka outros temas que o leitor realmente consegue abrir (alunos não veem rascunhos).
  const allTemas = await db.tema.findMany({
    where: isAdmin ? {} : { publishedMd: { not: null } },
    select: { slug: true, title: true },
  })
  const titles = new Map(allTemas.map((t) => [t.slug, t.title]))

  const { sections } = parseSections(md)
  const visible = isAdmin ? sections : sections.filter((s) => !s.internal)

  // O que já existe no fórum sobre o mesmo assunto
  const kws = parseKeywords(tema.keywords)
  const [fundamentos, jurisprudencias, threads] = kws.length
    ? await Promise.all([
        db.fundamento.findMany({
          where: { OR: kws.flatMap((k) => [{ title: { contains: k } }, { allegationType: { contains: k } }, { body: { contains: k } }]) },
          orderBy: [{ isOfficial: 'desc' }, { createdAt: 'desc' }],
          take: 5,
          select: { id: true, title: true, allegationType: true },
        }),
        db.jurisprudence.findMany({
          where: { OR: kws.flatMap((k) => [{ title: { contains: k } }, { subject: { contains: k } }, { body: { contains: k } }]) },
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: { id: true, title: true, tribunal: true },
        }),
        db.thread.findMany({
          where: { OR: kws.flatMap((k) => [{ title: { contains: k } }, { body: { contains: k } }]) },
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: { id: true, title: true, resolved: true },
        }),
      ])
    : [[], [], []]

  const hasRelated = fundamentos.length + jurisprudencias.length + threads.length > 0

  return (
    <div className="flex h-full">
      <Navbar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-8">
          <Link href="/temas" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors">
            <ArrowLeft size={14} /> Temas de estudo
          </Link>

          {isAdmin && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold mb-1">
                {isDraft
                  ? 'Rascunho: os alunos ainda não veem este tema.'
                  : hasUnpublished
                    ? 'Há alterações que os alunos ainda não veem.'
                    : 'Publicado: os alunos veem esta versão.'}
              </p>
              <p className="text-xs mb-3">
                Você está vendo a versão mais recente da base de conhecimento
                {pending > 0 ? `, com ${pending} contribuição${pending > 1 ? 'ões' : ''} marcada${pending > 1 ? 's' : ''} como não revisada${pending > 1 ? 's' : ''}` : ''}.
                As seções com a etiqueta “só você vê” não aparecem para os alunos.
              </p>
              <div className="flex gap-2 flex-wrap">
                {(isDraft || hasUnpublished) && (
                  <form action={publishTema.bind(null, tema.id)}>
                    <button type="submit" className="text-xs font-semibold bg-brand-800 hover:bg-brand-900 text-white px-3 py-1.5 rounded-lg transition-colors">
                      {isDraft ? 'Publicar tema' : 'Publicar esta versão'}
                    </button>
                  </form>
                )}
                <Link
                  href={`/temas/${slug}/editar`}
                  className="text-xs font-medium border border-amber-300 text-amber-900 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Editar
                </Link>
                {!isDraft && (
                  <form action={unpublishTema.bind(null, tema.id)}>
                    <button type="submit" className="text-xs font-medium border border-amber-300 text-amber-900 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors">
                      Tirar do ar
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            {parseAreas(tema.areas).map((a) => (
              <Link
                key={a}
                href={`/temas?area=${encodeURIComponent(a)}`}
                className="text-xs font-medium px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 border border-brand-100 hover:border-brand-300"
              >
                {a}
              </Link>
            ))}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{tema.title}</h1>
          <p className="text-xs text-gray-400 mb-8">
            {tema.publishedAt ? `Atualizado ${formatDate(tema.publishedAt)}` : 'Rascunho'} · conteúdo organizado a partir das aulas e consultorias da Camila
          </p>

          <div className="space-y-5">
            {visible.map((s) => (
              <section
                key={s.title}
                className={`card-premium p-6 ${s.internal ? 'border-dashed !border-amber-300 bg-amber-50/40' : ''}`}
              >
                <h2 className="text-base font-bold text-brand-900 mb-3 flex items-center gap-2">
                  {s.title}
                  {s.internal && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">só você vê</span>
                  )}
                </h2>
                <div
                  className="prose prose-sm max-w-none text-gray-700 prose-headings:font-semibold prose-a:text-brand-700 prose-table:text-xs prose-th:bg-gray-50"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(s.md, titles) }}
                />
              </section>
            ))}
          </div>

          {hasRelated && (
            <div className="mt-10">
              <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-3">Também no fórum sobre este tema</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {fundamentos.length > 0 && (
                  <RelatedBox icon={<BookOpen size={14} />} title="Fundamentos">
                    {fundamentos.map((f) => (
                      <RelatedLink key={f.id} href={`/fundamentos/${f.id}`} label={f.title} hint={f.allegationType} />
                    ))}
                  </RelatedBox>
                )}
                {jurisprudencias.length > 0 && (
                  <RelatedBox icon={<Scale size={14} />} title="Jurisprudências">
                    {jurisprudencias.map((j) => (
                      <RelatedLink key={j.id} href={`/jurisprudencias/${j.id}`} label={j.title} hint={j.tribunal} />
                    ))}
                  </RelatedBox>
                )}
                {threads.length > 0 && (
                  <RelatedBox icon={<MessageSquare size={14} />} title="Discussões">
                    {threads.map((t) => (
                      <RelatedLink key={t.id} href={`/discussoes/${t.id}`} label={t.title} hint={t.resolved ? 'Resolvida' : undefined} />
                    ))}
                  </RelatedBox>
                )}
              </div>
            </div>
          )}

          <div className="mt-10 card-premium p-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-900">Ficou com dúvida?</p>
              <p className="text-xs text-gray-500 mt-0.5">
                Pergunte aqui no fórum, para a resposta ficar registrada e ajudar a turma toda.
              </p>
            </div>
            <Link
              href="/discussoes/nova"
              className="shrink-0 flex items-center gap-2 bg-brand-800 hover:bg-brand-900 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              <Plus size={15} /> Nova discussão
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}

function RelatedBox({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4">
      <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-2">
        {icon} {title}
      </p>
      <ul className="space-y-1.5">{children}</ul>
    </div>
  )
}

function RelatedLink({ href, label, hint }: { href: string; label: string; hint?: string }) {
  return (
    <li>
      <Link href={href} className="group flex items-start gap-1 text-xs text-gray-600 hover:text-brand-800">
        <ChevronRight size={11} className="mt-0.5 shrink-0 text-gray-300 group-hover:text-brand-600" />
        <span className="leading-snug">
          {label}
          {hint && <span className="block text-[10px] text-gray-400">{hint}</span>}
        </span>
      </Link>
    </li>
  )
}
