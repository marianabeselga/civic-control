import { useEffect, useRef, type ReactNode } from 'react';
import type { AgentStatus, Severity } from '../../types';
import { cx, severityMeta, statusMeta } from '../../lib/util';
import { Icon, type IconName } from './Icon';

export function Card({ children, className, as: Tag = 'section', ...rest }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'article' } & Record<string, unknown>) {
  return <Tag className={cx('glass', className)} {...rest}>{children}</Tag>;
}

export function CardHeader({ title, subtitle, action, icon }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; icon?: IconName }) {
  return (
    <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
      <div className="flex items-start gap-2.5">
        {icon && <span className="mt-0.5 text-accent"><Icon name={icon} size={16} /></span>}
        <div>
          <h2 className="text-[14px] font-semibold text-ink tracking-[-0.005em]">{title}</h2>
          {subtitle && <p className="text-[12.5px] text-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </header>
  );
}

export function SeverityBadge({ severity, compact }: { severity: Severity; compact?: boolean }) {
  const m = severityMeta[severity];
  const icon: IconName = severity === 'critical' ? 'octagon' : severity === 'warning' ? 'alert' : 'info';
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium ring-1 ring-inset whitespace-nowrap', m.bg, m.text, m.ring)}>
      <Icon name={icon} size={12} strokeWidth={2} />
      {!compact && m.label}
    </span>
  );
}

export function StatusPill({ status, pulse }: { status: AgentStatus; pulse?: boolean }) {
  const m = statusMeta[status];
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap', m.bg, m.text)}>
      <span className={cx('h-1.5 w-1.5 rounded-full', m.dot, pulse && status === 'active' && 'pulse-dot')} />
      {m.label}
    </span>
  );
}

export function Tag({ children, tone = 'default', className }: { children: ReactNode; tone?: 'default' | 'accent' | 'ok' | 'warn' | 'crit' | 'info'; className?: string }) {
  const tones = {
    default: 'bg-white/[0.05] text-muted ring-line',
    accent: 'bg-accent/12 text-accent-2 ring-accent/25',
    ok: 'bg-ok/10 text-ok ring-ok/25',
    warn: 'bg-warn/10 text-warn ring-warn/25',
    crit: 'bg-crit/10 text-crit ring-crit/25',
    info: 'bg-info/10 text-info ring-info/25',
  } as const;
  return <span className={cx('inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-medium ring-1 ring-inset whitespace-nowrap shrink-0', tones[tone], className)}>{children}</span>;
}

export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx('font-mono text-[12px] text-accent-2/90', className)}>{children}</span>;
}

type BtnTone = 'primary' | 'secondary' | 'ghost' | 'danger' | 'warn';
export function Button({ children, tone = 'secondary', icon, className, size = 'md', ...rest }:
  { children?: ReactNode; tone?: BtnTone; icon?: IconName; size?: 'sm' | 'md' } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const tones: Record<BtnTone, string> = {
    primary: 'sheen bg-[linear-gradient(135deg,#d6cbff_0%,#a78bfa_45%,#7c5ce0_100%)] text-[#140f24] hover:brightness-110 font-semibold shadow-[0_8px_24px_-8px_rgb(124_92_224/0.85),inset_0_1px_0_rgb(255_255_255/0.45)]',
    secondary: 'bg-white/[0.06] text-ink hover:bg-white/[0.1] ring-1 ring-inset ring-line-strong',
    ghost: 'text-muted hover:text-ink hover:bg-white/[0.06]',
    danger: 'bg-crit/14 text-crit hover:bg-crit/22 ring-1 ring-inset ring-crit/30',
    warn: 'bg-warn/12 text-warn hover:bg-warn/20 ring-1 ring-inset ring-warn/30',
  };
  const sizes = { sm: 'h-8 px-2.5 text-[12.5px] gap-1.5', md: 'h-9 px-3.5 text-[13px] gap-2' };
  return (
    <button type="button" className={cx('inline-flex items-center justify-center rounded-lg font-medium transition-colors disabled:opacity-40 disabled:hover:bg-inherit whitespace-nowrap', tones[tone], sizes[size], className)} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 14 : 15} />}
      {children}
    </button>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number }[]; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap rounded-lg bg-white/[0.04] p-0.5 ring-1 ring-inset ring-line">
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={cx('h-7 rounded-md px-2.5 text-[12.5px] font-medium transition-colors', value === o.value ? 'bg-[linear-gradient(180deg,#3a2870,#2a1d52)] text-ink shadow-[0_2px_10px_-2px_rgb(124_92_224/0.6),inset_0_1px_0_rgb(255_255_255/0.08)]' : 'text-muted hover:text-ink')}>
          {o.label}{o.count !== undefined && <span className="ml-1.5 text-faint num">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  return (
    <label className="relative flex items-center">
      <span className="sr-only">{label}</span>
      <Icon name="search" size={15} className="absolute left-2.5 text-faint" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="h-8 w-full rounded-lg bg-white/[0.04] pl-8 pr-3 text-[13px] text-ink placeholder:text-faint ring-1 ring-inset ring-line focus:ring-accent/60 outline-none" />
    </label>
  );
}

