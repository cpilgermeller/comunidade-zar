'use server'

import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

async function requireAdmin() {
  const session = await getSession()
  if (!session || session.role !== 'admin') throw new Error('Acesso negado.')
}

export async function marcarContato(id: string, status: 'enviado' | 'ignorado' | 'pendente', mensagem?: string) {
  await requireAdmin()
  await db.contato.update({
    where: { id },
    data: {
      status,
      enviadoEm: status === 'enviado' ? new Date() : null,
      ...(mensagem ? { mensagem } : {}),
    },
  })
  revalidatePath('/admin/central')
}

export async function marcarTheMembers(vendaId: string) {
  await requireAdmin()
  await db.venda.update({ where: { id: vendaId }, data: { theMembers: 'liberado' } })
  revalidatePath('/admin/central')
}
