/**
 * Importa temas e fundamentos extraídos das aulas de novembro/2026.
 * Usa @libsql/client direto (Prisma CLI não funciona com adapter externo).
 * Run: node --env-file=.env scripts/importar-aulas.mjs
 */
import { createClient } from '@libsql/client'
import { marked } from 'marked'
import 'dotenv/config'

function md2html(text) {
  return marked.parse(text, { async: false })
}

const client = createClient({
  url: process.env.DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
})

function uid() {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}
const now = new Date().toISOString()

// ─── Admin user ──────────────────────────────────────────────────────────────
const { rows } = await client.execute("SELECT id FROM \"User\" WHERE role = 'admin' LIMIT 1")
if (!rows.length) { console.error('Admin não encontrado.'); process.exit(1) }
const adminId = rows[0].id
console.log('Admin:', adminId)

// ─── SVGs ────────────────────────────────────────────────────────────────────

const SVG_CUMPRIMENTO = `<svg viewBox="0 0 620 450" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:620px;display:block;margin:0 auto">
  <defs>
    <marker id="a1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#102882"/>
    </marker>
  </defs>
  <rect x="60" y="8" width="500" height="52" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <circle cx="96" cy="34" r="14" fill="#102882"/>
  <text x="96" y="39" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="white">1</text>
  <text x="120" y="29" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#102882">Baixar processo inteiro + descritivo</text>
  <text x="120" y="48" font-family="system-ui,sans-serif" font-size="11" fill="#374151">ePROC: vá ao 2º grau e baixe os dois graus. Peça o descritivo atualizado ao cliente.</text>
  <line x1="310" y1="60" x2="310" y2="80" stroke="#102882" stroke-width="1.5" marker-end="url(#a1)"/>
  <rect x="60" y="82" width="500" height="52" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <circle cx="96" cy="108" r="14" fill="#102882"/>
  <text x="96" y="113" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="white">2</text>
  <text x="120" y="103" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#102882">Enviar ao Claude e ativar a skill</text>
  <text x="120" y="122" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Skill de cumprimento de sentença. Aguardar o dossiê gerado pelo Claude.</text>
  <line x1="310" y1="134" x2="310" y2="154" stroke="#102882" stroke-width="1.5" marker-end="url(#a1)"/>
  <rect x="60" y="156" width="500" height="52" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <circle cx="96" cy="182" r="14" fill="#102882"/>
  <text x="96" y="187" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="white">3</text>
  <text x="120" y="177" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#102882">Receber o dossiê</text>
  <text x="120" y="196" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Ficha com taxa, prazo, parcela, correção (IPCA/Selic) e honorários.</text>
  <line x1="310" y1="208" x2="310" y2="228" stroke="#102882" stroke-width="1.5" marker-end="url(#a1)"/>
  <rect x="60" y="230" width="500" height="52" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <circle cx="96" cy="256" r="14" fill="#102882"/>
  <text x="96" y="261" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="white">4</text>
  <text x="120" y="251" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#102882">Calcular na ZARCALC</text>
  <text x="120" y="270" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Copiar dados do dossiê. Carregar extrato. Marcar mora e restituição.</text>
  <line x1="310" y1="282" x2="310" y2="302" stroke="#102882" stroke-width="1.5" marker-end="url(#a1)"/>
  <rect x="60" y="304" width="500" height="52" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <circle cx="96" cy="330" r="14" fill="#102882"/>
  <text x="96" y="335" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="white">5</text>
  <text x="120" y="325" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#102882">Anexar cálculo ao Claude</text>
  <text x="120" y="344" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Receber petição em DOC/PDF + documentos do processo + pasta do cliente.</text>
  <line x1="310" y1="356" x2="310" y2="376" stroke="#102882" stroke-width="1.5" marker-end="url(#a1)"/>
  <rect x="60" y="378" width="500" height="58" rx="8" fill="#102882" stroke="#102882" stroke-width="1.5"/>
  <circle cx="96" cy="407" r="14" fill="white"/>
  <text x="96" y="412" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#102882">6</text>
  <text x="120" y="402" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="white">Conferir e protocolar</text>
  <text x="120" y="421" font-family="system-ui,sans-serif" font-size="11" fill="#b3caff">Revisar cálculo, jurisprudências e valores. Renomear arquivos se necessário.</text>
  <text x="310" y="447" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#6b7280">Fluxo ensinado por Camila Meller · ZAR na prática 04.11.2026</text>
</svg>`

