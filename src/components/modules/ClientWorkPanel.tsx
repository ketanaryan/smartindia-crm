import React, { useState } from 'react';
import { api } from '../../lib/api-client';
import { useCrm } from '../../context/CrmContext';
import type { Project } from '../../types';

const inputClass = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400';
const EMPTY = { summary: '', details: '', budget: '', targetDate: '' };

/** What the client sees about the work: live task progress, and a form to send project details. */
export const ClientWorkPanel: React.FC<{ project: Project }> = ({ project }) => {
  const { currentRole, showToast } = useCrm();
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await api('/api/requirements', 'POST', { ...form, projectId: project.id });
      setForm(EMPTY);
      showToast('Sent. Your project manager will reply in Support Chat.');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not send');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="ent-card p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900">Work progress ({project.progress}%)</h3>
        {project.tasks.length === 0 && <p className="text-xs text-slate-500">No tasks have been started yet.</p>}
        {project.tasks.map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 text-xs">
            <span className="font-semibold text-slate-800">{t.title}</span>
            <span className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold ${t.status === 'Completed' ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
              {t.status}
            </span>
          </div>
        ))}
      </div>

      {currentRole === 'Client' && (
        <form onSubmit={submit} className="ent-card p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Send project details</h3>
          <input required maxLength={300} aria-label="What do you need?" placeholder="What do you need?" value={form.summary} onChange={set('summary')} className={inputClass} />
          <textarea required maxLength={3000} rows={4} aria-label="Details" placeholder="Pages, features, examples you like..." value={form.details} onChange={set('details')} className={inputClass} />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min="0" aria-label="Budget" placeholder="Budget in ₹ (optional)" value={form.budget} onChange={set('budget')} className={inputClass} />
            <input type="date" aria-label="Needed by" value={form.targetDate} onChange={set('targetDate')} className={inputClass} />
          </div>
          <button type="submit" disabled={sending} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
            {sending ? 'Sending…' : 'Send to project manager'}
          </button>
        </form>
      )}
    </div>
  );
};
