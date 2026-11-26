import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, basename } from 'node:path'
import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'

const dir = process.argv[2]
if (!dir) {
  console.error('Uso: npm run temas:importar -- "<caminho da pasta>"')
  process.exit(1)
}

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
})
const db = new PrismaClient({ adapter })

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const meta: Record<string, string> = {}
  if (!raw.startsWith('---')) return { meta, body: raw }

  const end = raw.indexOf('\n---', 3)
  if (end === -1) return { meta, body: raw }

  const front = raw.slice(3, end).trim()
  const body = raw.slice(end + 4).trimStart()

  for (const line of front.split('\n')) {
    const colon = line.indexOf(':')
    if (colon === -1) continue
    const key = line.slice(0, colon).trim()
    const value = line.slice(colon + 1).trim()
    meta[key] = value
  }
  return { meta, body }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function titleFromFilename(filename: string): string {
  return filename
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

async function run() {
  const files = readdirSync(dir).filter((f) => f.endsWith('.md'))
  if (files.length === 0) {
    console.log('Nenhum arquivo .md encontrado na pasta.')
    return
  }

  let created = 0
  let updated = 0

  for (const file of files) {
    const path = join(dir, file)
    const raw = readFileSync(path, 'utf-8')
    const stat = statSync(path)
    const { meta, body } = parseFrontmatter(raw)

    const filenameSlug = slugify(basename(file, '.md'))
    const slug = meta.slug ?? filenameSlug
    const title = meta.title ?? titleFromFilename(basename(file, '.md'))
    const areas = meta.areas ?? null
    const keywords = meta.keywords ?? null
    const sourceUpdatedAt = stat.mtime.toISOString()

    const existing = await db.tema.findUnique({ where: { slug } })

    if (!existing) {
      await db.tema.create({
        data: { slug, title, areas, keywords, draftMd: body, sourceUpdatedAt },
      })
      console.log(`  + criado: ${title}`)
      created++
    } else if (existing.sourceUpdatedAt !== sourceUpdatedAt || existing.draftMd !== body) {
      await db.tema.update({
        where: { slug },
        data: { title, areas, keywords, draftMd: body, sourceUpdatedAt },
      })
      console.log(`  ~ atualizado: ${title}`)
      updated++
    } else {
      console.log(`  = sem alterações: ${title}`)
    }
  }

  console.log(`\nConcluído: ${created} criados, ${updated} atualizados.`)
  await db.$disconnect()
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
