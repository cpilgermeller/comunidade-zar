// E-mails transacionais via Resend (https://resend.com).
// Requer RESEND_API_KEY, RESEND_FROM e NEXT_PUBLIC_BASE_URL nas variáveis de ambiente.

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

export async function sendWelcomeEmail({ to, name, token }: { to: string; name: string; token: string }) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM
  const base = (process.env.NEXT_PUBLIC_BASE_URL ?? '').replace(/\/$/, '')
  if (!apiKey || !from || !base) {
    throw new Error('E-mail não configurado (RESEND_API_KEY, RESEND_FROM ou NEXT_PUBLIC_BASE_URL ausente)')
  }

  const link = `${base}/definir-senha?token=${token}`
  const primeiro = escapeHtml(name.trim().split(/\s+/)[0] ?? '')

  const html = `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:auto;color:#1a1a1a;line-height:1.55">
  <h2 style="color:#9f1030;margin-bottom:4px">Bem-vindo(a) à Comunidade ZAR</h2>
  <p>Oi, <strong>${primeiro}</strong>!</p>
  <p>Seu acesso ao fórum da comunidade já está liberado. Para entrar, crie sua senha no botão abaixo:</p>
  <p style="margin:28px 0">
    <a href="${link}" style="background:#9f1030;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:bold">Criar minha senha</a>
  </p>
  <p style="font-size:13px;color:#555">O link vale por 7 dias. Depois de criar a senha, entre sempre por <a href="${base}/login" style="color:#9f1030">${base}/login</a> com este e-mail.</p>
  <p style="font-size:13px;color:#555">Se o botão não funcionar, copie e cole no navegador:<br>${link}</p>
</div>`

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject: 'Seu acesso à Comunidade ZAR está liberado', html }),
  })
  if (!res.ok) {
    throw new Error(`Resend respondeu ${res.status}: ${(await res.text()).slice(0, 300)}`)
  }
}
