import { useMemo, useState } from 'react';
import { parse, inline, type Block } from '../lib/markdown';
import { cx } from '../lib/util';
import { Button, Card } from '../components/ui/primitives';
import { Icon } from '../components/ui/Icon';
import { figures } from '../components/diagrams/Figures';

import productOverview from '../../documentation/product_overview.md?raw';
import limitations from '../../documentation/limitations.md?raw';
import futureDevelopment from '../../documentation/future_development.md?raw';
import researchProblem from '../../research/research_problem.md?raw';
import accountabilityModel from '../../research/accountability_model.md?raw';
import uxRationale from '../../research/ux_design_rationale.md?raw';

// The in-app documentation renders the repository's Markdown files directly,
// so the app and the GitHub documentation never drift apart.
interface Chapter { n: string; id: string; title: string; file: string; md: string; sections?: string[] }

const chapters: Chapter[] = [
  { n: '10.1', id: 'overview', title: 'Project overview', file: 'documentation/product_overview.md', md: productOverview, sections: ['Project overview', 'Product vision', 'How the four functions relate'] },
  { n: '10.2', id: 'problem', title: 'Research problem', file: 'research/research_problem.md', md: researchProblem },
  { n: '10.3', id: 'ux', title: 'UX and product design rationale', file: 'research/ux_design_rationale.md', md: uxRationale },
  { n: '10.4', id: 'model', title: 'Proposed accountability model', file: 'research/accountability_model.md', md: accountabilityModel },
  { n: '10.5', id: 'modules', title: 'Core product modules', file: 'documentation/product_overview.md', md: productOverview, sections: ['Core product modules'] },
  { n: '10.6', id: 'limits', title: 'Scope and limitations', file: 'documentation/limitations.md', md: limitations },
  { n: '10.7', id: 'contribution', title: 'Expected contribution', file: 'documentation/product_overview.md', md: productOverview, sections: ['Expected contribution'] },
  { n: '10.8', id: 'future', title: 'Future development', file: 'documentation/future_development.md', md: futureDevelopment },
];

function blocksFor(c: Chapter): Block[] {
  const all = parse(c.md).filter((b) => !(b.t === 'h' && b.level === 1));
  if (!c.sections) {
    // Drop the file's front matter line (the italic status line under the title).
    return all;
  }
  const out: Block[] = [];
  let take = false;
  for (const b of all) {
    if (b.t === 'h' && b.level === 2) take = c.sections.includes(b.text);
    if (take) out.push(b);
  }
  return c.sections.length === 1 ? out.slice(1) : out;
}

const quoteKinds: [RegExp, string, string][] = [
  [/^\*\*Research-informed problem/i, 'border-info/50 bg-info/[0.06]', 'text-info'],
  [/^\*\*Proposed design decision/i, 'border-accent/60 bg-accent/[0.07]', 'text-accent-2'],
  [/^\*\*Prototype demonstration/i, 'border-ok/50 bg-ok/[0.06]', 'text-ok'],
  [/^\*\*Important/i, 'border-crit/50 bg-crit/[0.06]', 'text-crit'],
];

