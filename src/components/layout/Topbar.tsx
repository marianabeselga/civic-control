import { useEffect, useMemo, useRef, useState } from 'react';
import type { RoleId, ViewId } from '../../types';
import { useNav, useStore } from '../../state/store';
import { roles, workspaces } from '../../data/meta';
import { policies } from '../../data/policies';
import { actionRecords } from '../../data/audit';
import { cx, severityMeta } from '../../lib/util';
import { Icon } from '../ui/Icon';

function useOutside(ref: React.RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('mousedown', h);
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, [ref, close]);
}

function WorkspaceSelector() {
  const { state, dispatch } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false));
  const ws = workspaces.find((w) => w.id === state.workspace)!;
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open}
        className="flex items-center gap-2.5 h-9 rounded-lg pl-2 pr-2.5 hover:bg-white/[0.05] ring-1 ring-inset ring-line">
        <span className="grid place-items-center h-6 w-6 rounded-md bg-surface-2 text-accent-2"><Icon name="building" size={14} /></span>
        <span className="text-left leading-tight hidden sm:block">
          <span className="block text-[11px] text-muted">{ws.org}</span>
          <span className="block text-[13px] font-medium">{ws.name}</span>
        </span>
        <Icon name="chevronDown" size={14} className="text-muted" />
      </button>
      {open && (
        <ul role="listbox" aria-label="Institutional workspace" className="fade-in absolute left-0 top-11 z-50 w-72 glass-strong rounded-xl p-1.5 shadow-2xl">
          <li className="px-2.5 py-1.5 text-[11.5px] text-faint">Institutional workspaces</li>
          {workspaces.map((w) => (
            <li key={w.id}>
              <button role="option" aria-selected={w.id === state.workspace} disabled={!w.configured}
                onClick={() => { dispatch({ type: 'workspace', id: w.id }); setOpen(false); }}
                className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-white/[0.06] disabled:opacity-50 disabled:hover:bg-transparent">
                <span>
                  <span className="block text-[13px] text-ink">{w.name}</span>
                  <span className="block text-[11.5px] text-muted">{w.configured ? '6 agents · 1 workflow' : 'Not configured in this demo'}</span>
                </span>
                {w.id === state.workspace && <Icon name="check" size={15} className="text-accent" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GlobalSearch() {
  const { state } = useStore();
  const { go } = useNav();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useOutside(ref, () => setOpen(false));

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inputRef.current?.focus(); setOpen(true); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    const r: { label: string; sub: string; view: ViewId; id: string; kind: string }[] = [];
    state.agents.forEach((a) => (a.name + a.id + a.team).toLowerCase().includes(s) && r.push({ label: a.name, sub: `${a.id} · ${a.team}`, view: 'orchestration', id: a.id, kind: 'Agent' }));
    state.alerts.forEach((a) => (a.id + a.title + a.type).toLowerCase().includes(s) && r.push({ label: a.title, sub: `${a.id} · ${a.type}`, view: 'security', id: a.id, kind: 'Alert' }));
    state.approvals.forEach((a) => (a.id + a.action + a.caseRef).toLowerCase().includes(s) && r.push({ label: a.action, sub: `${a.id} · ${a.caseRef}`, view: 'oversight', id: a.id, kind: 'Approval' }));
    policies.forEach((p) => (p.id + p.name).toLowerCase().includes(s) && r.push({ label: p.name, sub: `${p.id} · v${p.version}`, view: 'policies', id: p.id, kind: 'Policy' }));
    actionRecords.forEach((a) => (a.id + a.action + a.caseRef).toLowerCase().includes(s) && r.push({ label: a.action, sub: `${a.id} · ${a.caseRef}`, view: 'audit', id: a.id, kind: 'Record' }));
    return r.slice(0, 9);
  }, [q, state]);

  return (
    <div ref={ref} className="relative flex-1 max-w-md">
      <label className="relative flex items-center">
        <span className="sr-only">Search agents, alerts, approvals, policies and records</span>
        <Icon name="search" size={15} className="absolute left-3 text-faint" />
        <input ref={inputRef} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) { go(results[0].view, results[0].id); setOpen(false); setQ(''); } }}
          placeholder="Search agents, alerts, cases, policies…"
          className="h-9 w-full rounded-lg bg-white/[0.04] pl-9 pr-12 text-[13px] placeholder:text-faint ring-1 ring-inset ring-line focus:ring-accent/60 outline-none" />
        <kbd className="absolute right-2.5 text-[10.5px] text-faint font-sans rounded border border-line px-1.5 py-0.5 hidden md:block">⌘K</kbd>
      </label>
      {open && q.trim().length >= 2 && (
        <div className="fade-in absolute left-0 right-0 top-11 z-50 glass-strong rounded-xl p-1.5 shadow-2xl">
          {results.length === 0 && <p className="px-3 py-3 text-[13px] text-muted">No matches in demonstration data.</p>}
          {results.map((r) => (
            <button key={r.kind + r.id} onClick={() => { go(r.view, r.id); setOpen(false); setQ(''); }}
              className="w-full flex items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-white/[0.06]">
              <span className="w-16 shrink-0 text-[11px] text-faint">{r.kind}</span>
              <span className="min-w-0">
                <span className="block text-[13px] text-ink truncate">{r.label}</span>
                <span className="block text-[11.5px] text-muted truncate">{r.sub}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const { state, dispatch } = useStore();
  const { go } = useNav();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false));
  const unread = state.notifications.filter((n) => !n.read).length;
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-label={`Notifications, ${unread} unread`} aria-expanded={open}
        className="relative grid place-items-center h-9 w-9 rounded-lg text-muted hover:text-ink hover:bg-white/[0.06]">
        <Icon name="bell" />
        {unread > 0 && <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-crit text-[10px] font-bold text-white grid place-items-center num">{unread}</span>}
      </button>
      {open && (
        <div className="fade-in absolute right-0 top-11 z-50 w-[22rem] glass-strong rounded-xl shadow-2xl">
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <p className="text-[13.5px] font-semibold">Notification centre</p>
            <button onClick={() => dispatch({ type: 'read' })} className="text-[12px] text-accent-2 hover:underline">Mark all read</button>
          </div>
          <ul className="max-h-[60vh] overflow-y-auto px-1.5 pb-1.5" aria-live="polite">
            {state.notifications.map((n) => (
              <li key={n.id}>
                <button onClick={() => { dispatch({ type: 'read', id: n.id }); go(n.target.view, n.target.id); setOpen(false); }}
                  className="w-full flex gap-3 rounded-lg px-2.5 py-2.5 text-left hover:bg-white/[0.06]">
                  <span className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-white/10' : severityMeta[n.severity].dot)} />
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-2">
                      <span className={cx('text-[13px] truncate', n.read ? 'text-muted' : 'text-ink font-medium')}>{n.title}</span>
                      <span className="text-[11px] text-faint num shrink-0">{n.time}</span>
                    </span>
                    <span className="block text-[12px] text-muted mt-0.5">{n.body}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Profile() {
  const { state, dispatch } = useStore();
  const { go } = useNav();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false));
  const me = roles[state.role];
  const initials = me.person.split(/[ .]+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join('');
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu" className="flex items-center gap-2.5 h-9 rounded-lg pl-1 pr-2 hover:bg-white/[0.05]">
        <span className="grid place-items-center h-7 w-7 rounded-full bg-gradient-to-br from-accent-2 to-accent text-[#1a1230] text-[11px] font-bold">{initials}</span>
        <span className="text-left leading-tight hidden xl:block">
          <span className="block text-[12.5px] font-medium">{me.person}</span>
          <span className="block text-[11px] text-muted">{me.title}</span>
        </span>
        <Icon name="chevronDown" size={14} className="text-muted" />
      </button>
      {open && (
        <div role="menu" className="fade-in absolute right-0 top-11 z-50 w-80 glass-strong rounded-xl p-1.5 shadow-2xl">
          <div className="px-3 py-2.5">
            <p className="text-[13.5px] font-semibold">{me.person}</p>
            <p className="text-[12px] text-muted">{me.title}</p>
            <p className="text-[12px] text-muted mt-2 leading-snug">{me.mandate}</p>
          </div>
          <div className="border-t border-line my-1" />
          <p className="px-3 pt-1.5 pb-1 text-[11.5px] text-faint">Switch role (demonstration only)</p>
          {(Object.keys(roles) as RoleId[]).map((r) => (
            <button key={r} role="menuitemradio" aria-checked={state.role === r} onClick={() => { dispatch({ type: 'role', role: r }); setOpen(false); }}
              className="w-full flex items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-white/[0.06]">
              <span>
                <span className="block text-[13px]">{roles[r].title}</span>
                <span className="block text-[11.5px] text-muted">{roles[r].person}</span>
              </span>
              {state.role === r && <Icon name="check" size={15} className="text-accent" />}
            </button>
          ))}
          <div className="border-t border-line my-1" />
          <button role="menuitem" onClick={() => { go('settings'); setOpen(false); }} className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-muted hover:text-ink hover:bg-white/[0.06]">
            <Icon name="settings" size={15} /> Operator settings
          </button>
        </div>
      )}
    </div>
  );
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-20 glass-strong border-0 rounded-none hairline-x">
      <div className="flex items-center gap-3 h-[60px] px-4 lg:px-7">
        <button onClick={onMenu} className="lg:hidden grid place-items-center h-9 w-9 rounded-lg text-muted hover:text-ink" aria-label="Open navigation"><Icon name="menu" /></button>
        <WorkspaceSelector />
        <GlobalSearch />
        <div className="ml-auto flex items-center gap-1.5">
          <span className="hidden md:inline-flex items-center gap-1.5 h-7 rounded-full px-2.5 text-[11.5px] font-medium text-warn bg-warn/10 ring-1 ring-inset ring-warn/25">
            <span className="h-1.5 w-1.5 rounded-full bg-warn" /> Demonstration environment
          </span>
          <Notifications />
          <Profile />
        </div>
      </div>
    </header>
  );
}
