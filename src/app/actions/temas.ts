'use server'

import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function publishTema(id: string) {
  const session = await getSession()
  if (session?.role !== 'admin') return

  await db.tema.update({
    where: { id },
    data: {
      publishedMd: (await db.tema.findUnique({ where: { id }, select: { draftMd: true } }))!.draftMd,
      publishedAt: new Date(),
    },
  })
  revalidatePath('/temas')
  revalidatePath(`/temas/[slug]`)
}

export async function unpublishTema(id: string) {
  const session = await getSession()
  if (session?.role !== 'admin') return

  await db.tema.update({
    where: { id },
    data: { publishedMd: null, publishedAt: null },
  })
  revalidatePath('/temas')
  revalidatePath(`/temas/[slug]`)
}