function Render({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h':
            return b.level === 2
              ? <h2 key={i} id={b.id} className="scroll-mt-24 text-[21px] font-semibold tracking-[-0.015em] mt-10 mb-3 text-ink">{inline(b.text)}</h2>
              : <h3 key={i} id={b.id} className="scroll-mt-24 text-[16px] font-semibold mt-7 mb-2 text-ink">{inline(b.text)}</h3>;
          case 'p':
            return <p key={i} className="text-[15px] leading-[1.7] text-ink/85 my-3">{inline(b.text)}</p>;
          case 'ul':
          case 'ol': {
            const Tag = b.t;
            return (
              <Tag key={i} className={cx('my-3 space-y-1.5 text-[15px] leading-[1.6] text-ink/85', b.t === 'ol' ? 'list-decimal pl-6 marker:text-muted' : '')}>
                {b.items.map((it, j) => (
                  <li key={j} className={cx(b.t === 'ul' && 'flex gap-2.5', it.depth > 0 && 'ml-6')}>
                    {b.t === 'ul' && <span className={cx('mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full', it.depth ? 'bg-faint' : 'bg-accent')} />}
                    <span>{inline(it.text)}</span>
                  </li>
                ))}
              </Tag>
            );
          }
          case 'table':
            return (
              <div key={i} className="my-5 overflow-x-auto rounded-xl ring-1 ring-inset ring-line">
                <table className="w-full text-[13.5px]">
                  <thead className="bg-white/[0.03]"><tr>{b.head.map((h, j) => <th key={j} className="text-left font-semibold px-4 py-2.5 text-ink border-b border-line">{inline(h)}</th>)}</tr></thead>
                  <tbody>{b.rows.map((r, j) => <tr key={j} className="border-b border-line last:border-0 align-top">{r.map((c, k) => <td key={k} className={cx('px-4 py-2.5', k === 0 ? 'text-ink font-medium' : 'text-ink/80')}>{inline(c)}</td>)}</tr>)}</tbody>
                </table>
              </div>
            );
          case 'quote': {
            const kind = quoteKinds.find(([re]) => re.test(b.text));
            return (
              <blockquote key={i} className={cx('my-5 rounded-r-xl border-l-2 px-4 py-3 text-[14.5px] leading-relaxed', kind ? kind[1] : 'border-accent/50 bg-white/[0.03] text-ink/90')}>
                {inline(b.text)}
              </blockquote>
            );
          }
          case 'code':
            if (b.lang === 'mermaid') return null; // shown as a live figure in-app
            return <pre key={i} className="my-4 rounded-xl bg-[#0c0a16] ring-1 ring-inset ring-line p-4 overflow-x-auto font-mono text-[12.5px] text-accent-2/90"><code>{b.text}</code></pre>;
          case 'hr':
            return <hr key={i} className="my-8 border-line" />;
          case 'figure': {
            const F = figures[b.name];
            return F ? <F key={i} /> : null;
          }
        }
      })}
    </>
  );
}

