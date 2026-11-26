import { marked } from 'marked'

/**
 * Utilitários da seção "Temas de estudo".
 * Lê arquivos .md da Base de Conhecimento (front-matter + seções "## ...")
 * e prepara o conteúdo para exibição. Sem dependências de servidor, para
 * poder ser usado também pelo script de importação.
 */

export type TemaMeta = Record<string, string>

export function splitFrontMatter(raw: string): { meta: TemaMeta; body: string } {
  const text = raw.replace(/^﻿/, '').replace(/\r\n/g, '\n')
  if (!text.startsWith('---\n')) return { meta: {}, body: text }
  const end = text.indexOf('\n---', 4)
  if (end === -1) return { meta: {}, body: text }
  const header = text.slice(4, end)
  const body = text.slice(end + 4).replace(/^\n+/, '')
  const meta: TemaMeta = {}
  for (const line of header.split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim()
  }
  return { meta, body }
}

export type TemaSection = {
  title: string
  md: string
  /** Seção só para a Camila (não aparece para os alunos). */
  internal: boolean
}

const INTERNAL_TITLES = [/^a confirmar/i, /^registro de contribui/i]
const PLACEHOLDER = /^\s*_?\s*(a preencher|não se aplica)/i

export function parseSections(body: string): { title: string | null; sections: TemaSection[] } {
  const lines = body.replace(/\r\n/g, '\n').split('\n')
  let title: string | null = null
  const raw: { title: string; lines: string[] }[] = []
  let current: { title: string; lines: string[] } | null = null

  for (const line of lines) {
    const h2 = /^##\s+(.+?)\s*$/.exec(line)
    const h1 = /^#\s+(.+?)\s*$/.exec(line)
    if (h2) {
      if (current) raw.push(current)
      current = { title: h2[1], lines: [] }
      continue
    }
    if (h1 && !current && title === null) {
      title = h1[1]
      continue
    }
    if (current) current.lines.push(line)
  }
  if (current) raw.push(current)

  const sections: TemaSection[] = raw
    .map((s) => {
      const md = s.lines.join('\n').trim()
      const internal =
        INTERNAL_TITLES.some((re) => re.test(s.title)) ||
        (/^base legal/i.test(s.title) && PLACEHOLDER.test(md))
      return { title: s.title, md, internal }
    })
    .filter((s) => s.md.length > 0)

  return { title, sections }
}

/** Troca `slug-de-outro-tema` (entre crases) por link para a página do tema. */
export function linkTemas(md: string, titles: Map<string, string>): string {
  return md.replace(/`([a-z0-9]+(?:-[a-z0-9]+)+)`/g, (m, slug: string) =>
    titles.has(slug) ? `[${titles.get(slug)}](/temas/${slug})` : m
  )
}

export function renderMarkdown(md: string, titles: Map<string, string>): string {
  return marked.parse(linkTemas(md, titles), { async: false, gfm: true }) as string
}

export function parseKeywords(value?: string | null): string[] {
  if (!value) return []
  return value
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k.length >= 3)
    .slice(0, 12)
}

export function parseAreas(value?: string | null): string[] {
  if (!value) return []
  return value
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean)
}

/** Minúsculas e sem acento, para busca tolerante (compensação = compensacao). */
export function normalize(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function stripMarkdown(text: string): string {
  return text
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Primeiro ponto da seção principal, para o resumo do cartão. */
export function summarize(md: string, max = 180): string {
  const { sections } = parseSections(md)
  const main = sections.find((s) => !s.internal)
  if (!main) return ''
  const first = main.md.split('\n').find((l) => /^[-*]\s+/.test(l) || (l.trim() && !l.startsWith('|') && !l.startsWith('#')))
  if (!first) return ''
  const clean = stripMarkdown(first.replace(/^[-*]\s+/, ''))
  return clean.length > max ? clean.slice(0, max - 1).trimEnd() + '…' : clean
}

export function countPendingReview(md: string): number {
  return (md.match(/revisado:\s*não/gi) ?? []).length
}
