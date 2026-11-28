'use client';

import React, { useState } from 'react';
import { 
  GitCommit, 
  TrendingUp, 
  ChevronRight, 
  Zap, 
  Clock, 
  AlertCircle,
  ArrowRight
} from 'lucide-react';

interface FunnelStage {
  stage: string;
  count: number;
  value: number; // in Lakhs
  conversionFromPrev: number; // percentage
  avgDaysInStage: number;
  dropOffRate: number; // percentage
  color: string;
}

const FUNNEL_STAGES: FunnelStage[] = [
  { stage: 'Captured (Inbound)', count: 582, value: 312.0, conversionFromPrev: 100, avgDaysInStage: 0.8, dropOffRate: 0, color: 'bg-zinc-950' },
  { stage: 'Contacted & Qualified', count: 396, value: 245.5, conversionFromPrev: 68.0, avgDaysInStage: 2.4, dropOffRate: 32.0, color: 'bg-zinc-800' },
  { stage: 'Proposal & Demo Sent', count: 184, value: 142.0, conversionFromPrev: 46.5, avgDaysInStage: 5.1, dropOffRate: 53.5, color: 'bg-blue-600' },
  { stage: 'Commercial Negotiation', count: 92, value: 89.0, conversionFromPrev: 50.0, avgDaysInStage: 4.8, dropOffRate: 50.0, color: 'bg-amber-600' },
  { stage: 'Closed Won (Contract)', count: 68, value: 74.5, conversionFromPrev: 73.9, avgDaysInStage: 3.2, dropOffRate: 26.1, color: 'bg-emerald-600' },
];

export const SalesFunnelChart: React.FC = () => {
  const [selectedStageIdx, setSelectedStageIdx] = useState<number | null>(null);

  const totalCycleDays = FUNNEL_STAGES.reduce((acc, s) => acc + s.avgDaysInStage, 0).toFixed(1);
  const overallWinRate = ((FUNNEL_STAGES[FUNNEL_STAGES.length - 1].count / FUNNEL_STAGES[0].count) * 100).toFixed(1);

  return (
    <div className="ent-card p-5 bg-white border border-zinc-200 shadow-xs">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-zinc-100">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <div className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-zinc-900 text-white">
              <GitCommit className="h-3.5 w-3.5" strokeWidth={2} />
            </div>
            <h3 className="text-[13px] font-semibold text-zinc-950">Full-Funnel Deal Stage Velocity</h3>
            <span className="rounded-[5px] bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[9.5px] font-bold text-blue-700">
              Avg Cycle: {totalCycleDays}d
            </span>
          </div>
          <p className="text-[11.5px] text-zinc-500">
            Stage-by-stage pipeline throughput, drop-off analysis & deal closure velocity
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] self-start sm:self-auto">
          <span className="text-zinc-500">Overall Win Rate: <strong className="text-emerald-700 num-mono font-bold">{overallWinRate}%</strong></span>
          <span className="text-zinc-300">•</span>
          <span className="text-zinc-500">Benchmark: <strong className="text-zinc-800 num-mono">8.5%</strong></span>
        </div>
      </div>

      {/* Funnel Visual Stack */}
      <div className="space-y-2.5">
        {FUNNEL_STAGES.map((s, idx) => {
          const maxCount = FUNNEL_STAGES[0].count;
          const widthPercent = (s.count / maxCount) * 100;
          const isSelected = selectedStageIdx === idx;

          return (
            <div 
              key={idx}
              onMouseEnter={() => setSelectedStageIdx(idx)}
              onMouseLeave={() => setSelectedStageIdx(null)}
              className={`p-2.5 rounded-[8px] transition-all cursor-pointer border ${
                isSelected 
                  ? 'bg-zinc-50 border-zinc-300 shadow-2xs' 
                  : 'bg-white border-zinc-100 hover:border-zinc-200'
              }`}
            >
              <div className="flex items-center justify-between text-[11.5px] mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-100 text-[10px] font-bold text-zinc-600">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-zinc-900">{s.stage}</span>
                </div>

                <div className="flex items-center gap-4 text-[11px]">
                  <span className="text-zinc-400">
                    Cycle: <strong className="text-zinc-700 num-mono">{s.avgDaysInStage}d</strong>
                  </span>
                  <span className="text-zinc-400">
                    Volume: <strong className="text-zinc-900 num-mono">{s.count}</strong>
                  </span>
                  <span className="text-zinc-900 font-bold num-mono w-16 text-right">
                    ₹{s.value.toFixed(1)}L
                  </span>
                </div>
              </div>

              {/* Tiered Width Bar */}
              <div className="h-3 w-full rounded-full bg-zinc-100 overflow-hidden flex items-center">
                <div 
                  style={{ width: `${Math.max(8, widthPercent)}%` }}
                  className={`h-full rounded-full ${s.color} transition-all duration-500`}
                />
              </div>

              {/* Drop-off / Stage Conversion Sub-row */}
              {idx > 0 && (
                <div className="flex items-center justify-between mt-1 text-[10.5px] text-zinc-400">
                  <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                    <span>↳ {s.conversionFromPrev}% stage throughput</span>
                  </span>
                  <span className="text-zinc-400">
                    Drop-off: <span className="text-rose-600 font-semibold">{s.dropOffRate}%</span>
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Insight */}
      <div className="mt-3.5 pt-2.5 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
        <span className="flex items-center gap-1 text-zinc-600">
          <Zap className="h-3.5 w-3.5 text-amber-500" />
          <span>Stage 3 to 4 optimization active (Automated WhatsApp proposal nudges)</span>
        </span>
        <span className="font-semibold text-zinc-700">68 Deals Won (₹74.5L Total)</span>
      </div>

    </div>
  );
};