const SVG_RESTITUICAO = `<svg viewBox="0 0 680 310" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:680px;display:block;margin:0 auto">
  <defs>
    <marker id="a2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#102882"/>
    </marker>
  </defs>
  <rect x="190" y="8" width="300" height="48" rx="8" fill="#102882"/>
  <text x="340" y="28" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="white">Sentença determina compensação</text>
  <text x="340" y="47" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#b3caff">do valor pago a mais</text>
  <line x1="340" y1="56" x2="340" y2="82" stroke="#102882" stroke-width="1.5" marker-end="url(#a2)"/>
  <rect x="190" y="84" width="300" height="48" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <text x="340" y="104" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#102882">Cliente tem parcelas</text>
  <text x="340" y="123" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#102882">vencidas?</text>
  <line x1="190" y1="108" x2="90" y2="175" stroke="#102882" stroke-width="1.5" marker-end="url(#a2)"/>
  <text x="115" y="150" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#102882">SIM</text>
  <line x1="490" y1="108" x2="590" y2="175" stroke="#102882" stroke-width="1.5" marker-end="url(#a2)"/>
  <text x="535" y="150" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#102882">NÃO</text>
  <rect x="10" y="177" width="250" height="70" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <text x="135" y="200" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#102882">Compensar só o vencido</text>
  <text x="135" y="220" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Apenas parcelas já vencidas</text>
  <text x="135" y="237" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">podem ser compensadas (Art. 368 CC)</text>
  <rect x="420" y="177" width="250" height="70" rx="8" fill="#102882" stroke="#102882" stroke-width="1.5"/>
  <text x="545" y="200" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="white">Pedir a restituição</text>
  <text x="545" y="220" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#b3caff">A lei proíbe compensar o que</text>
  <text x="545" y="237" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#b3caff">ainda não venceu</text>
  <rect x="145" y="265" width="390" height="38" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1"/>
  <text x="340" y="280" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="600" fill="#b45309">Sentença ambígua ("saldo devedor")?</text>
  <text x="340" y="296" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#b45309">Faça embargos de declaração para esclarecer que é só o vencido.</text>
</svg>`

const SVG_INADIMPLENTE = `<svg viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:680px;display:block;margin:0 auto">
  <rect x="10" y="8" width="318" height="34" rx="6" fill="#102882"/>
  <text x="169" y="30" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="white">Cliente em dia</text>
  <rect x="352" y="8" width="318" height="34" rx="6" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <text x="511" y="30" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#102882">Cliente inadimplente</text>
  <rect x="10" y="52" width="318" height="34" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="169" y="74" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Um cumprimento só (principal + honorários)</text>
  <rect x="352" y="52" width="318" height="34" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="511" y="74" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Só honorários de sucumbência — alinhe o risco</text>
  <rect x="10" y="96" width="318" height="34" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="169" y="118" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Banco costuma pagar o incontroverso</text>
  <rect x="352" y="96" width="318" height="34" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="511" y="118" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Sem cumprimento do principal = sem alvo fácil de impugnação</text>
  <rect x="10" y="140" width="318" height="34" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="169" y="162" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Honorários contratuais conforme o contrato</text>
  <rect x="352" y="140" width="318" height="34" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="511" y="162" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Honorários cobrados direto do cliente, sem abater</text>
  <rect x="10" y="192" width="660" height="40" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1"/>
  <text x="340" y="209" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="600" fill="#b45309">⚠ Atenção: cumprimento do principal com cliente inadimplente pode fazer o banco emitir</text>
  <text x="340" y="225" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#b45309">todos os boletos em aberto. Avalie caso a caso e alinhe o risco com o cliente antes.</text>
</svg>`

const SVG_HONORARIOS = `<svg viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:680px;display:block;margin:0 auto">
  <defs>
    <marker id="a3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#102882"/>
    </marker>
  </defs>
  <rect x="8" y="40" width="130" height="48" rx="8" fill="#102882"/>
  <text x="73" y="62" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="white">Banco</text>
  <text x="73" y="80" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#b3caff">deposita no processo</text>
  <line x1="138" y1="64" x2="168" y2="64" stroke="#102882" stroke-width="1.5" marker-end="url(#a3)"/>
  <rect x="170" y="40" width="130" height="48" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <text x="235" y="62" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#102882">Alvará</text>
  <text x="235" y="80" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#374151">conta do escritório</text>
  <line x1="300" y1="64" x2="330" y2="64" stroke="#102882" stroke-width="1.5" marker-end="url(#a3)"/>
  <rect x="332" y="40" width="130" height="48" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <text x="397" y="62" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#102882">Escritório</text>
  <text x="397" y="80" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#374151">emite nota, presta contas</text>
  <line x1="462" y1="64" x2="492" y2="64" stroke="#102882" stroke-width="1.5" marker-end="url(#a3)"/>
  <rect x="494" y="40" width="130" height="48" rx="8" fill="#102882"/>
  <text x="559" y="62" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="white">Cliente</text>
  <text x="559" y="80" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#b3caff">recebe o repasse</text>
  <rect x="8" y="110" width="316" height="68" rx="8" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="166" y="133" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#102882">Proposta A — Com entrada</text>
  <text x="166" y="152" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Entrada + 30% no êxito</text>
  <text x="166" y="169" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Escolha de alguns clientes todo mês</text>
  <rect x="356" y="110" width="316" height="68" rx="8" fill="#102882"/>
  <text x="514" y="133" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="white">Proposta B — Sem entrada</text>
  <text x="514" y="152" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#b3caff">35% no êxito</text>
  <text x="514" y="169" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#b3caff">Escolha da maioria dos clientes</text>
</svg>`

