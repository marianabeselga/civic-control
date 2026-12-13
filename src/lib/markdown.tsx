import { Fragment, type ReactNode } from 'react';

// A deliberately small Markdown parser for the project's own documentation.
// Supports headings, paragraphs, lists, tables, blockquotes, code fences,
// horizontal rules and `<!-- figure:name -->` markers that the app replaces
// with live diagrams. Mermaid blocks are kept for GitHub and hidden in-app.

export type Block =
  | { t: 'h'; level: number; text: string; id: string }
  | { t: 'p'; text: string }
  | { t: 'ul' | 'ol'; items: { text: string; depth: number }[] }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'quote'; text: string }
  | { t: 'code'; lang: string; text: string }
  | { t: 'hr' }
  | { t: 'figure'; name: string };

export const slug = (s: string) => s.toLowerCase().replace(/[`*_]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function parse(md: string): Block[] {
  const lines = md.replace(/\r/g, '').split('\n');
  const out: Block[] = [];
  let i = 0;
  const isTableRow = (l: string) => /^\s*\|.*\|\s*$/.test(l);
  const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    const fig = l.match(/^<!--\s*figure:([\w-]+)\s*-->/);
    if (fig) { out.push({ t: 'figure', name: fig[1] }); i++; continue; }
    if (/^<!--/.test(l)) { while (i < lines.length && !lines[i].includes('-->')) i++; i++; continue; }
    if (/^!\[/.test(l.trim())) { i++; continue; }
    const h = l.match(/^(#{1,4})\s+(.*)$/);
    if (h) { out.push({ t: 'h', level: h[1].length, text: h[2].trim(), id: slug(h[2]) }); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push({ t: 'hr' }); i++; continue; }
    const fence = l.match(/^```(\w*)/);
    if (fence) {
      const buf: string[] = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out.push({ t: 'code', lang: fence[1], text: buf.join('\n') });
      continue;
    }
    if (isTableRow(l) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const head = cells(l); i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) rows.push(cells(lines[i++]));
      out.push({ t: 'table', head, rows });
      continue;
    }
    if (/^>\s?/.test(l)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push({ t: 'quote', text: buf.join(' ').trim() });
      continue;
    }
    const li = l.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (li) {
      const ordered = /\d/.test(li[2]);
      const items: { text: string; depth: number }[] = [];
      while (i < lines.length) {
        const m = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
        if (m) { items.push({ text: m[3], depth: Math.floor(m[1].length / 2) }); i++; continue; }
        if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) { items[items.length - 1].text += ' ' + lines[i].trim(); i++; continue; }
        break;
      }
      out.push({ t: ordered ? 'ol' : 'ul', items });
      continue;
    }
    const buf: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>|\s*([-*]|\d+\.)\s|<!--)/.test(lines[i]) && !isTableRow(lines[i])) buf.push(lines[i++].trim());
    out.push({ t: 'p', text: buf.join(' ') });
  }
  return out;
}

/** Inline formatting: `code`, **bold**, *italic*, [link](url). */
export function inline(text: string): ReactNode {
  const parts: ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0; let m: RegExpExecArray | null; let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('`')) parts.push(<code key={k++} className="font-mono text-[0.88em] text-accent-2 bg-white/[0.06] rounded px-1 py-px">{tok.slice(1, -1)}</code>);
    else if (tok.startsWith('**')) parts.push(<strong key={k++} className="font-semibold text-ink">{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith('*')) parts.push(<em key={k++}>{tok.slice(1, -1)}</em>);
    else {
      const lm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/)!;
      const external = /^https?:/.test(lm[2]);
      parts.push(external
        ? <a key={k++} href={lm[2]} target="_blank" rel="noreferrer" className="text-accent-2 underline decoration-accent/40 underline-offset-2 hover:decoration-accent-2">{lm[1]}</a>
        : <span key={k++} className="text-accent-2">{lm[1]}</span>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}
