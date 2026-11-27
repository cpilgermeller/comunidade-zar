import { getSession } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { EditTemaForm } from '@/components/edit-tema-form'
import { db } from '@/lib/db'
import { Compass } from 'lucide-react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function EditarTemaPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role !== 'admin') redirect('/temas')

  const { slug } = await params
  const tema = await db.tema.findUnique({ where: { slug } })
  if (!tema) notFound()

  return (
    <div className="flex h-full">
      <Navbar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-6 py-8">
          <Link
            href={`/temas/${slug}`}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
          >
            <ArrowLeft size={14} /> Voltar ao tema
          </Link>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 bg-brand-100 rounded-lg flex items-center justify-center">
              <Compass size={18} className="text-brand-800" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Editar tema</h1>
              <p className="text-sm text-gray-500">{tema.title}</p>
            </div>
          </div>
          <EditTemaForm
            id={tema.id}
            title={tema.title}
            areas={tema.areas}
            keywords={tema.keywords}
            draftMd={tema.draftMd}
          />
        </div>
      </main>
    </div>
  )
}