const SVG_JURISPRUDENCIA = `<svg viewBox="0 0 620 280" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:620px;display:block;margin:0 auto">
  <defs>
    <marker id="a4" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#102882"/>
    </marker>
  </defs>
  <rect x="160" y="8" width="300" height="45" rx="8" fill="#102882"/>
  <text x="310" y="27" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="white">Novo processo para distribuir</text>
  <text x="310" y="45" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#b3caff">Contrato de outro estado ou situação nova</text>
  <line x1="310" y1="53" x2="310" y2="78" stroke="#102882" stroke-width="1.5" marker-end="url(#a4)"/>
  <rect x="160" y="80" width="300" height="45" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <text x="310" y="100" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#102882">Pesquise a jurisprudência</text>
  <text x="310" y="118" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">do estado onde será ajuizado</text>
  <line x1="310" y1="125" x2="310" y2="150" stroke="#102882" stroke-width="1.5" marker-end="url(#a4)"/>
  <rect x="160" y="152" width="300" height="45" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <text x="310" y="172" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#102882">A jurisprudência é favorável?</text>
  <line x1="160" y1="174" x2="80" y2="225" stroke="#102882" stroke-width="1.5" marker-end="url(#a4)"/>
  <text x="97" y="208" font-family="system-ui,sans-serif" font-size="11" font-weight="600" fill="#102882">SIM</text>
  <line x1="460" y1="174" x2="540" y2="225" stroke="#102882" stroke-width="1.5" marker-end="url(#a4)"/>
  <text x="488" y="208" font-family="system-ui,sans-serif" font-size="11" font-weight="600" fill="#102882">NÃO</text>
  <rect x="8" y="227" width="230" height="45" rx="8" fill="#102882"/>
  <text x="123" y="247" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="white">Ajuizar no estado</text>
  <text x="123" y="264" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#b3caff">do contrato normalmente</text>
  <rect x="382" y="227" width="230" height="45" rx="8" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <text x="497" y="247" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#102882">Avalie o domicílio do cliente</text>
  <text x="497" y="264" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">com comprovante de residência</text>
</svg>`

const SVG_MODELO = `<svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:680px;display:block;margin:0 auto">
  <rect x="10" y="8" width="318" height="34" rx="6" fill="#dce8ff" stroke="#102882" stroke-width="1.5"/>
  <text x="169" y="30" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#102882">Modelo boutique</text>
  <rect x="352" y="8" width="318" height="34" rx="6" fill="#102882"/>
  <text x="511" y="30" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="white">Modelo volume</text>
  <rect x="10" y="52" width="318" height="30" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="169" y="72" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Menos ações, atendimento personalizado</text>
  <rect x="352" y="52" width="318" height="30" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="511" y="72" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Muitas ações, fluxo de caixa por volume</text>
  <rect x="10" y="92" width="318" height="30" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="169" y="112" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Entrada + 30% ou entrada + êxito menor</text>
  <rect x="352" y="92" width="318" height="30" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="511" y="112" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Sem entrada + 35% ou entrada + 30%</text>
  <rect x="10" y="132" width="318" height="30" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="169" y="152" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Videochamada pode ser necessária</text>
  <rect x="352" y="132" width="318" height="30" rx="4" fill="#f8faff" stroke="#b3caff" stroke-width="1"/>
  <text x="511" y="152" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#374151">Tudo por WhatsApp, com playbook</text>
  <rect x="10" y="180" width="660" height="32" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1"/>
  <text x="340" y="197" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="600" fill="#b45309">Não existe certo ou errado: existe o modelo que funciona para a sua advocacia.</text>
  <text x="340" y="209" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#b45309">Defina o seu antes de ajustar honorários e atendimento.</text>
</svg>`

// ─── Temas ────────────────────────────────────────────────────────────────────

