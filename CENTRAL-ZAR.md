# Central ZAR

Painel único da Comunidade e da ZAR Calc: **/admin/central** (só para admin).

## O que ela faz

| Situação | O que acontece |
|---|---|
| Venda da **comunidade** na Kiwify | Cria a conta no fórum, envia o e-mail para o aluno criar a senha, coloca a boas-vindas na fila de WhatsApp e cria o lembrete "Liberar na The Members". |
| Renovação da comunidade | Estende o acesso ao fórum (nunca encurta). |
| Reembolso ou chargeback da comunidade | Corta o acesso ao fórum na hora e cria o lembrete "Remover da The Members". |
| Cancelamento de assinatura da comunidade | Mantém o acesso até o fim do período já pago. |
| Venda da **calculadora** | A própria ZAR Calc cadastra. A Central registra a venda e, 10 minutos depois, confere se a conta existe e está ativa. Se não estiver, avisa em "Precisa da sua atenção". |
| Cadastro gratuito na calculadora (últimos 7 dias) | Mensagem de boas-vindas na fila. |
| Usou todos os cálculos grátis | Mensagem de conversão na fila. |
| Teste encerrado (últimos 30 dias) | Mensagem de conversão na fila. |
| Assinatura da calculadora com pagamento pendente | Mensagem na fila. |
| Acesso à comunidade vence em até 15 dias | Mensagem de renovação na fila. |

Cada mensagem entra na fila **uma vez só** por aluno e motivo. O envio é semiautomático: revise o texto, clique em **Abrir no WhatsApp**, envie e marque como enviada.

Os textos ficam em `src/lib/mensagens.ts`.

## Configuração (uma vez)

### Vercel: projeto do fórum (Settings → Environment Variables)
Os valores estão no arquivo `.env` desta pasta, na seção "Central ZAR".

- `CALC_API_URL`: endereço do backend da calculadora no Railway
- `INTEGRACAO_TOKEN`: senha compartilhada com a calculadora
- `CENTRAL_API_TOKEN`: senha para o Claude consultar o resumo em `/api/central/resumo`
- `KIWIFY_PRODUCT_COMUNIDADE`: ID do produto da comunidade na Kiwify
- `KIWIFY_PRODUCT_CALCULADORA`: IDs dos planos da calculadora, separados por vírgula
- `KIWIFY_WEBHOOK_TOKEN`: token do webhook criado na Kiwify (aceita vários, separados por vírgula)
- `RESEND_API_KEY` / `RESEND_FROM`: chave válida do Resend e remetente de um domínio verificado
- `COMUNIDADE_ACESSO_DIAS`: dias de acesso para compra avulsa (padrão 365; 0 = vitalício)

Sem os IDs de produto, a Central reconhece o produto pelo nome ("comunidade" ou "calc").

### Railway: backend da calculadora
- `INTEGRACAO_TOKEN`: o mesmo valor usado na Vercel

### Kiwify: Apps → Webhooks → Criar webhook
- URL: `https://comunidade-zar.vercel.app/api/webhooks/kiwify`
- Produtos: a comunidade **e** os planos da calculadora (a calculadora continua com o webhook dela; este serve para a Central registrar e conferir)
- Eventos: compra aprovada, compra reembolsada, chargeback, assinatura renovada, assinatura cancelada, assinatura atrasada
- Copie o token gerado para `KIWIFY_WEBHOOK_TOKEN` na Vercel

## Banco de dados
As tabelas `Venda` e `Contato` são criadas com `node --env-file=.env scripts/migrate-central.mjs` (já executado em produção em 03/12/2026).
