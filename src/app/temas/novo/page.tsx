import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { NewTemaForm } from '@/components/new-tema-form'
import { Compass } from 'lucide-react'

export default async function NovoTemaPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.role !== 'admin') redirect('/temas')

  return (
    <div className="flex h-full">
      <Navbar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 bg-brand-100 rounded-lg flex items-center justify-center">
              <Compass size={18} className="text-brand-800" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Novo tema</h1>
              <p className="text-sm text-gray-500">Adicione um tema à base de conhecimento</p>
            </div>
          </div>
          <NewTemaForm />
        </div>
      </main>
    </div>
  )
}
