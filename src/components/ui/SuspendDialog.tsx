import { useState } from 'react';
import { useStore } from '../../state/store';
import { roles } from '../../data/meta';
import { Button, Dialog, Notice } from './primitives';

/** Shared suspend / reinstate flow. Every use records an intervention. */
export function SuspendControl({ agentId, refId, size = 'md', full }: { agentId: string; refId?: string; size?: 'sm' | 'md'; full?: boolean }) {
  const { state, dispatch } = useStore();
  const agent = state.agents.find((a) => a.id === agentId)!;
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const suspended = agent.status === 'suspended';
  const canAct = state.role === 'ops' || state.role === 'governance';
  const me = roles[state.role];

  const submit = () => {
    dispatch(suspended ? { type: 'reinstate', id: agentId, reason } : { type: 'suspend', id: agentId, reason, ref: refId });
    setOpen(false);
    setReason('');
  };

  return (
    <>
      <Button size={size} tone={suspended ? 'secondary' : 'danger'} icon={suspended ? 'play' : 'pause'} disabled={!canAct}
        title={canAct ? undefined : `${me.title} cannot suspend agents`} onClick={() => setOpen(true)} className={full ? 'w-full' : undefined}>
        {suspended ? 'Reinstate agent' : 'Suspend agent'}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={suspended ? `Reinstate ${agent.name}` : `Suspend ${agent.name}`}
        footer={<>
          <Button tone="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button tone={suspended ? 'primary' : 'danger'} onClick={submit} disabled={state.settings.requireRationale && reason.trim().length < 5}>
            {suspended ? 'Reinstate and log' : 'Suspend and log'}
          </Button>
        </>}>
        <div className="space-y-3">
          <Notice tone={suspended ? 'info' : 'warn'} icon={suspended ? 'play' : 'pause'}>
            {suspended
              ? 'The agent resumes its queue. Reinstatement is recorded in the intervention log with your role and the time.'
              : 'This is a simulation. The agent stops taking new tasks, and handoffs to downstream agents pause. Cases in progress are held, not discarded.'}
          </Notice>
          <label className="block">
            <span className="text-[12.5px] text-muted">Reason {state.settings.requireRationale && '(required)'}</span>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3}
              placeholder={suspended ? 'e.g. Configuration reviewed; delegation routes corrected.' : 'e.g. Pending review of SEC-1041.'}
              className="mt-1 w-full rounded-lg bg-white/[0.04] p-3 text-[14px] ring-1 ring-inset ring-line focus:ring-accent/60 outline-none" />
          </label>
          <p className="text-[12px] text-muted">Recorded as <span className="text-ink">{me.title} · {me.person}</span></p>
        </div>
      </Dialog>
    </>
  );
}
