import { execSync } from 'node:child_process'

console.log('Sincronizando schema com o banco de dados...')
execSync('npx prisma db push', { stdio: 'inherit' })
console.log('Pronto.')
