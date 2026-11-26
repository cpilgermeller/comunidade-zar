/**
 * Importa os temas da Base de Conhecimento (arquivos .md) para o fórum.
 *
 * Uso (na pasta do projeto):
 *   npx tsx --env-file=.env scripts/importar-temas.ts "<pasta com os .md dos temas>" [--dry-run]
 *
 * Regras:
 * - Cria ou atualiza o RASCUNHO de cada tema (draftMd). O que os alunos veem
 *   (publishedMd) nunca é alterado por este script: quem publica é a admin,
 *   dentro do fórum, no botão "Publicar".
 * - O nome do arquivo (sem .md) vira o endereço do tema: /temas/<nome>.
 * - Não apaga nada. Tema que sumiu da pasta continua no fórum.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { db } from '../src/lib/db'
import { parseSections, splitFrontMatter } from '../src/lib/temas'

async function main() {
  const args = process.argv.slice(2)
  const dryRun = args.includes('--dry-run')
  const dir = args.find((a) => !a.startsWith('--'))
  if (!dir) {
    console.error('Informe a pasta dos temas. Ex.: npx tsx --env-file=.env scripts/importar-temas.ts "G:\\...\\Base de Conhecimento\\temas"')
    process.exit(1)
  }

  const files = readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.md'))
  if (files.length === 0) {
    console.error('Nenhum arquivo .md encontrado em', dir)
    process.exit(1)
  }

  let created = 0
  let updated = 0
  let same = 0

  for (const file of files) {
    const slug = file.replace(/\.md$/i, '')
    const raw = readFileSync(join(dir, file), 'utf8')
    const { meta, body } = splitFrontMatter(raw)
    const parsed = parseSections(body)
    const title = meta['tema'] || parsed.title || slug
    const data = {
      title,
      areas: meta['areas'] || null,
      keywords: meta['palavras-chave'] || null,
      draftMd: body.trim(),
      sourceUpdatedAt: meta['atualizado'] || null,
    }

    const existing = await db.tema.findUnique({ where: { slug } })
    if (!existing) {
      console.log(`+ novo        ${slug}`)
      if (!dryRun) await db.tema.create({ data: { slug, ...data } })
      created++
    } else if (
      existing.draftMd !== data.draftMd ||
      existing.title !== data.title ||
      existing.areas !== data.areas ||
      existing.keywords !== data.keywords
    ) {
      console.log(`~ atualizado  ${slug}`)
      if (!dryRun) await db.tema.update({ where: { slug }, data })
      updated++
    } else {
      same++
    }
  }

  console.log(`\n${dryRun ? '[simulação] ' : ''}${created} novo(s), ${updated} atualizado(s), ${same} sem mudança.`)
  console.log('Os temas ficam como RASCUNHO até você publicar no fórum (página do tema > Publicar).')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
