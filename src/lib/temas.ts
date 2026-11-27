import { marked } from 'marked'

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

export function parseAreas(areas: string | null | undefined): string[] {
  if (!areas) return []
  return areas.split(',').map((a) => a.trim()).filter(Boolean)
}

export function parseKeywords(keywords: string | null | undefined): string[] {
  if (!keywords) return []
  return keywords.split(',').map((k) => k.trim()).filter(Boolean)
}

export function summarize(md: string, maxLen = 160): string {
  const text = md
    .replace(/^#{1,6}\s+.+$/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n+/g, ' ')
    .trim()
  if (text.length <= maxLen) return text
  return text.slice(0, maxLen).trimEnd() + '…'
}

type Section = {
  title: string
  md: string
  internal: boolean
}

export function parseSections(md: string): { sections: Section[] } {
  const lines = md.split('\n')
  const sections: Section[] = []
  let current: Section | null = null

  for (const line of lines) {
    const match = line.match(/^##\s+(.+)/)
    if (match) {
      if (current) sections.push(current)
      const raw = match[1]
      const internal = /\[interno\]/i.test(raw)
      const title = raw.replace(/\s*\[interno\]/i, '').trim()
      current = { title, md: '', internal }
    } else if (current) {
      current.md += line + '\n'
    }
  }
  if (current) sections.push(current)
  return { sections }
}

export function countPendingReview(draftMd: string): number {
  return (draftMd.match(/\[não revisado\]/gi) ?? []).length
}

export function renderMarkdown(md: string, temaLinks?: Map<string, string>): string {
  let src = md
  if (temaLinks) {
    src = src.replace(/\[\[([^\]]+)\]\]/g, (_, slug) => {
      const title = temaLinks.get(slug)
      return title ? `[${title}](/temas/${slug})` : `\`${slug}\``
    })
  }

  const renderer = new marked.Renderer()
  renderer.code = ({ text, lang }) => {
    if (lang === 'diagram') {
      return `<div class="not-prose my-4 overflow-x-auto rounded-xl border border-brand-100 bg-gradient-to-br from-brand-50/60 to-white p-4">${text}</div>`
    }
    const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    return `<pre><code class="language-${lang ?? ''}">${escaped}</code></pre>`
  }

  return marked.parse(src, { async: false, renderer }) as string
}