export function PageHeader({ title, description, children, eyebrow }: { title: string; description: ReactNode; children?: ReactNode; eyebrow?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div className="max-w-3xl">
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="text-[28px] leading-[1.12] font-semibold tracking-[-0.025em] text-grad">{title}</h1>
        <p className="mt-1.5 text-[14px] text-muted">{description}</p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Notice({ tone = 'info', icon = 'info', title, children, className }: { tone?: 'info' | 'warn' | 'accent' | 'crit'; icon?: IconName; title?: ReactNode; children: ReactNode; className?: string }) {
  const tones = {
    info: 'bg-info/[0.07] ring-info/20 text-info',
    warn: 'bg-warn/[0.07] ring-warn/25 text-warn',
    accent: 'bg-accent/[0.08] ring-accent/25 text-accent-2',
    crit: 'bg-crit/[0.07] ring-crit/25 text-crit',
  };
  return (
    <div className={cx('flex gap-3 rounded-xl px-4 py-3 ring-1 ring-inset', tones[tone], className)}>
      <Icon name={icon} size={16} className="mt-0.5 shrink-0" />
      <div className="text-[13px] leading-relaxed text-ink/90">
        {title && <p className="font-semibold text-ink mb-0.5">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export function KV({ k, children, className }: { k: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx('grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)] gap-3 py-2 border-b border-line last:border-0', className)}>
      <dt className="text-[12.5px] text-muted">{k}</dt>
      <dd className="text-[13px] text-ink">{children}</dd>
    </div>
  );
}

export function Empty({ icon = 'check', title, body }: { icon?: IconName; title: string; body?: string }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <span className="grid place-items-center h-10 w-10 rounded-full bg-white/[0.05] text-accent mb-3"><Icon name={icon} /></span>
      <p className="text-[14px] font-medium text-ink">{title}</p>
      {body && <p className="text-[13px] text-muted mt-1 max-w-sm">{body}</p>}
    </div>
  );
}

export function DemoLabel({ className }: { className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 text-[11.5px] text-faint', className)}>
      <span className="h-1 w-1 rounded-full bg-faint" /> Synthetic demonstration data
    </span>
  );
}

/** Accessible modal dialog used to capture a rationale before recording a decision. */
export function Dialog({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>('textarea, input, select, button');
    first?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); prev?.focus(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-[#07050d]/70 backdrop-blur-sm" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className="fade-in relative w-full max-w-lg glass-strong rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-5 pt-4">
          <h3 className="text-[15px] font-semibold">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="text-muted hover:text-ink p-1 rounded-md"><Icon name="x" /></button>
        </div>
        <div className="px-5 py-4">{children}</div>
        <div className="flex justify-end gap-2 px-5 pb-4">{footer}</div>
      </div>
    </div>
  );
}

export function Meter({ value, tone = 'accent', label }: { value: number; tone?: 'accent' | 'ok' | 'warn' | 'crit'; label: string }) {
  const c = { accent: 'bg-gradient-to-r from-[#7c5ce0] via-accent to-accent-2 shadow-[0_0_10px_rgb(167_139_250/0.6)]', ok: 'bg-gradient-to-r from-[#3f9d74] to-ok', warn: 'bg-gradient-to-r from-[#c98a2a] to-warn', crit: 'bg-gradient-to-r from-[#b75760] to-crit' }[tone];
  return (
    <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden" role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cx('h-full rounded-full transition-[width] duration-500', c)} style={{ width: `${value}%` }} />
    </div>
  );
}
