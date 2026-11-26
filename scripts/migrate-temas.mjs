// Cria a tabela "Tema" (seção Temas de estudo). Seguro para rodar mais de uma vez.
// Uso: node --env-file=.env scripts/migrate-temas.mjs
import { createClient } from '@libsql/client'

const client = createClient({
  url: process.env.DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
})

const statements = [
  `CREATE TABLE IF NOT EXISTS "Tema" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "areas" TEXT,
    "keywords" TEXT,
    "draftMd" TEXT NOT NULL,
    "publishedMd" TEXT,
    "publishedAt" DATETIME,
    "sourceUpdatedAt" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Tema_slug_key" ON "Tema"("slug")`,
]

for (const sql of statements) {
  try {
    await client.execute(sql)
    console.log('✓', sql.replace(/\s+/g, ' ').slice(0, 70))
  } catch (e) {
    console.error('✗', e.message)
    process.exit(1)
  }
}

console.log('\nTabela Tema pronta.')
