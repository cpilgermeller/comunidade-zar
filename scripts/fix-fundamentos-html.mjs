/**
 * Converte os corpos dos fundamentos de markdown para HTML.
 * Roda uma única vez para corrigir os fundamentos inseridos com texto markdown.
 */
import { createClient } from '@libsql/client'
import { marked } from 'marked'
import 'dotenv/config'

const client = createClient({
  url: process.env.DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
})

const titulos = [
  'Compensação só sobre parcelas vencidas',
  'Compensação como pagamento antecipado — abatimento proporcional de juros',
  'Multa de 10% e honorários sobre o total do crédito — Art. 523, § 1º, CPC',
  'Dever de continuar pagando durante a revisional (CPC)',
]

for (const titulo of titulos) {
  const { rows } = await client.execute({
    sql: 'SELECT id, body FROM "Fundamento" WHERE title = ?',
    args: [titulo],
  })
  if (!rows.length) {
    console.log(`  não encontrado: ${titulo}`)
    continue
  }
  const { id, body } = rows[0]
  const html = marked.parse(body, { async: false })
  await client.execute({
    sql: 'UPDATE "Fundamento" SET body = ?, updatedAt = ? WHERE id = ?',
    args: [html, new Date().toISOString(), id],
  })
  console.log(`  ✓ atualizado: ${titulo}`)
}

console.log('\n✓ Concluído.')
client.close()