const temas = [
  {
    slug: 'cumprimento-de-sentenca-revisional',
    title: 'Cumprimento de Sentença Revisional',
    areas: 'revisional bancária, cumprimento de sentença',
    keywords: 'cumprimento, sentença, ZARCALC, cálculo, petição, dossiê, descritivo, mora descaracterizada',
    draftMd: `## O que é

O cumprimento de sentença é a fase em que você executa o que foi decidido na revisional: calcula o crédito do cliente, apresenta a conta ao juiz e cobra do banco. Enquanto a ação discute se os juros eram abusivos, o cumprimento diz: *a sentença reconheceu, agora calcule e pague*.

A Camila usa duas ferramentas juntas: a **skill de cumprimento de sentença no Claude** (que lê o processo e monta a ficha de cálculo) e a **ZARCALC** (que faz o cálculo financeiro). O resultado é a petição inicial e a pasta do cliente prontos em cerca de 10 a 16 minutos por caso — antes levava mais de uma hora.

## Esquema visual

\`\`\`diagram
${SVG_CUMPRIMENTO}
\`\`\`

## Documentos de partida

Dois documentos são obrigatórios antes de começar:

**Processo inteiro**
No ePROC, vá ao 2º grau e baixe os dois graus juntos. Se baixar a partir do 1º grau, vem incompleto. Se preferir, envie ao menos as decisões relevantes (sentença de 1º grau e acórdão, se houver).

**Descritivo de crédito atualizado**
Mostra tudo o que o cliente pagou, inclusive parcelas em atraso. Mesmo que o banco tenha juntado um extrato na contestação, ele está desatualizado — no cumprimento, você precisa do extrato atual. Peça ao cliente assim que transitar em julgado.

> **Consignado:** o descritivo em geral é desnecessário porque o desconto é sempre na mesma data. Nos financiamentos e empréstimos pessoais, com pagamentos em datas diferentes, é indispensável.

## O dossiê que o Claude monta

Com o processo e o descritivo, a skill gera um arquivo com tudo o que entra na calculadora:

| Informação | O que a skill indica |
|---|---|
| Decisão | O que foi afastado (juros, seguro, tarifas) e o que foi mantido |
| Valor financiado | Se mudou por algum item que não foi vencido |
| Taxa | Do contrato para a taxa média do Bacen (ou a fixada na sentença) |
| Restituição | Simples ou em dobro, conforme a sentença |
| Correção | IPCA de cada pagamento até a citação; Selic depois |
| Honorários | Percentual e base (condenação ou valor da causa) |

> **Atenção à taxa:** a calculadora trabalha sempre com a taxa ao mês. Se a sentença traz a taxa ao ano (ex.: 28,59% a.a.), confirme qual taxa mensal foi usada na inicial (ex.: 2,12% a.m.).

> **Jurisprudência marcada em vermelho:** a skill sinaliza toda citação para você conferir. Não confie cegamente — verifique se são as mais recentes do seu estado.

## Como preencher a ZARCALC

Deixe a ficha do Claude aberta ao lado da calculadora e copie os dados:

- Valor financiado
- Taxa do contrato (a.m.) e nova taxa (a.m.)
- Prazo, parcela e data do 1º vencimento

**Marcações importantes:**
- **Mora descaracterizada** — marque quando a sentença afastar a mora. Os juros e a multa pagos por atraso voltam ao cliente.
- **Restituição em dobro** — só marque se a sentença determinar. A calculadora faz o cálculo automático.
- **Compensação** — só marque se o cliente tiver parcelas vencidas. Se estiver em dia, deixe desmarcado.

Depois, carregue o extrato de pagamento (upload do descritivo). A ZARCALC lê e alimenta automaticamente.

## Honorários sobre o valor da causa

Quando fixados sobre o **valor da causa** (e não sobre a condenação), faça um **segundo cálculo separado** com:
- Valor da causa
- Data do ajuizamento e data do trânsito em julgado
- Percentual dos honorários

Entregue os dois PDFs ao Claude juntos — ele só monta a petição quando recebe todos os cálculos.

## O que o Claude entrega

- Petição em DOC e PDF
- Documentos extraídos do processo (procuração, identidade, decisão da JG)
- Pedidos com valores: boletos, restituição, honorários e valor da causa
- Pasta do cliente pronta para anexar e distribuir

## Conferência e impugnação

**Você é a advogada responsável** — o Claude é uma ferramenta. Antes de protocolar:

✓ Confira o cálculo e a petição
✓ Verifique cada jurisprudência sinalizada em vermelho
✓ Cheque os valores e as datas

**Quando o banco impugnar:**
- *Compensação com vincendas* — alegação padrão, descabida. É julgada improcedente.
- *Erro no cálculo* — carregue o cálculo salvo na ZARCALC e ajuste os dados.
`,
  },
  {
    slug: 'restituicao-vs-compensacao',
    title: 'Restituição vs Compensação — quando pedir cada um',
    areas: 'revisional bancária, cumprimento de sentença',
    keywords: 'restituição, compensação, parcelas vencidas, pagamento antecipado, abatimento de juros, saldo devedor',
    draftMd: `## A diferença essencial

Quando a revisional reconhece que o banco cobrou a mais, o cliente tem um crédito. A forma como esse crédito é devolvido depende da situação do contrato:

- **Restituição:** o banco devolve o dinheiro em espécie (ou por depósito judicial).
- **Compensação:** o valor é abatido das parcelas que ainda restam.

A lei só autoriza compensar o que já venceu (Art. 368 do Código Civil). Compensar parcelas futuras exige que o cliente faça uma antecipação de pagamento — com direito ao abatimento proporcional de juros, não só o valor nominal da parcela.

## Esquema visual

\`\`\`diagram
${SVG_RESTITUICAO}
\`\`\`

## Quando compensar é legal — e quando não é

**É legal:**
O cliente tem parcelas vencidas e em aberto. O valor cobrado a mais é abatido dessas parcelas. Só o que já venceu pode ser compensado.

**Não é legal:**
O contrato está em dia, sem parcelas vencidas. A sentença manda compensar mesmo assim. Nesse caso, Camila não aceita: calcula a restituição, sabendo que o banco tentará a compensação de qualquer forma. O argumento: a lei proíbe compensar o que não venceu.

## Compensação como pagamento antecipado

Quando a compensação é mantida sobre parcelas futuras, o cálculo não é simples. Não basta dividir o valor da restituição pelo valor da parcela: quem antecipa tem direito ao **abatimento proporcional de juros**.

Exemplo:
- Restituição apurada: R$ 15.000
- Parcelas futuras a serem quitadas antecipadamente
- O banco deve abater juros proporcionais de cada parcela antecipada — não a parcela cheia

Esse argumento deve ser levado ao cumprimento de sentença.

## Sentença ambígua: "saldo devedor"

Quando a sentença usa a expressão "saldo devedor" sem deixar claro se é só o vencido ou também o vincendo:

**Se ainda dá tempo:** faça embargos de declaração para esclarecer que se trata apenas das parcelas vencidas.

**Se não embargou:** faça a restituição normal. O juiz terá de decidir na impugnação. O argumento: o que não venceu não é saldo devedor.
`,
  },
  {
    slug: 'cliente-inadimplente-no-cumprimento-de-sentenca',
    title: 'Cliente Inadimplente no Cumprimento de Sentença',
    areas: 'cumprimento de sentença, busca e apreensão',
    keywords: 'inadimplente, sucumbência, cumprimento, parcelas vencidas, busca e apreensão, depósito judicial',
    draftMd: `## A situação

Quando o cliente não está pagando as parcelas, instaurar o cumprimento do principal pode fazer o banco emitir todos os boletos em aberto. Camila já viu isso acontecer em um contrato de 48 parcelas com poucas pagas — o banco emitiu boletos de todas as parcelas pendentes de uma vez.

A estratégia, nesse caso, muda.

## Esquema visual

\`\`\`diagram
${SVG_INADIMPLENTE}
\`\`\`

## A estratégia quando o cliente está inadimplente

**Instaurar só o cumprimento dos honorários de sucumbência.**

O banco não tem onde se agarrar para impugnar o crédito do cliente (porque não há cumprimento do principal). Os honorários são incontroversos, a tendência é pagar.

Os honorários contratuais são cobrados diretamente do cliente, sem abater do que ele teria a receber no principal.

**Explique ao cliente por que não instaurou o cumprimento do principal** — a transparência evita confusão depois.

> **Exceção:** se a dívida é pequena e a redução da parcela torna o novo boleto pagável, vale fazer o cumprimento normal. Até lá, o cliente deve depositar no processo para a dívida não crescer.

## Multa e honorários de 10% (Art. 523, § 1º, CPC)

A dúvida: sobre o quê aplicar?

Camila pediria sobre o **total do crédito**, porque há valor mensurável (quanto deveria ter sido compensado e não foi). É mais difícil aplicar quando não há proveito econômico mensurável.

## Depósito judicial como proteção

Quando há uma liminar que afasta a mora e proíbe a busca e apreensão, mas que não trata do depósito:

Camila tenta ao máximo que o cliente **deposite judicialmente o valor integral da parcela**. É uma alternativa prática:
- Regulariza a situação aos poucos
- Na pior hipótese, o cliente guardou o valor, que tem correção monetária

Não é uma garantia contra a busca — é uma forma de o cliente acumular o valor de forma organizada.

## Acordo com o banco

Sem o cumprimento do principal, o banco tem mais dificuldade de entrar com a busca e apreensão — mas pode acontecer. Enquanto o processo corre, o banco pode fazer uma proposta de acordo. Camila citou um caso em que a dívida era de R$ 64 mil e o banco propôs quitar por R$ 6.000.

Como conduzir a proposta:
1. Receba a proposta com valor e prazo
2. Passe ao cliente por escrito, com a data limite
3. Deixe claro que a decisão e o risco são do cliente
4. A sua parte é conseguir o valor — não é o seu papel ser "salvadora"
`,
  },
  {
    slug: 'honorarios-cobranca-e-recebimento',
    title: 'Honorários — como cobrar e receber',
    areas: 'gestão do escritório',
    keywords: 'honorários, cobrança, entrada, êxito, alvará, escritório, prestação de contas, recebimento, procuração',
    draftMd: `## O fluxo correto do dinheiro

O valor da restituição deve sempre passar pelo escritório — nunca cair direto na conta do cliente. Quando cai na conta do cliente, ele passa a considerá-lo dele. Camila conhece colegas que cobram clientes há mais de um ano por terem deixado o valor cair na conta do cliente.

## Esquema visual

\`\`\`diagram
${SVG_HONORARIOS}
\`\`\`

## Como estruturar o recebimento

1. O banco deposita no processo
2. O alvará vai para a **conta do escritório** (a procuração precisa dar poderes para isso)
3. O escritório emite nota, presta contas e repassa ao cliente

Sobre a parte tributária: é fluxo de caixa do escritório, com emissão de nota. Mais seguro do que depender de o cliente pagar o escritório.

## As duas propostas

Camila oferece duas formas de contratar. Dar uma escolha muda a pergunta do cliente de "contrato ou não?" para "de que forma você quer me contratar?", o que facilita o fechamento.

**Proposta A — com entrada:**
Entrada + 30% no êxito. Escolhida por alguns clientes todo mês.

**Proposta B — sem entrada:**
35% no êxito. Escolhida pela maioria.

Camila prefere os 35% no final porque no total ganha mais e o cliente tem menos fricção para fechar. Isso não significa que cobrar entrada é errado — é uma escolha de modelo de negócio.

## Quanto cobrar de entrada (quando cobrar)

A cobrança precisa ser adequada à realidade do cliente. R$ 2.000 podem ser menos do que um cliente paga em uma única parcela — e para outro, podem equivaler a cinco parcelas. Olhe o valor do contrato.

Para parcelas baixas: faixas como R$ 400 a R$ 800. Parcelar não é ruim.

## Recuperação de clientes que não fecharam

Para quem não fechou por causa da entrada, ofereça uma segunda proposta:
1. Faça follow-up no dia seguinte
2. Ofereça uma proposta válida só hoje: sem entrada e 35%, ou entrada bem menor (ex.: R$ 500)
3. Se resolver 30% a 35% desses casos, já é ganho

## Destaque de honorários

Com contrato de até 30%, pedir o destaque não costuma ser problema. Com 35%, Camila prefere receber e prestar contas — às vezes o juiz se envolve no valor dos honorários.
`,
  },
  {
    slug: 'jurisprudencia-por-estado',
    title: 'Jurisprudência por Estado — como pesquisar antes de ajuizar',
    areas: 'revisional bancária, estratégia',
    keywords: 'jurisprudência, estado, taxa média, minas gerais, santa catarina, alagoas, domicílio do cliente',
    draftMd: `## Por que pesquisar antes de ajuizar

O entendimento dos tribunais muda de estado para estado. Uma tese que funciona no Rio Grande do Sul pode ser negada em Minas Gerais. Uma taxa que é aceita em Santa Catarina pode ser julgada abusiva em Alagoas. Ajuizar sem fazer esse raio-X é arriscar a tese desnecessariamente.

## Esquema visual

\`\`\`diagram
${SVG_JURISPRUDENCIA}
\`\`\`

## O que pesquisar

**Revisional bancária:**
- Qual índice os tribunais aceitam (taxa média do Bacen diretamente, 1,5x a taxa média, 2x a taxa média)
- Se a capitalização diária sem previsão contratual é considerada abusiva

**Busca e apreensão:**
- Quais requisitos e testes são aplicados
- Comportamento contraditório do banco
- Notificação correta

**Bancos:**
- Quais bancas de advogados atuam no estado
- Algumas recorrem de tudo e alongam o processo por anos

## Exemplos por estado (use como ponto de partida, não como verdade definitiva)

| Estado | O que Camila encontrou |
|---|---|
| Rio Grande do Sul | Base de operação de Camila; entendimentos que ela usa nas teses da comunidade |
| Santa Catarina | Algumas câmaras aceitam juros acima de 50% da média; outras aplicam a taxa média sem acréscimo |
| Minas Gerais | Pode aceitar 1,5x a taxa média — confirme antes de usar |
| Alagoas | 3ª Câmara Cível com decisões favoráveis à redução acima de 1,5x a taxa média; outras usam 2x; capitalização diária sem previsão considerada abusiva em alguns julgados |
| Pernambuco | Entendimento de 1,5x a taxa média em alguns casos; liminares nem sempre deferidas |

> Estes dados são de consultas rápidas durante as aulas. **Faça a sua própria pesquisa** — a jurisprudência muda, e o que vale é o que está sendo decidido agora no estado onde você vai ajuizar.

## Domicílio do cliente como alternativa

Quando a jurisprudência do estado do contrato não é favorável, avalie ajuizar no **domicílio do cliente** — desde que ele tenha comprovante de residência. Camila e outras advogadas da comunidade já usaram essa estratégia.

Pesquise também a jurisprudência do domicílio antes de decidir.

## Contrato com garantia de aplicação

Quando parte do dinheiro emprestado é aplicada e fica como garantia, a taxa média a usar não é óbvia: o crédito com garantia tem taxa média menor, mas esse contrato também não é totalmente sem garantia. Camila usa como referência a taxa sem garantia, com ressalva. É um ponto de debate — sem resposta definitiva ainda.
`,
  },
  {
    slug: 'modelo-de-negocio-no-direito-bancario',
    title: 'Modelo de Negócio no Direito Bancário',
    areas: 'gestão do escritório, estratégia',
    keywords: 'modelo de negócio, volume, boutique, produto, porta de entrada, financiamento de veículo, consignado',
    draftMd: `## Boutique ou volume: a escolha fundamental

Antes de definir honorários, atendimento ou qualquer outra coisa, é preciso definir o modelo. Sem isso, a tendência é pular de área em área a cada dificuldade — direito médico, família, bancário — sem nunca criar estrutura.

Não existe certo ou errado. Existe o que funciona para a sua advocacia.

## Esquema visual

\`\`\`diagram
${SVG_MODELO}
\`\`\`

## O produto de entrada

O primeiro passo é definir qual é o seu produto principal — com qual tipo de contrato você vai começar. Camila indica:

**Financiamento de veículo**
Produto com que ela trabalha. Boa porta de entrada porque o contrato é padronizado, o cálculo é objetivo e o mercado é grande.

**Consignado de servidor público**
Desconto em folha reduz a inadimplência. Previsibilidade de pagamento. Camila prospectou muito e planeja retomar em 2027.

Com o tempo, quem tem muitos clientes de revisional começa a receber casos de busca e apreensão. Aí vale ter um anúncio separado para cada produto.

## O estado: onde você vai jogar

Focar em um estado específico — especialmente onde você mora — tem uma vantagem: você aprende a jurisprudência local a fundo. Antes de entrar com qualquer ação em um estado novo, faça o raio-X da jurisprudência (ver [[jurisprudencia-por-estado]]).

## Atendimento e operação

**Modelo volume (como Camila):**
- Tudo por WhatsApp, com playbook
- Áudios prontos para explicar prazo e honorários
- O playbook foi criado pelo Claude a partir das conversas reais do escritório
- Sem promessa de liminar; prazo médio de 8 a 10 meses para o cliente

**Modelo boutique:**
- Atendimento mais personalizado
- Videochamada pode ser necessária quando a entrada é mais alta
- Menos processos, relacionamento mais próximo

## Posicionamento e liminar

Camila não promete redução imediata — trabalha com volume e não consegue acompanhar cada liminar de perto. Já perdeu clientes que queriam redução imediata, e aceita isso.

Quando pede liminar (em casos específicos), faz o cliente assinar um **termo de ciência** de que ela não garante o resultado e que a liminar pode ser revogada.

Quem se posiciona com firmeza atrai o cliente que combina com o seu método.

## Migrar do boutique para o volume (gradual)

1. Reduza um pouco a entrada — menos resistência para fechar
2. Aumente gradualmente o percentual do final
3. Com mais processos em andamento, o fluxo de caixa sustenta o recebimento só no final
`,
  },
]

