import { useCallback, useEffect, useState } from 'react';
import type { ViewId } from './types';
import { NavCtx, StoreProvider, hashFor, useStore, viewFromHash } from './state/store';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { Icon } from './components/ui/Icon';
import { cx } from './lib/util';
import { Overview } from './views/Overview';
import { Orchestration } from './views/Orchestration';
import { Security } from './views/Security';
import { Oversight } from './views/Oversight';
import { Audit } from './views/Audit';
import { Policies } from './views/Policies';
import { Research } from './views/Research';
import { SettingsView } from './views/Settings';

const screens: Record<ViewId, () => React.JSX.Element> = {
  overview: Overview,
  orchestration: Orchestration,
  security: Security,
  oversight: Oversight,
  audit: Audit,
  policies: Policies,
  research: Research,
  settings: SettingsView,
};

function Toasts() {
  const { state, dispatch } = useStore();
  const tone = { ok: 'text-ok', info: 'text-info', warning: 'text-warn', critical: 'text-crit' } as const;
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 w-[min(24rem,calc(100vw-2.5rem))]" aria-live="polite" role="status">
      {state.toasts.slice(-3).map((t) => (
        <div key={t.id} className="fade-in glass-strong rounded-xl px-4 py-3 flex items-start gap-3 shadow-2xl">
          <Icon name={t.tone === 'ok' ? 'check' : t.tone === 'critical' ? 'pause' : 'info'} size={16} className={cx('mt-0.5 shrink-0', tone[t.tone])} />
          <p className="text-[13px] flex-1">{t.text}</p>
          <button onClick={() => dispatch({ type: 'dismiss-toast', id: t.id })} aria-label="Dismiss" className="text-faint hover:text-ink"><Icon name="x" size={14} /></button>
        </div>
      ))}
    </div>
  );
}

function Shell() {
  const { state } = useStore();
  const [view, setView] = useState<ViewId>(() => viewFromHash(window.location.hash));
  const [focus, setFocus] = useState<string | undefined>();
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onHash = () => setView(viewFromHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((v: ViewId, f?: string) => {
    setFocus(f);
    setView(v);
    try { if (window.location.hash !== `#${hashFor(v)}`) window.location.hash = hashFor(v); } catch { /* sandboxed */ }
    document.getElementById('main')?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, []);

  const Screen = screens[view];
  return (
    <NavCtx.Provider value={{ view, focus, go }}>
      <div className={cx('min-h-screen', state.settings.reduceMotion && 'reduce-motion')}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:bg-surface-2 focus:px-3 focus:py-2 focus:rounded-lg">Skip to content</a>
        <div className="aurora" aria-hidden="true" />
        <Sidebar open={menu} onClose={() => setMenu(false)} />
        <div className="relative z-[1] lg:pl-[256px]">
          <Topbar onMenu={() => setMenu(true)} />
          <main id="main" className="px-4 lg:px-8 py-7 max-w-[1500px] mx-auto">
            <div key={view} className="fade-in"><Screen /></div>
          </main>
        </div>
        <Toasts />
      </div>
    </NavCtx.Provider>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
