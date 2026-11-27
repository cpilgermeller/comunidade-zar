/**
 * Importa temas e fundamentos do Plantão ZAR — 21/10/2026
 * Conteúdo: honorários/proveito econômico, venda casada RS, FACTA/refinanciamento,
 * astreintes por descumprimento, checklist de repasses, tarifa de cadastro.
 */
import { createClient } from '@libsql/client'
import { marked } from 'marked'
import 'dotenv/config'

const client = createClient({
  url: process.env.DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
})

function uid() {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function md2html(md) {
  return marked.parse(md, { async: false })
}

const now = new Date().toISOString()

// Busca o ID do admin
const { rows: adminRows } = await client.execute(
  "SELECT id FROM \"User\" WHERE role = 'admin' LIMIT 1"
)
if (!adminRows.length) throw new Error('Admin não encontrado')
const adminId = adminRows[0].id
console.log('Admin ID:', adminId)

// ───────────────────────────────────────────────────────────
// TEMAS
// ───────────────────────────────────────────────────────────

const temas = [

  // 1. Honorários contratuais: proveito econômico
  {
    slug: 'honorarios-contratuais-proveito-economico',
    title: 'Honorários contratuais: como calcular o proveito econômico corretamente',
    areas: 'revisional, cumprimento de sentença',
    keywords: 'honorários, proveito econômico, cálculo, parcelas pagas, parcelas futuras, sucumbência',
    md: `# Honorários contratuais: como calcular o proveito econômico corretamente

Esse é um dos erros que eu vejo com mais frequência em escritórios que trabalham com revisional. E é um erro que custa dinheiro de verdade — tanto pra você quanto pro seu cliente.

A lógica parece simples: o banco cobrava R$ 60 mil, agora vai cobrar R$ 40 mil, então o proveito econômico é R$ 20 mil. Mas **não é assim que funciona**.

## O erro mais comum

Quando o advogado calcula os honorários só sobre a diferença nominal entre o valor original e o novo valor, ele está ignorando duas coisas importantes:

1. As parcelas que o cliente **já pagou** precisam ter o excesso calculado com juros e correção monetária — não pelo valor nominal puro.
2. As parcelas que o cliente **ainda vai pagar** representam uma economia futura real, que também entra na base dos honorários.

## A forma correta: dividir em duas partes

Pega um exemplo prático. Imagine um contrato com 48 parcelas, das quais o cliente já pagou 28.

\`\`\`diagram
<svg viewBox="0 0 680 320" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif">
  <!-- Background -->
  <rect width="680" height="320" fill="#f8faff" rx="12"/>

  <!-- Title -->
  <text x="340" y="32" text-anchor="middle" font-size="13" font-weight="700" fill="#102882">Cálculo do Proveito Econômico — 48 parcelas, 28 pagas</text>

  <!-- Parte A box -->
  <rect x="40" y="55" width="270" height="175" rx="10" fill="#102882" opacity="0.07" stroke="#102882" stroke-width="1.5"/>
  <text x="175" y="78" text-anchor="middle" font-size="11" font-weight="700" fill="#102882">PARTE A — Parcelas já pagas (28)</text>
  <text x="175" y="98" text-anchor="middle" font-size="10" fill="#374151">Excesso cobrado em cada parcela</text>
  <text x="175" y="115" text-anchor="middle" font-size="10" fill="#374151">corrigido com juros e correção</text>
  <text x="175" y="132" text-anchor="middle" font-size="10" fill="#374151">monetária até a data do cálculo</text>
  <rect x="75" y="148" width="200" height="38" rx="8" fill="#102882"/>
  <text x="175" y="163" text-anchor="middle" font-size="11" font-weight="700" fill="white">= R$ 15.000</text>
  <text x="175" y="178" text-anchor="middle" font-size="10" fill="rgba(255,255,255,0.8)">(exemplo)</text>
  <text x="175" y="210" text-anchor="middle" font-size="9.5" fill="#6b7280">Não use o valor nominal puro!</text>
  <text x="175" y="224" text-anchor="middle" font-size="9.5" fill="#6b7280">Use os juros e a correção.</text>

  <!-- Sinal de mais -->
  <text x="340" y="148" text-anchor="middle" font-size="28" font-weight="700" fill="#102882">+</text>

  <!-- Parte B box -->
  <rect x="370" y="55" width="270" height="175" rx="10" fill="#102882" opacity="0.07" stroke="#102882" stroke-width="1.5"/>
  <text x="505" y="78" text-anchor="middle" font-size="11" font-weight="700" fill="#102882">PARTE B — Parcelas futuras (20)</text>
  <text x="505" y="98" text-anchor="middle" font-size="10" fill="#374151">Economia total nas parcelas</text>
  <text x="505" y="115" text-anchor="middle" font-size="10" fill="#374151">restantes após a readequação</text>
  <text x="505" y="132" text-anchor="middle" font-size="10" fill="#374151">(diferença × 20 parcelas)</text>
  <rect x="405" y="148" width="200" height="38" rx="8" fill="#102882"/>
  <text x="505" y="163" text-anchor="middle" font-size="11" font-weight="700" fill="white">= R$ 6.000</text>
  <text x="505" y="178" text-anchor="middle" font-size="10" fill="rgba(255,255,255,0.8)">(exemplo)</text>
  <text x="505" y="210" text-anchor="middle" font-size="9.5" fill="#6b7280">Proveito econômico da</text>
  <text x="505" y="224" text-anchor="middle" font-size="9.5" fill="#6b7280">readequação das parcelas.</text>

  <!-- Resultado -->
  <rect x="190" y="252" width="300" height="48" rx="10" fill="#102882"/>
  <text x="340" y="272" text-anchor="middle" font-size="12" font-weight="700" fill="white">BASE TOTAL: R$ 21.000</text>
  <text x="340" y="289" text-anchor="middle" font-size="10" fill="rgba(255,255,255,0.85)">Honorários incidem sobre este valor</text>
</svg>
\`\`\`

**Parte A — parcelas já pagas:** calculo o excesso que foi cobrado em cada parcela, corrijo com juros e correção monetária até a data de hoje. Isso dá um total, digamos, de R$ 15 mil.

**Parte B — parcelas futuras:** calculo quanto o cliente vai economizar nas 20 parcelas restantes depois da readequação. Digamos R$ 6 mil.

Base total para os honorários: **R$ 21 mil**. Seus honorários incidem sobre isso, não sobre R$ 20 mil (diferença nominal) e muito menos só sobre a restituição em si.

## E na liquidação antecipada?

Se o cliente liquidou antecipadamente, o desconto obtido nessa liquidação **é direito legal dele** — não é uma benevolência do banco. Então esse desconto também entra no proveito econômico para fins de honorários.

A única exceção é quando o cliente estava inadimplente e quitou a dívida por um valor muito reduzido. Nesse caso, pode não ter proveito econômico efetivo. Aí eu prefiro cobrar honorários em valor fixo separado.

## Sucumbência: calcule sobre o total mais benéfico

Nos honorários de sucumbência, não há uniformidade entre os juízes sobre o que compõe a "condenação". A minha estratégia: calcular sobre o total que for mais vantajoso — obrigação de pagar mais obrigação de fazer — e detalhar isso na petição inicial do cumprimento de sentença.

Se o juiz ou o banco discordarem, eles vão indicar o critério que entendem correto. Caso contrário, o valor que você calculou prevalece. É você quem escolhe o campo de batalha.

## Quando a sucumbência é fixada em valor irrisório

Já aconteceu de o juiz fixar R$ 1.000 de sucumbência numa ação em que 10% do proveito econômico seria R$ 5.000. Isso é relativamente fácil de majorar em apelação com dois fundamentos simples: (1) demonstrar que 10% do proveito já superaria amplamente o valor fixado; (2) mostrar que o valor não remunera adequadamente o trabalho desenvolvido.
`,
  },

  // 2. Venda casada em financiamento de veículo — mudança no RS
  {
    slug: 'venda-casada-financiamento-veiculo-rs',
    title: 'Venda casada em financiamento de veículo: o que mudou no RS',
    areas: 'revisional',
    keywords: 'venda casada, seguro, financiamento de veículo, 14ª Câmara, RS, jurisprudência, consignado',
    md: `# Venda casada em financiamento de veículo: o que mudou no RS

Antes de peticionar venda casada em financiamento de veículo, leia isso até o fim.

## O cenário tradicional

A lógica para reconhecer venda casada sempre foi essa: mesma data de assinatura no contrato de seguro e no contrato de crédito, sem contrato de seguro em apartado, banco e seguradora do mesmo grupo econômico. Com esses três elementos, você tinha um argumento sólido.

## O que mudou na 14ª Câmara do RS

A 14ª Câmara de Direito Privado do RS mudou o entendimento. Agora ela exige que **não exista contrato de seguro em apartado** para reconhecer a venda casada em financiamento de veículo. Se há um contrato separado — mesmo que assinado no mesmo dia, pelo mesmo grupo econômico — a câmara entende que houve liberdade de escolha do consumidor.

\`\`\`diagram
<svg viewBox="0 0 660 290" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif">
  <rect width="660" height="290" fill="#f8faff" rx="12"/>
  <text x="330" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#102882">Estratégia de alegação de venda casada — RS (2026)</text>

  <!-- Consignado -->
  <rect x="40" y="50" width="265" height="210" rx="10" fill="white" stroke="#b3caff" stroke-width="1.5"/>
  <rect x="40" y="50" width="265" height="38" rx="10" fill="#102882"/>
  <rect x="40" y="74" width="265" height="14" fill="#102882"/>
  <text x="172" y="73" text-anchor="middle" font-size="12" font-weight="700" fill="white">CONSIGNADO</text>

  <text x="172" y="112" text-anchor="middle" font-size="10.5" fill="#374151" font-weight="600">Alegação de venda casada:</text>
  <text x="172" y="128" text-anchor="middle" font-size="10" fill="#374151">✅  Mantida — câmaras de consignado</text>
  <text x="172" y="144" text-anchor="middle" font-size="10" fill="#374151">não mudaram o entendimento</text>

  <rect x="65" y="162" width="215" height="52" rx="8" fill="#dce8ff"/>
  <text x="172" y="183" text-anchor="middle" font-size="10" fill="#102882" font-weight="600">Requisitos que continuam valendo:</text>
  <text x="172" y="199" text-anchor="middle" font-size="9.5" fill="#102882">mesma data · mesmo grupo · sem contrato</text>
  <text x="172" y="213" text-anchor="middle" font-size="9.5" fill="#102882">em apartado</text>

  <text x="172" y="246" text-anchor="middle" font-size="9.5" fill="#16a34a" font-weight="600">Continue peticionando normalmente</text>

  <!-- Financiamento veículo -->
  <rect x="355" y="50" width="265" height="210" rx="10" fill="white" stroke="#fca5a5" stroke-width="1.5"/>
  <rect x="355" y="50" width="265" height="38" rx="10" fill="#b91c1c"/>
  <rect x="355" y="74" width="265" height="14" fill="#b91c1c"/>
  <text x="487" y="73" text-anchor="middle" font-size="12" font-weight="700" fill="white">FINANCIAMENTO DE VEÍCULO</text>

  <text x="487" y="112" text-anchor="middle" font-size="10.5" fill="#374151" font-weight="600">Alegação de venda casada:</text>
  <text x="487" y="128" text-anchor="middle" font-size="10" fill="#b91c1c">⚠️  14ª Câmara/RS mudou o entendimento</text>

  <rect x="380" y="142" width="215" height="52" rx="8" fill="#fff1f1"/>
  <text x="487" y="163" text-anchor="middle" font-size="10" fill="#b91c1c" font-weight="600">Novo requisito adicionado:</text>
  <text x="487" y="179" text-anchor="middle" font-size="9.5" fill="#b91c1c">ausência de contrato de seguro</text>
  <text x="487" y="193" text-anchor="middle" font-size="9.5" fill="#b91c1c">em apartado (mesmo que no mesmo dia)</text>

  <text x="487" y="230" text-anchor="middle" font-size="9.5" fill="#b91c1c" font-weight="600">Por ora, evitar esse pedido no RS</text>
  <text x="487" y="244" text-anchor="middle" font-size="9.5" fill="#b91c1c">Pesquise a jurisprudência local antes</text>
</svg>
\`\`\`

## Qual é a estratégia correta agora

**Para consignado:** continue peticionando venda casada normalmente. As câmaras que julgam consignado no RS não mudaram o entendimento — os três requisitos tradicionais continuam sendo suficientes.

**Para financiamento de veículo no RS:** por ora, **não peticionei venda casada**. A 14ª Câmara é a que mais julga esses casos, e o risco de perder esse ponto é alto.

Minha estratégia hoje: foco nos juros abusivos, na capitalização e na tarifa. São pedidos com base mais sólida e que não dependem de um requisito novo que ainda está se consolidando.

## O que fazer antes de qualquer petição

Pesquise a jurisprudência local — do seu tribunal, da câmara específica onde a ação provavelmente vai parar. Isso faz toda a diferença entre um pedido bem-sucedido e um pedido que você já sabe que vai perder antes mesmo de protocolar.

A diferença entre ganhar dinheiro de fato ou não está frequentemente na adaptação rápida às mudanças de jurisprudência.
`,
  },

  // 3. FACTA e o refinanciamento alegado
  {
    slug: 'facta-refinanciamento-como-refutar',
    title: 'FACTA e o refinanciamento alegado: como identificar e refutar',
    areas: 'revisional',
    keywords: 'FACTA, refinanciamento, liquidação antecipada, banco, prova, estratégia',
    md: `# FACTA e o refinanciamento alegado: como identificar e refutar

Já vi isso acontecer diversas vezes: o cliente chega dizendo que nunca fez refinanciamento, e a FACTA apresenta um "refinanciamento" no processo que simplesmente não existiu.

## Por que a FACTA faz isso

A alegação de refinanciamento é a defesa preferida da FACTA quando ela quer reduzir o valor da restituição. A lógica deles é: "houve uma liquidação antecipada do contrato original e contratação de um novo, então as parcelas do primeiro contrato foram 'pagas' pelo refinanciamento."

O problema é que a FACTA já foi flagrada apresentando refinanciamentos que **nunca aconteceram**. Isso não é erro — é uma estratégia processual deliberada.

## Como verificar antes de qualquer coisa

Assim que o cliente mencionar que a FACTA está alegando refinanciamento, o primeiro passo é investigar:

1. **Pergunte diretamente ao cliente:** "Você se lembra de ter assinado um novo contrato com a FACTA? Recebeu algum depósito na conta referente a um novo empréstimo?"
2. **Analise os contracheques** (se for consignado): os descontos aparecem como parcelas do contrato novo?
3. **Verifique os extratos bancários do período:** há algum crédito do banco que indique um novo empréstimo sendo liberado?

Se nada disso confirmar o refinanciamento, você tem um caminho claro.

## A narrativa jurídica correta

Refinanciamento, tecnicamente, é a **liquidação antecipada do contrato vigente** por meio da contratação de um novo crédito. Isso significa que:

- As parcelas do contrato original foram "pagas" — mas a fonte do pagamento foi um novo empréstimo
- Existe obrigatoriamente um **contrato de refinanciamento** documentando isso
- O cliente recebeu ou teve acesso ao novo crédito de alguma forma

Se o banco está alegando refinanciamento mas **não juntou o contrato**, você pede que ele comprove. Quem alega, prova — e isso vale para o banco também.

\`\`\`diagram
<svg viewBox="0 0 660 260" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif">
  <rect width="660" height="260" fill="#f8faff" rx="12"/>
  <text x="330" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#102882">Resposta à alegação de refinanciamento da FACTA</text>

  <!-- Coluna 1 -->
  <rect x="30" y="45" width="185" height="195" rx="10" fill="white" stroke="#b3caff" stroke-width="1.5"/>
  <text x="122" y="68" text-anchor="middle" font-size="10.5" font-weight="700" fill="#102882">1. Verificar com o cliente</text>
  <text x="122" y="88" text-anchor="middle" font-size="9.5" fill="#374151">Algum depósito na conta?</text>
  <text x="122" y="104" text-anchor="middle" font-size="9.5" fill="#374151">Novo contrato assinado?</text>
  <text x="122" y="120" text-anchor="middle" font-size="9.5" fill="#374151">Novo desconto no contracheque?</text>
  <rect x="50" y="136" width="145" height="30" rx="6" fill="#dce8ff"/>
  <text x="122" y="156" text-anchor="middle" font-size="9.5" fill="#102882" font-weight="600">Se tudo negativo →</text>
  <text x="122" y="210" text-anchor="middle" font-size="9" fill="#6b7280">Avança para o passo 2</text>

  <!-- Seta 1 -->
  <text x="234" y="150" text-anchor="middle" font-size="20" fill="#102882">→</text>

  <!-- Coluna 2 -->
  <rect x="248" y="45" width="185" height="195" rx="10" fill="white" stroke="#b3caff" stroke-width="1.5"/>
  <text x="340" y="68" text-anchor="middle" font-size="10.5" font-weight="700" fill="#102882">2. Exigir prova do banco</text>
  <text x="340" y="88" text-anchor="middle" font-size="9.5" fill="#374151">Peticionar: quem alega,</text>
  <text x="340" y="104" text-anchor="middle" font-size="9.5" fill="#374151">prova. Exigir que o banco</text>
  <text x="340" y="120" text-anchor="middle" font-size="9.5" fill="#374151">junte o contrato de</text>
  <text x="340" y="136" text-anchor="middle" font-size="9.5" fill="#374151">refinanciamento.</text>
  <rect x="268" y="152" width="145" height="30" rx="6" fill="#dce8ff"/>
  <text x="340" y="172" text-anchor="middle" font-size="9.5" fill="#102882" font-weight="600">Se banco não juntar →</text>
  <text x="340" y="210" text-anchor="middle" font-size="9" fill="#6b7280">Ausência de prova</text>

  <!-- Seta 2 -->
  <text x="451" y="150" text-anchor="middle" font-size="20" fill="#102882">→</text>

  <!-- Coluna 3 -->
  <rect x="465" y="45" width="165" height="195" rx="10" fill="#102882"/>
  <text x="547" y="75" text-anchor="middle" font-size="10.5" font-weight="700" fill="white">3. Argumento final</text>
  <text x="547" y="98" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.9)">"As parcelas foram pagas</text>
  <text x="547" y="114" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.9)">— a fonte é que muda.</text>
  <text x="547" y="130" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.9)">Sem contrato juntado,</text>
  <text x="547" y="146" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.9)">não há refinanciamento</text>
  <text x="547" y="162" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.9)">a ser considerado."</text>
  <rect x="485" y="178" width="125" height="40" rx="6" fill="rgba(255,255,255,0.15)"/>
  <text x="547" y="196" text-anchor="middle" font-size="9.5" fill="white" font-weight="600">Restituição integral</text>
  <text x="547" y="212" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.8)">mantida</text>
</svg>
\`\`\`

## A narrativa que funciona na petição

Quando não há contrato de refinanciamento juntado pelo banco, o argumento é simples: "As parcelas foram pagas — isso o banco concorda. A controvérsia é a fonte do pagamento. Sem o contrato de refinanciamento nos autos, não há como reconhecer a alegação do banco. Quem alega, prova."

Esse argumento é limpo, direto e coloca o ônus onde ele deve ficar.
`,
  },

  // 4. Banco que não readéqua parcelas: astreintes
  {
    slug: 'banco-nao-readequa-parcelas-astreintes',
    title: 'Banco que não readéqua as parcelas: como acionar as astreintes',
    areas: 'cumprimento de sentença',
    keywords: 'astreintes, multa, obrigação de fazer, readequação, parcelas, cumprimento, banco, intimação',
    md: `# Banco que não readéqua as parcelas: como acionar as astreintes

Você ganhou a ação. A sentença determinou a readequação das parcelas. E o banco simplesmente não fez. O que você faz agora?

Essa situação é mais comum do que parece — principalmente em financiamentos de veículo, onde o banco às vezes prefere ignorar a obrigação de fazer e esperar você cobrar.

## A lógica das astreintes

A obrigação de fazer (readequação das parcelas, exclusão do cadastro de inadimplentes) não pode ser cumprida pelo advogado no lugar do banco. Quem precisa fazer é o banco. Então a única ferramenta é a pressão econômica: **multa diária pelo descumprimento**.

As astreintes servem exatamente para isso — tornar o descumprimento mais caro do que o cumprimento. Quanto maior a resistência do banco, maior o valor acumulado.

## O que fazer na prática

1. **Peticione requerendo o cumprimento da obrigação de fazer**, com prazo determinado.
2. **Requeira a cominação de multa diária** (astreintes) por descumprimento, nos termos do Art. 536, § 1º do CPC.
3. Se o banco não cumprir no prazo, a multa começa a acumular automaticamente.
4. Quando o banco finalmente cumprir, você inclui o valor acumulado no cumprimento de sentença.

\`\`\`diagram
<svg viewBox="0 0 660 240" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif">
  <rect width="660" height="240" fill="#f8faff" rx="12"/>
  <text x="330" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#102882">Fluxo para acionar astreintes por descumprimento</text>

  <!-- Passo 1 -->
  <rect x="30" y="48" width="140" height="80" rx="8" fill="#102882"/>
  <text x="100" y="73" text-anchor="middle" font-size="10" font-weight="700" fill="white">1. Peticionar</text>
  <text x="100" y="90" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.9)">Cobrar o cumprimento</text>
  <text x="100" y="105" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.9)">da obrigação de fazer</text>
  <text x="100" y="120" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.9)">+ prazo determinado</text>

  <text x="192" y="93" text-anchor="middle" font-size="18" fill="#102882">→</text>

  <!-- Passo 2 -->
  <rect x="210" y="48" width="140" height="80" rx="8" fill="#102882"/>
  <text x="280" y="73" text-anchor="middle" font-size="10" font-weight="700" fill="white">2. Requerer multa</text>
  <text x="280" y="90" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.9)">Astreintes diárias por</text>
  <text x="280" y="105" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.9)">descumprimento</text>
  <text x="280" y="120" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.9)">(Art. 536, § 1º CPC)</text>

  <text x="372" y="93" text-anchor="middle" font-size="18" fill="#102882">→</text>

  <!-- Passo 3 -->
  <rect x="390" y="48" width="140" height="80" rx="8" fill="#6b7280"/>
  <text x="460" y="73" text-anchor="middle" font-size="10" font-weight="700" fill="white">3. Banco ignora</text>
  <text x="460" y="90" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.9)">Multa começa a</text>
  <text x="460" y="105" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.9)">acumular diariamente</text>
  <text x="460" y="120" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.9)">de forma automática</text>

  <text x="552" y="93" text-anchor="middle" font-size="18" fill="#102882">→</text>

  <!-- Resultado -->
  <rect x="570" y="48" width="60" height="80" rx="8" fill="#16a34a"/>
  <text x="600" y="85" text-anchor="middle" font-size="9" font-weight="700" fill="white">Banco</text>
  <text x="600" y="100" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.9)">cumpre</text>

  <!-- Rodapé -->
  <rect x="30" y="150" width="600" height="68" rx="10" fill="white" stroke="#b3caff" stroke-width="1.5"/>
  <text x="330" y="170" text-anchor="middle" font-size="11" font-weight="700" fill="#102882">Caso real: banco acumulou R$ 10.000 em multa</text>
  <text x="330" y="188" text-anchor="middle" font-size="10" fill="#374151">O banco resistiu por semanas à determinação de retirar o cliente do cadastro restritivo.</text>
  <text x="330" y="205" text-anchor="middle" font-size="10" fill="#374151">Quando a multa chegou a R$ 10.000, cumpriu a obrigação. O valor foi incluído no cumprimento de sentença.</text>
</svg>
\`\`\`

## Um caso real que vale mencionar

Tive um caso em que o banco acumulou R$ 10 mil em multa por descumprimento de uma determinação de retirar o cliente do cadastro de inadimplentes. Só depois que a multa chegou nesse patamar o banco resolveu cumprir. O valor foi incluído no cumprimento de sentença normalmente.

Funciona. O banco é racional — quando o custo do descumprimento supera o custo do cumprimento, ele age.

## Dica prática para consignados e cadastro restritivo

Quando o cliente está negativado indevidamente e a sentença determinou a retirada mas o banco não cumpriu, você tem dois caminhos em paralelo:

1. **Astreintes no próprio cumprimento** — pelo descumprimento da obrigação de fazer da sentença.
2. **Ação indenizatória separada** — porque a negativação indevida é um dano autônomo, independente do que acontece na execução da multa.

Não são excludentes. Você pode entrar com as duas ao mesmo tempo ou em sequência, dependendo da estratégia.
`,
  },

  // 5. Checklist de controle de repasses
  {
    slug: 'checklist-controle-repasses',
    title: 'Checklist de controle de repasses: como organizar o financeiro do escritório',
    areas: 'gestão do escritório',
    keywords: 'repasse, honorários, prestação de contas, NF, controle financeiro, cliente, escritório',
    md: `# Checklist de controle de repasses: como organizar o financeiro do escritório

Essa parte não tem nada de jurídico — mas é onde muitos escritórios perdem dinheiro ou criam conflitos desnecessários com clientes. Um processo claro de repasse evita os dois.

## Por que ter um processo

Quando você não tem um fluxo documentado, várias coisas podem acontecer: você repassa sem separar os honorários de sucumbência, o cliente não sabe exatamente o que está recebendo, você esquece de emitir nota fiscal, ou o comprovante fica perdido.

Com um processo definido, você consegue escalar isso sem depender de memória.

## O checklist completo

\`\`\`diagram
<svg viewBox="0 0 660 420" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif">
  <rect width="660" height="420" fill="#f8faff" rx="12"/>
  <text x="330" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#102882">Checklist de Controle de Repasses</text>

  <!-- Coluna esquerda: passos 1-5 -->
  <rect x="30" y="45" width="290" height="355" rx="10" fill="white" stroke="#b3caff" stroke-width="1.5"/>
  <text x="175" y="68" text-anchor="middle" font-size="10.5" font-weight="700" fill="#102882">RECEBIMENTO E SEPARAÇÃO</text>

  <text x="52" y="92" font-size="10" fill="#374151">① Registrar data e valor recebido na conta</text>
  <text x="52" y="112" font-size="10" fill="#374151">② Identificar o cliente correspondente</text>
  <text x="52" y="132" font-size="10" fill="#374151">③ Separar honorários de sucumbência</text>
  <text x="52" y="148" font-size="9.5" fill="#6b7280">     → Lançar na planilha Excel</text>
  <text x="52" y="163" font-size="9.5" fill="#6b7280">     → Emitir NF para o banco</text>
  <text x="52" y="183" font-size="10" fill="#374151">④ Calcular honorários contratuais (% do contrato)</text>
  <text x="52" y="199" font-size="9.5" fill="#6b7280">     → Lançar na planilha</text>
  <text x="52" y="214" font-size="9.5" fill="#6b7280">     → Emitir NF para o cliente</text>
  <text x="52" y="234" font-size="10" fill="#374151">⑤ Calcular valor líquido a repassar ao cliente</text>

  <line x1="50" y1="250" x2="300" y2="250" stroke="#b3caff" stroke-width="1"/>
  <text x="175" y="272" text-anchor="middle" font-size="10.5" font-weight="700" fill="#102882">DOCUMENTAÇÃO E REPASSE</text>

  <text x="52" y="296" font-size="10" fill="#374151">⑥ Elaborar prestação de contas</text>
  <text x="52" y="312" font-size="9.5" fill="#6b7280">     → Enviar ao cliente para assinatura</text>
  <text x="52" y="332" font-size="10" fill="#374151">⑦ Receber prestação de contas assinada</text>
  <text x="52" y="348" font-size="9.5" fill="#6b7280">     → Salvar na pasta "Financeiro" do cliente</text>
  <text x="52" y="368" font-size="10" fill="#374151">⑧ Realizar Pix ao cliente</text>
  <text x="52" y="384" font-size="9.5" fill="#6b7280">     → Salvar comprovante na pasta</text>

  <!-- Coluna direita: passos 9-10 + pasta -->
  <rect x="340" y="45" width="290" height="175" rx="10" fill="white" stroke="#b3caff" stroke-width="1.5"/>
  <text x="485" y="68" text-anchor="middle" font-size="10.5" font-weight="700" fill="#102882">PÓS-REPASSE</text>
  <text x="362" y="92" font-size="10" fill="#374151">⑨ Enviar comprovante de pagamento ao cliente</text>
  <text x="362" y="118" font-size="10" fill="#374151">⑩ Pedir avaliação no Google</text>
  <text x="362" y="138" font-size="10" fill="#374151">⑪ Pedir comentário no Reels do Instagram</text>
  <text x="362" y="154" font-size="9.5" fill="#6b7280">     (anúncio de prospecção em andamento)</text>

  <!-- Pasta Financeiro -->
  <rect x="340" y="235" width="290" height="165" rx="10" fill="#102882"/>
  <text x="485" y="262" text-anchor="middle" font-size="11" font-weight="700" fill="white">📁 Pasta "Financeiro" do cliente</text>
  <text x="485" y="284" text-anchor="middle" font-size="10" fill="rgba(255,255,255,0.9)">O que deve estar aqui ao final do processo:</text>
  <text x="362" y="308" font-size="10" fill="rgba(255,255,255,0.85)">✓  Contrato de honorários assinado</text>
  <text x="362" y="328" font-size="10" fill="rgba(255,255,255,0.85)">✓  Prestação de contas assinada</text>
  <text x="362" y="348" font-size="10" fill="rgba(255,255,255,0.85)">✓  Comprovante do Pix</text>
  <text x="362" y="380" font-size="9" fill="rgba(255,255,255,0.6)">Sem esses três documentos, o repasse não está completo.</text>
</svg>
\`\`\`

## Honorários de sucumbência x honorários contratuais

Isso confunde bastante no início. São coisas diferentes:

**Honorários de sucumbência:** fixados pelo juiz na sentença, pagos pelo banco ao advogado. A nota fiscal vai para o **banco**.

**Honorários contratuais:** combinados no contrato de honorários com o cliente, calculados sobre o proveito econômico. A nota fiscal vai para o **cliente**.

Os dois podem ser cobrados na mesma ação — e geralmente são.

## O caso do cumprimento só de honorários

Às vezes o banco compensa totalmente a dívida do cliente (o valor da restituição vai para abater o saldo devedor) e não sobra nada para repassar ao cliente. Nesse caso, você ainda entra com cumprimento de sentença — mas **só para cobrar os honorários advocatícios**.

Essa situação tem uma vantagem extra: o banco fica "amarrado" e não pode ajuizar busca e apreensão sem antes verificar o novo valor da parcela readequada.

## Desistência do cliente e os honorários

Se o cliente quiser desistir da ação, os honorários são devidos de qualquer forma. Você pode cobrar de duas formas:

- **% sobre o proveito econômico estimado** (o que ele teria recebido se continuasse)
- **Valor fixo previsto em contrato** para a fase de conhecimento

Na prática, quando o cliente entende quanto deixou de ganhar ao desistir, a maioria decide não desistir.
`,
  },

  // 6. Tarifa de cadastro: quando pode ser cobrada
  {
    slug: 'tarifa-cadastro-quando-pode-ser-cobrada',
    title: 'Tarifa de cadastro: quando o banco pode cobrar e como verificar',
    areas: 'revisional',
    keywords: 'tarifa de cadastro, Bradesco, Bacen, média, 1,5x, conta encerrada, novo relacionamento',
    md: `# Tarifa de cadastro: quando o banco pode cobrar e como verificar

A tarifa de cadastro é um dos itens que geram mais dúvidas porque **às vezes ela é válida** — e não é todo advogado que sabe quando contestar e quando deixar passar.

## A regra geral

A tarifa de cadastro é cobrada para remunerar o custo de análise de crédito na contratação. Em tese, ela só faz sentido quando há um novo relacionamento entre as partes — uma nova análise de crédito efetiva.

O Bacen estabelece um teto informal: a tarifa não pode exceder **1,5 vezes a média praticada pelo mercado no período da contratação**.

## Quando a tarifa pode ser válida

Pegue o caso da Bradesco Financeira. Se o cliente tinha conta no Bradesco, encerrou essa conta e depois de um tempo reabriu e contratou um novo empréstimo — a tarifa de cadastro pode ser válida. Por quê? Porque houve um **novo relacionamento** entre as partes. A análise de crédito precisou ser refeita do zero.

Nesse caso, não adianta contestar a cobrança da tarifa em si. O que você faz é verificar se o **valor** está dentro do limite do Bacen.

## Como verificar o valor correto

O processo é simples:

1. Pesquise **"valor médio tarifas Bacen"** no Google
2. Acesse o portal do Banco Central e consulte a média de tarifas para o período da contratação
3. Multiplique a média por 1,5 — esse é o teto
4. Compare com o que o banco cobrou

Se o banco cobrou acima do teto, você pede a **redução ao patamar médio do Bacen**, não a devolução integral.

\`\`\`diagram
<svg viewBox="0 0 620 220" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif">
  <rect width="620" height="220" fill="#f8faff" rx="12"/>
  <text x="310" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#102882">Avaliação da tarifa de cadastro</text>

  <!-- Verificação inicial -->
  <rect x="30" y="48" width="165" height="150" rx="10" fill="white" stroke="#b3caff" stroke-width="1.5"/>
  <text x="112" y="72" text-anchor="middle" font-size="10" font-weight="700" fill="#102882">Novo relacionamento?</text>
  <text x="112" y="96" text-anchor="middle" font-size="9.5" fill="#374151">Conta encerrada e</text>
  <text x="112" y="112" text-anchor="middle" font-size="9.5" fill="#374151">reaberta? Primeiro</text>
  <text x="112" y="128" text-anchor="middle" font-size="9.5" fill="#374151">contrato com o banco?</text>
  <text x="112" y="150" text-anchor="middle" font-size="9" fill="#6b7280">Se sim → tarifa pode</text>
  <text x="112" y="166" text-anchor="middle" font-size="9" fill="#6b7280">ser válida. Vá ao</text>
  <text x="112" y="182" text-anchor="middle" font-size="9" fill="#6b7280">passo seguinte.</text>

  <text x="210" y="128" text-anchor="middle" font-size="18" fill="#102882">→</text>

  <!-- Verificação do valor -->
  <rect x="225" y="48" width="165" height="150" rx="10" fill="white" stroke="#b3caff" stroke-width="1.5"/>
  <text x="307" y="72" text-anchor="middle" font-size="10" font-weight="700" fill="#102882">Consultar média Bacen</text>
  <text x="307" y="96" text-anchor="middle" font-size="9.5" fill="#374151">Média do mercado</text>
  <text x="307" y="112" text-anchor="middle" font-size="9.5" fill="#374151">no mês da contratação.</text>
  <text x="307" y="132" text-anchor="middle" font-size="9.5" fill="#374151">Teto = média × 1,5</text>
  <text x="307" y="162" text-anchor="middle" font-size="9" fill="#6b7280">Pesquise "valor médio</text>
  <text x="307" y="178" text-anchor="middle" font-size="9" fill="#6b7280">tarifas Bacen" no Google</text>

  <text x="405" y="128" text-anchor="middle" font-size="18" fill="#102882">→</text>

  <!-- Resultado -->
  <rect x="420" y="48" width="170" height="150" rx="10" fill="#102882"/>
  <text x="505" y="75" text-anchor="middle" font-size="10" font-weight="700" fill="white">Resultado</text>
  <text x="505" y="98" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.9)">Se cobrado &gt; teto:</text>
  <text x="505" y="115" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.9)">pedir redução ao</text>
  <text x="505" y="131" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.9)">patamar médio</text>
  <text x="505" y="155" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.75)">Se cobrado ≤ teto:</text>
  <text x="505" y="171" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.75)">não contestar o valor</text>
  <text x="505" y="187" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.75)">(pode ser válido)</text>
</svg>
\`\`\`

## Quando a tarifa claramente não pode ser cobrada

Se o cliente tem um **relacionamento contínuo** com o banco — contratos anteriores, conta ativa, histórico de crédito já cadastrado — não há justificativa para uma nova análise de crédito. Nesse caso, a tarifa de cadastro pode ser contestada em sua totalidade, não só o excesso.

A chave é distinguir: novo relacionamento (pode ser válida, verifique o valor) vs. relacionamento contínuo (contestar a cobrança).
`,
  },
]

// ───────────────────────────────────────────────────────────
// FUNDAMENTO: Honorários sobre proveito econômico — base legal
// ───────────────────────────────────────────────────────────

const fundamentos = [
  {
    title: 'Honorários contratuais calculados sobre o proveito econômico total (parcelas pagas + futuras)',
    allegationType: 'Honorários advocatícios',
    body: md2html(`O proveito econômico do cliente nas ações revisionais bancárias não se limita à restituição do período já pago. A base de cálculo dos honorários contratuais deve compreender duas parcelas: (a) o excesso cobrado nas parcelas já pagas, corrigido monetariamente e com juros até a data do cálculo, e (b) a economia decorrente da readequação das parcelas vincendas. Somar apenas a diferença nominal entre o valor original e o novo valor contratado resulta em base inferior ao efetivo proveito econômico obtido pelo cliente. Fundamento: art. 85, § 2º do CPC, que determina a fixação dos honorários conforme o "grau de zelo profissional, o lugar da prestação, a natureza e importância da causa, o trabalho realizado pelo advogado e o tempo exigido para o seu serviço"; e os critérios de proporcionalidade e equidade do § 8º do mesmo artigo.`),
  },
  {
    title: 'Astreintes por descumprimento de obrigação de fazer — readequação de parcelas',
    allegationType: 'Cumprimento de sentença',
    body: md2html(`O descumprimento da obrigação de fazer imposta em sentença (readequação das parcelas, exclusão de cadastro restritivo) autoriza a cominação de multa diária (astreintes) nos termos do art. 536, § 1º do CPC, independentemente de pedido expresso na petição inicial, desde que a inadimplência do devedor seja constatada. A multa tem natureza coercitiva e não compensa os danos — acumula-se com a obrigação principal e pode ser cobrada nos próprios autos do cumprimento de sentença.`),
  },
  {
    title: 'Ônus da prova do refinanciamento — incumbência do banco',
    allegationType: 'Revisional',
    body: md2html(`Alegando o banco a existência de refinanciamento para justificar a ausência de restituição em dinheiro ao consumidor, incumbe-lhe demonstrar o fato constitutivo de seu direito, nos termos do art. 373, II do CPC. A mera afirmação de que houve liquidação antecipada por novo crédito, sem a juntada do contrato de refinanciamento ou da documentação bancária comprobatória, é insuficiente para afastar o direito do consumidor à devolução dos valores cobrados indevidamente. O refinanciamento, como negócio jurídico, exige forma escrita e deve estar documentado nos autos.`),
  },
]

// ───────────────────────────────────────────────────────────
// INSERÇÃO DOS TEMAS
// ───────────────────────────────────────────────────────────

console.log('\n🔵 Inserindo temas...')
for (const t of temas) {
  const existing = await client.execute({
    sql: 'SELECT id FROM "Tema" WHERE slug = ?',
    args: [t.slug],
  })
  if (existing.rows.length) {
    console.log(`  ⏭  já existe: ${t.slug}`)
    continue
  }
  const id = uid()
  await client.execute({
    sql: `INSERT INTO "Tema" (id, slug, title, areas, keywords, draftMd, publishedMd, publishedAt, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, t.slug, t.title, t.areas, t.keywords, t.md, t.md, now, now, now],
  })
  console.log(`  ✓ ${t.title}`)
}

// ───────────────────────────────────────────────────────────
// INSERÇÃO DOS FUNDAMENTOS
// ───────────────────────────────────────────────────────────

console.log('\n🔵 Inserindo fundamentos...')
for (const f of fundamentos) {
  const existing = await client.execute({
    sql: 'SELECT id FROM "Fundamento" WHERE title = ?',
    args: [f.title],
  })
  if (existing.rows.length) {
    console.log(`  ⏭  já existe: ${f.title}`)
    continue
  }
  const id = uid()
  await client.execute({
    sql: `INSERT INTO "Fundamento" (id, title, allegationType, body, isOfficial, authorId, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, 1, ?, ?, ?)`,
    args: [id, f.title, f.allegationType, f.body, adminId, now, now],
  })
  console.log(`  ✓ ${f.title}`)
}

console.log('\n✅ Concluído.')
client.close()