// ─── Fundamentos ─────────────────────────────────────────────────────────────

const fundamentos = [
  {
    title: 'Compensação só sobre parcelas vencidas',
    allegationType: 'Revisional bancária — cumprimento de sentença',
    body: `A compensação de créditos só pode recair sobre obrigações vencidas. O Art. 368 do Código Civil exige que ambas as dívidas sejam líquidas, certas e exigíveis para que a compensação opere. Parcelas futuras (vincendas) não são exigíveis: o credor não pode exigir antecipadamente o que ainda não venceu.

**Aplicação prática:**
Quando a sentença revisional reconhece que o banco cobrou a mais, o valor apurado só pode ser compensado com as parcelas que já venceram e não foram pagas. Se o contrato está em dia (sem parcelas vencidas), o único caminho é a restituição em dinheiro.

**O argumento do banco:**
O banco costuma pedir compensação com as parcelas vincendas, alegando que é o "saldo devedor". Esse argumento é descabido e, segundo Camila, costuma ser julgado improcedente.

**Fundamento legal:**
Art. 368 do Código Civil: "Se duas pessoas forem ao mesmo tempo credor e devedor uma da outra, as duas obrigações extinguem-se, até onde se compensarem."
Art. 42, parágrafo único, do CDC — repetição do indébito em dobro quando cabível.`,
  },
  {
    title: 'Compensação como pagamento antecipado — abatimento proporcional de juros',
    allegationType: 'Revisional bancária — cumprimento de sentença',
    body: `Quando a sentença determina que o valor pago a mais seja compensado nas parcelas futuras do contrato (ou quando o banco insiste nessa forma de quitação), o cálculo não é simples.

**O erro mais comum:**
Dividir o valor da restituição pelo valor nominal da parcela. Isso ignora o componente de juros: quem paga antecipadamente está quitando uma obrigação antes do prazo e, por isso, tem direito ao abatimento proporcional dos juros que ainda não venceram.

**A forma correta:**
Tratar cada parcela antecipada como um pagamento de capital acrescido de juros — e abater apenas o capital que corresponderia àquela parcela naquela data, sem os juros futuros que deixam de ser devidos.

**Fundamento legal:**
Art. 52, § 2º do CDC: "É assegurado ao consumidor a liquidação antecipada do débito, total ou parcialmente, mediante redução proporcional dos juros e demais acréscimos."
Art. 7º da Lei 14.905/2024 (alteração do art. 395-A do CC): mantém o princípio do abatimento proporcional nas obrigações pecuniárias.

**Estratégia processual:**
Levar esse argumento ao cumprimento de sentença se a compensação for mantida sobre parcelas vincendas. Se a sentença ainda não transitou em julgado e há ambiguidade, apresentar embargos de declaração para esclarecer o alcance da decisão.`,
  },
  {
    title: 'Multa de 10% e honorários sobre o total do crédito — Art. 523, § 1º, CPC',
    allegationType: 'Cumprimento de sentença',
    body: `No cumprimento de sentença que reconhece obrigação de pagar quantia certa, se o devedor não paga no prazo de 15 dias, incide multa de 10% e honorários advocatícios de 10% sobre o valor da execução (Art. 523, § 1º, CPC).

**A dúvida frequente:**
Quando parte do crédito deveria ter sido compensada (e não foi), sobre qual base aplicar a multa e os honorários? Sobre os honorários de sucumbência apenas, ou sobre o total do crédito?

**Posição de Camila:**
Pedir sobre o **total do crédito** — o valor que deveria ter sido compensado e não foi representa um proveito econômico mensurável. É mais difícil defender a multa quando não há valor mensurável, mas quando há (como no cumprimento de sentença revisional), o argumento tem base.

**Fundamento legal:**
Art. 523 do CPC: "No caso de condenação em quantia certa, ou já fixada em liquidação, e no caso de decisão sobre parcela incontroversa, o executado será intimado para pagar o débito, no prazo de 15 (quinze) dias, acrescido de custas, se houver. § 1º Não ocorrendo pagamento voluntário no prazo do caput, o débito será acrescido de multa de dez por cento e, também, de honorários de advogado de dez por cento."`,
  },
  {
    title: 'Dever de continuar pagando durante a revisional (CPC)',
    allegationType: 'Revisional bancária',
    body: `Na revisional bancária, o cliente deve continuar pagando as parcelas do contrato durante o processo. Orientar o cliente a parar de pagar cria um problema que ele não tinha — e transforma uma ação de juros em uma defesa de busca e apreensão.

**Por que continuar pagando:**
1. O CPC prevê que quem discute as parcelas deve continuar pagando (arts. 520, 521 e correlatos sobre tutela provisória e execução).
2. Parar de pagar coloca o cliente em mora, o que pode descaracterizar parcialmente o argumento de juros abusivos.
3. No final, o cliente recebe de volta tudo o que pagou a mais, com correção monetária e juros — ou seja, o dinheiro "extra" que pagou durante o processo vem corrigido na restituição.

**A exceção (tutela provisória):**
Quando há tutela de urgência que reduz a parcela ou afasta a mora, o cliente paga a parcela reduzida e deposita a diferença em juízo (ou conforme determinado). Mesmo assim, não para de pagar.

**Para o fechamento do contrato:**
Explique ao cliente que continuar pagando não é perda — é o que permite que a ação termine em restituição, e não em busca e apreensão.`,
  },
]

