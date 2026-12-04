// Textos das mensagens de WhatsApp da Central ZAR.
// Para mudar um texto, edite aqui (ou edite direto no painel antes de enviar).
// {nome} vira o primeiro nome do aluno.

export type Motivo =
  | 'boas_vindas_comunidade'
  | 'boas_vindas_gratuito'
  | 'limite_gratuito'
  | 'teste_encerrado'
  | 'pagamento_pendente_calc'
  | 'acesso_expirando_comunidade'
  | 'boas_vindas_teste_cartao'
  | 'teste_sem_uso'
  | 'boas_vindas_compra_calc'

export const MOTIVOS: Record<Motivo, { titulo: string; produto: 'comunidade' | 'calculadora'; cor: string }> = {
  boas_vindas_comunidade: { titulo: 'Boas-vindas · Comunidade', produto: 'comunidade', cor: '#9f1030' },
  boas_vindas_gratuito: { titulo: 'Boas-vindas · Cadastro gratuito', produto: 'calculadora', cor: '#1d4ed8' },
  limite_gratuito: { titulo: 'Usou todos os cálculos grátis', produto: 'calculadora', cor: '#d97706' },
  teste_encerrado: { titulo: 'Teste encerrado', produto: 'calculadora', cor: '#b45309' },
  pagamento_pendente_calc: { titulo: 'Assinatura com pagamento pendente', produto: 'calculadora', cor: '#dc2626' },
  acesso_expirando_comunidade: { titulo: 'Acesso à comunidade acabando', produto: 'comunidade', cor: '#7c3aed' },
  boas_vindas_teste_cartao: { titulo: 'Boas-vindas · Teste de 7 dias', produto: 'calculadora', cor: '#1d4ed8' },
  teste_sem_uso: { titulo: 'No teste e ainda sem cálculos', produto: 'calculadora', cor: '#0891b2' },
  boas_vindas_compra_calc: { titulo: 'Boas-vindas · Comprou a calculadora', produto: 'calculadora', cor: '#1e3a5f' },
}

const TEXTOS: Record<Motivo, string> = {
  boas_vindas_comunidade:
    'Oi, {nome}! Aqui é a Camila. Que bom ter você na Comunidade ZAR. 🎉\n\n' +
    'Seu acesso ao fórum já está liberado. Crie sua senha neste link (vale por 7 dias):\n{link}\n\n' +
    'Depois é só entrar com o seu e-mail. Qualquer dificuldade, me chama aqui.',
  boas_vindas_gratuito:
    'Oi, {nome}! Aqui é a Camila, da ZAR Calc. Vi que você criou sua conta. Seja bem-vindo(a)!\n\n' +
    'Uma dica para começar: faça o primeiro cálculo com um contrato real que você tem em mãos. Em poucos minutos você vê a diferença entre o que o banco cobrou e o que é devido.\n\n' +
    'Se travar em alguma etapa, me chama aqui.',
  limite_gratuito:
    'Oi, {nome}! Vi que você já usou todos os cálculos gratuitos da ZAR Calc. Sinal de que a ferramenta está entrando na sua rotina. 😊\n\n' +
    'Para continuar calculando, é só escolher um plano. Quer que eu te mande o link e te ajude a escolher o que faz mais sentido para o volume do seu escritório?',
  teste_encerrado:
    'Oi, {nome}! Seu período de teste da ZAR Calc terminou.\n\n' +
    'Conseguiu testar com algum caso? Se quiser continuar usando, posso te mandar o link do plano. E se ficou alguma dúvida sobre a ferramenta, me conta, que eu te ajudo.',
  pagamento_pendente_calc:
    'Oi, {nome}! Tudo bem? Vi que o pagamento da sua assinatura da ZAR Calc não foi concluído e o acesso pode ser interrompido.\n\n' +
    'Às vezes é só o cartão que venceu. Quer que eu te mande o link para atualizar?',
  acesso_expirando_comunidade:
    'Oi, {nome}! Passando para avisar que seu acesso à Comunidade ZAR vence em {data}.\n\n' +
    'Se quiser continuar com a gente, me avisa que eu te mando o link de renovação.',
  boas_vindas_teste_cartao:
    'Oi, {nome}! Aqui é a Camila, da ZAR Calc. Seja bem-vindo(a)! Seus 7 dias de teste já começaram.\n\n' +
    'Uma dica para aproveitar bem: faça o primeiro cálculo hoje, com um contrato real que você tem em mãos. Em poucos minutos você vê a diferença entre o que o banco cobrou e o que é devido.\n\n' +
    'Se travar em alguma etapa, me chama aqui.',
  teste_sem_uso:
    'Oi, {nome}! Vi que você ainda não fez nenhum cálculo na ZAR Calc, e seu teste termina em {data}.\n\n' +
    'Quer uma ajuda para fazer o primeiro? Me manda o contrato (pode ser foto) que eu te mostro o caminho em poucos minutos.',
  boas_vindas_compra_calc:
    'Oi, {nome}! Aqui é a Camila. Obrigada por assinar a ZAR Calc! 🎉\n\n' +
    'Crie sua senha neste link (vale por 7 dias):\n{link}\n\n' +
    'Depois é só entrar com o seu e-mail. Qualquer dúvida, me chama aqui.',
}

export function primeiroNome(nome: string | null | undefined): string {
  const n = (nome ?? '').trim().split(/\s+/)[0] ?? ''
  if (!n) return ''
  return n.charAt(0).toUpperCase() + n.slice(1).toLowerCase()
}

export function montarMensagem(motivo: Motivo, nome: string, extra: Record<string, string> = {}): string {
  let texto = TEXTOS[motivo].replace(/\{nome\}/g, primeiroNome(nome) || 'tudo bem')
  for (const [k, v] of Object.entries(extra)) texto = texto.replace(new RegExp(`\\{${k}\\}`, 'g'), v)
  return texto
}

/** Número no formato do wa.me (só dígitos, com 55). */
export function telefoneWhatsapp(tel: string | null | undefined): string | null {
  let d = (tel ?? '').replace(/\D/g, '')
  if (!d) return null
  if (d.startsWith('0')) d = d.replace(/^0+/, '')
  if (d.length === 10 || d.length === 11) d = '55' + d
  if (d.length < 12 || d.length > 13) return null
  return d
}

export function linkWhatsapp(tel: string | null | undefined, mensagem: string): string | null {
  const n = telefoneWhatsapp(tel)
  if (!n) return null
  return `https://wa.me/${n}?text=${encodeURIComponent(mensagem)}`
}
