'use server'

import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

async function requireAdmin() {
  const session = await getSession()
  if (!session || session.role !== 'admin') throw new Error('Acesso negado.')
  return session
}

/** Publica a versão atual (rascunho) do tema para os alunos. */
export async function publishTema(id: string) {
  await requireAdmin()
  const tema = await db.tema.findUnique({ where: { id } })
  if (!tema) return
  await db.tema.update({
    where: { id },
    data: { publishedMd: tema.draftMd, publishedAt: new Date() },
  })
  revalidatePath('/temas')
  revalidatePath(`/temas/${tema.slug}`)
}

/** Tira o tema do ar (volta a ser visto só pela admin). */
export async function unpublishTema(id: string) {
  await requireAdmin()
  const tema = await db.tema.findUnique({ where: { id } })
  if (!tema) return
  await db.tema.update({
    where: { id },
    data: { publishedMd: null, publishedAt: null },
  })
  revalidatePath('/temas')
  revalidatePath(`/temas/${tema.slug}`)
}
