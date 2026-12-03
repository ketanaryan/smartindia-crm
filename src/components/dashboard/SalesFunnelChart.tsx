import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { LeadStage } from '../../types';

const STAGES: LeadStage[] = ['New Lead', 'Contacted', 'Requirement Gathering', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'];

/** Current number and value of leads in each pipeline stage. */
export const SalesFunnelChart: React.FC = () => {
  const { leads } = useCrm();
  const rows = STAGES.map((stage) => {
    const inStage = leads.filter((l) => l.stage === stage);
    return { stage, count: inStage.length, value: inStage.reduce((sum, l) => sum + l.dealValue, 0) };
  });
  const max = Math.max(1, ...rows.map((r) => r.count));

  return (
    <div className="ent-card p-5">
      <h3 className="text-[12.5px] font-semibold text-zinc-900 mb-4">Pipeline by Stage</h3>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.stage} className="grid grid-cols-[140px_1fr_auto] items-center gap-3 text-[11.5px]">
            <span className="text-zinc-600 truncate">{r.stage}</span>
            <div className="h-3 rounded bg-zinc-100 overflow-hidden">
              <div
                style={{ width: `${(r.count / max) * 100}%` }}
                className={`h-full ${r.stage === 'Won' ? 'bg-emerald-600' : r.stage === 'Lost' ? 'bg-rose-400' : 'bg-zinc-900'}`}
              />
            </div>
            <span className="num-mono text-zinc-900 text-right">{r.count} · ₹{(r.value / 100000).toFixed(2)}L</span>
          </div>
        ))}
      </div>
    </div>
  );
};