// ─── Inserção ─────────────────────────────────────────────────────────────────

console.log('\n── Temas ──────────────────────────────────────')
for (const t of temas) {
  const existing = await client.execute({
    sql: 'SELECT id FROM "Tema" WHERE slug = ?',
    args: [t.slug],
  })
  if (existing.rows.length) {
    console.log(`  já existe: ${t.title}`)
    continue
  }
  const id = uid()
  await client.execute({
    sql: `INSERT INTO "Tema" (id, slug, title, areas, keywords, draftMd, publishedMd, publishedAt, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, t.slug, t.title, t.areas, t.keywords, t.draftMd, t.draftMd, now, now, now],
  })
  console.log(`  ✓ criado: ${t.title}`)
}

console.log('\n── Fundamentos ────────────────────────────────')
for (const f of fundamentos) {
  const existing = await client.execute({
    sql: 'SELECT id FROM "Fundamento" WHERE title = ? AND authorId = ?',
    args: [f.title, adminId],
  })
  if (existing.rows.length) {
    console.log(`  já existe: ${f.title}`)
    continue
  }
  const id = uid()
  await client.execute({
    sql: `INSERT INTO "Fundamento" (id, title, allegationType, body, isOfficial, authorId, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, 1, ?, ?, ?)`,
    args: [id, f.title, f.allegationType, md2html(f.body), adminId, now, now],
  })
  console.log(`  ✓ criado: ${f.title}`)
}

console.log('\n✓ Concluído.')
client.close()
