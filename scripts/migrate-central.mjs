// Cria as tabelas da Central ZAR no Turso (idempotente).
// Uso: node --env-file=.env scripts/migrate-central.mjs
import { createClient } from '@libsql/client'

const client = createClient({ url: process.env.DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN })

const statements = [
  `CREATE TABLE IF NOT EXISTS "Venda" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT,
    "evento" TEXT NOT NULL,
    "produto" TEXT NOT NULL,
    "produtoId" TEXT,
    "produtoNome" TEXT,
    "email" TEXT NOT NULL,
    "nome" TEXT,
    "telefone" TEXT,
    "valorCentavos" INTEGER,
    "status" TEXT NOT NULL,
    "detalhe" TEXT,
    "theMembers" TEXT NOT NULL DEFAULT 'nao_aplica',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "Venda_email_idx" ON "Venda"("email")`,
  `CREATE INDEX IF NOT EXISTS "Venda_createdAt_idx" ON "Venda"("createdAt")`,
  `CREATE TABLE IF NOT EXISTS "Contato" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "chave" TEXT NOT NULL,
    "produto" TEXT NOT NULL,
    "motivo" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telefone" TEXT,
    "mensagem" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pendente',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enviadoEm" DATETIME
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Contato_chave_key" ON "Contato"("chave")`,
  `CREATE INDEX IF NOT EXISTS "Contato_status_idx" ON "Contato"("status")`,
]

for (const sql of statements) {
  await client.execute(sql)
  console.log('✓', sql.replace(/\s+/g, ' ').slice(0, 70))
}
console.log('\nTabelas da Central prontas.')
