'use server'

import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export async function createTema(_: unknown, formData: FormData) {
  const session = await getSession()
  if (session?.role !== 'admin') return { error: 'Sem permissão.' }

  const title = (formData.get('title') as string)?.trim()
  const areas = (formData.get('areas') as string)?.trim() || null
  const keywords = (formData.get('keywords') as string)?.trim() || null
  const content = (formData.get('content') as string)?.trim()
  const publishNow = formData.get('publishNow') === '1'

  if (!title) return { error: 'Título obrigatório.' }
  if (!content) return { error: 'Conteúdo obrigatório.' }

  let slug = slugify(title)
  const existing = await db.tema.findUnique({ where: { slug } })
  if (existing) slug = `${slug}-${Date.now()}`

  const now = new Date()
  await db.tema.create({
    data: {
      slug,
      title,
      areas,
      keywords,
      draftMd: content,
      publishedMd: publishNow ? content : null,
      publishedAt: publishNow ? now : null,
      updatedAt: now,
    },
  })

  revalidatePath('/temas')
  redirect(`/temas/${slug}`)
}

export async function updateTema(id: string, _: unknown, formData: FormData) {
  const session = await getSession()
  if (session?.role !== 'admin') return { error: 'Sem permissão.' }

  const title = (formData.get('title') as string)?.trim()
  const areas = (formData.get('areas') as string)?.trim() || null
  const keywords = (formData.get('keywords') as string)?.trim() || null
  const content = (formData.get('content') as string)?.trim()

  if (!title) return { error: 'Título obrigatório.' }
  if (!content) return { error: 'Conteúdo obrigatório.' }

  await db.tema.update({
    where: { id },
    data: { title, areas, keywords, draftMd: content, updatedAt: new Date() },
  })

  revalidatePath('/temas')
  revalidatePath(`/temas/[slug]`)

  const tema = await db.tema.findUnique({ where: { id }, select: { slug: true } })
  redirect(`/temas/${tema!.slug}`)
}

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