export function Research() {
  const [cid, setCid] = useState('overview');
  const [copied, setCopied] = useState<string | null>(null);
  const idx = chapters.findIndex((c) => c.id === cid);
  const c = chapters[idx];
  const blocks = useMemo(() => blocksFor(c), [c]);
  const toc = blocks.filter((b): b is Extract<Block, { t: 'h' }> => b.t === 'h' && b.level <= 3);

  const open = (id: string) => { setCid(id); window.scrollTo({ top: 0 }); };
  const copy = async (what: 'file' | 'all') => {
    const seen = new Set<string>();
    const text = what === 'file' ? c.md : chapters.filter((x) => !seen.has(x.file) && seen.add(x.file)).map((x) => `<!-- ${x.file} -->\n\n${x.md}`).join('\n\n---\n\n');
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(null), 2000); } catch { /* clipboard blocked */ }
  };

  return (
    <div>
      {/* Section masthead */}
      <section className="glass relative overflow-hidden p-7 lg:p-9 mb-6">
        <div className="mesh" aria-hidden="true" />
        <p className="relative eyebrow">Research & Design</p>
        <h1 className="relative mt-2 text-[32px] lg:text-[46px] leading-[1.04] font-semibold tracking-[-0.035em] max-w-3xl text-grad">
          Autonomous AI must remain observable, governable and accountable.
        </h1>
        <p className="relative mt-3 text-[15px] text-muted max-w-2xl">
          The research rationale, design decisions and proposed accountability framework behind CIVIC CONTROL.
        </p>
        <div className="relative mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2 max-w-3xl">
          {[
            ['Research-informed problem', 'Governance challenges discussed in policy and research', 'text-info border-info/50'],
            ['Proposed design decision', 'Choices made in this project, open to testing', 'text-accent-2 border-accent/60'],
            ['Prototype demonstration', 'What the interface shows with synthetic data', 'text-ok border-ok/50'],
          ].map(([t, d, cl]) => (
            <div key={t} className={cx('border-l-2 pl-3 py-1', cl.split(' ')[1])}>
              <p className={cx('text-[12.5px] font-semibold', cl.split(' ')[0])}>{t}</p>
              <p className="text-[12px] text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_220px] gap-8 items-start">
        <nav aria-label="Documentation chapters" className="lg:sticky lg:top-[84px]">
          <p className="text-[11.5px] text-faint mb-2 px-3">Contents</p>
          <ol className="space-y-0.5">
            {chapters.map((x) => (
              <li key={x.id}>
                <button onClick={() => open(x.id)} aria-current={x.id === cid ? 'page' : undefined}
                  className={cx('w-full flex gap-3 rounded-lg px-3 py-2 text-left text-[13px] transition-colors', x.id === cid ? 'bg-surface-2/70 text-ink' : 'text-muted hover:text-ink hover:bg-white/[0.04]')}>
                  <span className="font-mono text-[11.5px] text-faint pt-px w-7">{x.n}</span>{x.title}
                </button>
              </li>
            ))}
          </ol>
          <Card className="mt-5 p-4">
            <p className="text-[12.5px] font-medium">Export</p>
            <p className="text-[12px] text-muted mt-1">These chapters are the repository’s Markdown files, rendered.</p>
            <div className="flex flex-col gap-2 mt-3">
              <Button size="sm" icon={copied === 'file' ? 'check' : 'copy'} onClick={() => copy('file')}>{copied === 'file' ? 'Copied' : 'Copy this file'}</Button>
              <Button size="sm" icon={copied === 'all' ? 'check' : 'copy'} onClick={() => copy('all')}>{copied === 'all' ? 'Copied' : 'Copy all documentation'}</Button>
            </div>
          </Card>
        </nav>

        <article className="min-w-0 max-w-[760px]">
          <header className="pb-5 border-b border-line">
            <p className="font-mono text-[12px] text-accent-2">{c.n}</p>
            <h2 className="text-[32px] font-semibold tracking-[-0.03em] leading-tight mt-1 text-grad">{c.title}</h2>
            <p className="text-[12px] text-faint mt-2 flex items-center gap-1.5"><Icon name="file" size={13} />{c.file}</p>
          </header>
          <Render blocks={blocks} />
          <footer className="mt-12 pt-6 border-t border-line flex justify-between gap-4">
            {idx > 0 ? (
              <button onClick={() => open(chapters[idx - 1].id)} className="text-left group">
                <span className="text-[12px] text-faint flex items-center gap-1"><Icon name="chevronLeft" size={13} />Previous</span>
                <span className="text-[14px] group-hover:text-accent-2">{chapters[idx - 1].n} {chapters[idx - 1].title}</span>
              </button>
            ) : <span />}
            {idx < chapters.length - 1 && (
              <button onClick={() => open(chapters[idx + 1].id)} className="text-right group">
                <span className="text-[12px] text-faint flex items-center gap-1 justify-end">Next<Icon name="chevronRight" size={13} /></span>
                <span className="text-[14px] group-hover:text-accent-2">{chapters[idx + 1].n} {chapters[idx + 1].title}</span>
              </button>
            )}
          </footer>
        </article>

        <aside className="hidden xl:block sticky top-[84px]" aria-label="On this page">
          {toc.length > 0 && (
            <>
              <p className="text-[11.5px] text-faint mb-2">On this page</p>
              <ul className="space-y-1 border-l border-line">
                {toc.map((h) => (
                  <li key={h.id}>
                    <button onClick={() => document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                      className={cx('text-left text-[12.5px] text-muted hover:text-ink -ml-px border-l border-transparent hover:border-accent py-0.5', h.level === 2 ? 'pl-3' : 'pl-6')}>
                      {h.text.replace(/[`*]/g, '')}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
