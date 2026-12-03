import React from 'react';
import { useCrm } from '../../context/CrmContext';

/** Share of leads by source. */
export const LeadAcquisitionDonut: React.FC = () => {
  const { leads } = useCrm();

  const counts = new Map<string, number>();
  for (const l of leads) counts.set(l.source, (counts.get(l.source) || 0) + 1);
  const sources = [...counts.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <div className="ent-card p-5">
      <h3 className="text-[12.5px] font-semibold text-zinc-900 mb-4">Lead Sources</h3>
      {sources.length === 0 && <p className="text-[11.5px] text-zinc-500">No leads yet.</p>}
      <div className="space-y-3">
        {sources.map(([source, count]) => {
          const share = Math.round((count / leads.length) * 100);
          return (
            <div key={source}>
              <div className="flex justify-between text-[11.5px] text-zinc-600">
                <span>{source}</span>
                <span className="num-mono font-semibold text-zinc-900">{count} ({share}%)</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                <div style={{ width: `${share}%` }} className="h-full rounded-full bg-zinc-900" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
