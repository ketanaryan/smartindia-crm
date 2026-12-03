import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { api } from '../../lib/api-client';
import { Developer } from '../../types';

interface Proposal {
  title: string;
  description: string;
  priority: string;
  estimatedHours: number;
  deadline: string;
  assignedToId: string;
  reason: string;
  selected: boolean;
}

const fieldClass = 'rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900';

export const TaskPlannerModal: React.FC<{ projectId: string; onClose: () => void }> = ({ projectId, onClose }) => {
  const { projects, refresh, showToast } = useCrm();
  const project = projects.find((p) => p.id === projectId);
  const [instructions, setInstructions] = useState('');
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  const plan = () =>
    run(async () => {
      const res = await api<{ tasks: Omit<Proposal, 'selected'>[]; developers: Developer[] }>('/api/ai/tasks/plan', 'POST', {
        projectId,
        instructions
      });
      setDevelopers(res.developers);
      setProposals(res.tasks.map((t) => ({ ...t, selected: true })));
      if (!res.tasks.length) setError('No new tasks were suggested.');
    });

  const chosen = proposals.filter((p) => p.selected);

  const approve = () =>
    run(async () => {
      await api('/api/ai/tasks/apply', 'POST', { projectId, tasks: chosen });
      showToast(`${chosen.length} task(s) created and assigned`);
      await refresh();
      onClose();
    });

  const update = (index: number, changes: Partial<Proposal>) =>
    setProposals((prev) => prev.map((p, i) => (i === index ? { ...p, ...changes } : p)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div role="dialog" aria-label="AI task planner" className="flex max-h-[90vh] w-full max-w-2xl flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Sparkles className="h-4 w-4" /> AI task planner
            </h3>
            <p className="text-xs text-slate-500">{project?.title}. Nothing is assigned until you approve it.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-2">
          <input
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Optional guidance, e.g. focus on the payment module first"
            aria-label="Guidance for the planner"
            className={`${fieldClass} flex-1`}
          />
          <button onClick={plan} disabled={busy} className="rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white disabled:opacity-50">
            {busy ? 'Working…' : proposals.length ? 'Plan again' : 'Suggest tasks'}
          </button>
        </div>

        {error && <p className="text-xs text-rose-600">{error}</p>}

        <div className="space-y-2 overflow-y-auto">
          {proposals.map((p, i) => (
            <div key={i} className="space-y-2 rounded-lg border border-slate-200 p-3">
              <label className="flex items-start gap-2">
                <input type="checkbox" checked={p.selected} onChange={(e) => update(i, { selected: e.target.checked })} className="mt-0.5" />
                <span>
                  <span className="block text-xs font-bold text-slate-900">{p.title}</span>
                  <span className="block text-xs text-slate-500">{p.description}</span>
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-2 pl-6">
                <select aria-label="Assignee" value={p.assignedToId} onChange={(e) => update(i, { assignedToId: e.target.value })} className={fieldClass}>
                  <option value="">Unassigned</option>
                  {developers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.openHours}h open)
                    </option>
                  ))}
                </select>
                <input type="date" aria-label="Deadline" value={p.deadline} onChange={(e) => update(i, { deadline: e.target.value })} className={fieldClass} />
                <span className="text-[11px] text-slate-500">{p.priority} • {p.estimatedHours}h</span>
              </div>
              {p.reason && <p className="pl-6 text-[11px] text-slate-400">{p.reason}</p>}
            </div>
          ))}
        </div>

        {proposals.length > 0 && (
          <div className="flex justify-end border-t border-slate-200 pt-3">
            <button onClick={approve} disabled={busy || !chosen.length} className="rounded-lg bg-slate-900 px-5 py-2 text-xs font-bold text-white disabled:opacity-50">
              Approve and assign {chosen.length}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
