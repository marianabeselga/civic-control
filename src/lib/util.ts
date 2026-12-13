import type { AgentStatus, Severity } from '../types';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export const nowTime = () => {
  const d = new Date();
  return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
};

export const severityMeta: Record<Severity, { label: string; text: string; bg: string; dot: string; ring: string }> = {
  critical: { label: 'Critical', text: 'text-crit', bg: 'bg-crit/12', dot: 'bg-crit', ring: 'ring-crit/35' },
  warning: { label: 'Warning', text: 'text-warn', bg: 'bg-warn/12', dot: 'bg-warn', ring: 'ring-warn/35' },
  info: { label: 'Informational', text: 'text-info', bg: 'bg-info/12', dot: 'bg-info', ring: 'ring-info/30' },
};

export const statusMeta: Record<AgentStatus, { label: string; text: string; dot: string; bg: string }> = {
  active: { label: 'Active', text: 'text-ok', dot: 'bg-ok', bg: 'bg-ok/12' },
  awaiting: { label: 'Awaiting human', text: 'text-accent-2', dot: 'bg-accent', bg: 'bg-accent/14' },
  flagged: { label: 'Under review', text: 'text-warn', dot: 'bg-warn', bg: 'bg-warn/12' },
  suspended: { label: 'Suspended', text: 'text-crit', dot: 'bg-crit', bg: 'bg-crit/12' },
  idle: { label: 'Idle', text: 'text-muted', dot: 'bg-faint', bg: 'bg-white/5' },
};

export const severityRank: Record<Severity, number> = { critical: 0, warning: 1, info: 2 };
