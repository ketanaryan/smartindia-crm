import React from 'react';
import { useCrm } from '../../context/CrmContext';

const lakhs = (n: number) => `₹${(n / 100000).toFixed(2)}L`;

/** Invoiced and collected amounts for the last six months, from real invoices and payments. */
export const InteractiveRevenueChart: React.FC = () => {
  const { invoices } = useCrm();

  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return {
      key,
      label: d.toLocaleString('en-IN', { month: 'short' }),
      invoiced: invoices.filter((inv) => inv.date.startsWith(key)).reduce((sum, inv) => sum + inv.total, 0),
      collected: invoices
        .flatMap((inv) => inv.paymentHistory)
        .filter((p) => p.date.startsWith(key))
        .reduce((sum, p) => sum + p.amount, 0)
    };
  });
  const max = Math.max(1, ...months.flatMap((m) => [m.invoiced, m.collected]));

  return (
    <div className="ent-card p-5 lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="text-[12.5px] font-semibold text-zinc-900">Billing vs. Collections (6 months)</h3>
        <div className="flex gap-3 text-[11px] text-zinc-500">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-zinc-900" /> Invoiced</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-emerald-600" /> Collected</span>
        </div>
      </div>
      <div className="flex items-end gap-3 h-48">
        {months.map((m) => (
          <div key={m.key} className="flex-1 flex flex-col items-center gap-1 h-full">
            <div className="flex-1 w-full flex items-end justify-center gap-1">
              <div title={`${m.label} invoiced ${lakhs(m.invoiced)}`} style={{ height: `${(m.invoiced / max) * 100}%` }} className="w-1/3 max-w-6 rounded-t bg-zinc-900" />
              <div title={`${m.label} collected ${lakhs(m.collected)}`} style={{ height: `${(m.collected / max) * 100}%` }} className="w-1/3 max-w-6 rounded-t bg-emerald-600" />
            </div>
            <span className="text-[11px] text-zinc-500">{m.label}</span>
            <span className="num-mono text-[10px] text-zinc-400">{lakhs(m.invoiced)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
