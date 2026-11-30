'use client';

import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Layers, 
  ArrowUpRight, 
  ShieldCheck, 
  Calendar, 
  Info,
  DollarSign,
  Sparkles
} from 'lucide-react';

interface MonthlyData {
  month: string;
  quarter: string;
  invoiced: number; // in Lakhs
  collected: number; // in Lakhs
  target: number; // in Lakhs
  prevYear: number; // in Lakhs
  growthMoM: string;
  topClient: string;
  dealsClosed: number;
}

const MONTHLY_REVENUE_DATA: MonthlyData[] = [
  { month: 'Jun', quarter: 'Q1', invoiced: 22.0, collected: 20.0, target: 21.0, prevYear: 16.5, growthMoM: '+4.2%', topClient: 'Singhania Logistics (₹9.5L)', dealsClosed: 4 },
  { month: 'Jul', quarter: 'Q2', invoiced: 28.5, collected: 25.0, target: 26.0, prevYear: 20.0, growthMoM: '+29.5%', topClient: 'Apex Finserve (₹14.0L)', dealsClosed: 6 },
  { month: 'Aug', quarter: 'Q2', invoiced: 34.0, collected: 30.5, target: 30.0, prevYear: 23.5, growthMoM: '+19.3%', topClient: 'Flavors of India (₹11.2L)', dealsClosed: 5 },
  { month: 'Sep', quarter: 'Q2', invoiced: 31.0, collected: 29.2, target: 32.0, prevYear: 24.0, growthMoM: '-8.8%', topClient: 'Varma Herbal (₹8.5L)', dealsClosed: 4 },
  { month: 'Oct', quarter: 'Q3', invoiced: 40.0, collected: 35.8, target: 36.0, prevYear: 29.0, growthMoM: '+29.0%', topClient: 'Singhania Logistics (₹18.0L)', dealsClosed: 8 },
  { month: 'Nov', quarter: 'Q3', invoiced: 44.5, collected: 34.2, target: 40.0, prevYear: 32.0, growthMoM: '+11.2%', topClient: 'Apex Finserve (₹19.5L)', dealsClosed: 7 },
];

export const InteractiveRevenueChart: React.FC = () => {
  const [viewMode, setViewMode] = useState<'bars' | 'area' | 'cumulative'>('bars');
  const [activeHoverIdx, setActiveHoverIdx] = useState<number | null>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'6M' | 'FY27'>('6M');

  const maxScale = 50; // ₹50 Lakhs scale
  const chartHeight = 200;
  const chartWidth = 560;

  // Totals
  const totalInvoiced = MONTHLY_REVENUE_DATA.reduce((acc, m) => acc + m.invoiced, 0);
  const totalCollected = MONTHLY_REVENUE_DATA.reduce((acc, m) => acc + m.collected, 0);
  const totalTarget = MONTHLY_REVENUE_DATA.reduce((acc, m) => acc + m.target, 0);
  const realizationRate = ((totalCollected / totalInvoiced) * 100).toFixed(1);
  const outstandingGap = (totalInvoiced - totalCollected).toFixed(1);

  // Active hover item fallback
  const activeItem = activeHoverIdx !== null ? MONTHLY_REVENUE_DATA[activeHoverIdx] : MONTHLY_REVENUE_DATA[MONTHLY_REVENUE_DATA.length - 1];

  // SVG Area path generator for smooth curve
  const generateSmoothPath = (values: number[], height: number, width: number, max: number) => {
    const points = values.map((val, idx) => {
      const x = (idx / (values.length - 1)) * (width - 60) + 40;
      const y = height - (val / max) * (height - 30) - 15;
      return { x, y };
    });

    if (points.length === 0) return '';

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cpX = (p0.x + p1.x) / 2;
      d += ` C ${cpX} ${p0.y}, ${cpX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  // Cumulative data series
  let runInv = 0;
  let runCol = 0;
  const cumulativeInvoiced = MONTHLY_REVENUE_DATA.map(m => { runInv += m.invoiced; return runInv; });
  const cumulativeCollected = MONTHLY_REVENUE_DATA.map(m => { runCol += m.collected; return runCol; });
  const maxCumulative = 220;

  const invoicedLinePath = viewMode === 'cumulative' 
    ? generateSmoothPath(cumulativeInvoiced, chartHeight, chartWidth, maxCumulative)
    : generateSmoothPath(MONTHLY_REVENUE_DATA.map(m => m.invoiced), chartHeight, chartWidth, maxScale);

  const collectedLinePath = viewMode === 'cumulative'
    ? generateSmoothPath(cumulativeCollected, chartHeight, chartWidth, maxCumulative)
    : generateSmoothPath(MONTHLY_REVENUE_DATA.map(m => m.collected), chartHeight, chartWidth, maxScale);

  const invoicedAreaPath = invoicedLinePath 
    ? `${invoicedLinePath} L ${chartWidth - 20} ${chartHeight - 15} L 40 ${chartHeight - 15} Z`
    : '';

  const collectedAreaPath = collectedLinePath
    ? `${collectedLinePath} L ${chartWidth - 20} ${chartHeight - 15} L 40 ${chartHeight - 15} Z`
    : '';

  return (
    <div className="ent-card p-5 lg:col-span-2 relative overflow-hidden">
      
      {/* Chart Top Header & Executive Controls */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0F172A] text-white">
              <BarChart3 className="h-3.5 w-3.5" strokeWidth={2} />
            </div>
            <h3 className="text-[13.5px] font-semibold text-[#0F172A] tracking-[-0.01em]">
              Revenue Billing vs Cashflow Velocity
            </h3>
            <span className="rounded-[5px] bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-700 tabular-nums">
              +18.4% YoY
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-[#64748B]">
            <span>Monthly tax invoices vs verified receipts (₹ Lakhs)</span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <div className="flex items-center gap-3.5 text-[11px]">
              <span className="flex items-center gap-1.5 font-medium text-[#0F172A]">
                <span className="h-2 w-2 rounded-[2px] bg-[#0F172A] shrink-0" />
                Invoiced
              </span>
              <span className="flex items-center gap-1.5 font-medium text-[#0F172A]">
                <span className="h-2 w-2 rounded-[2px] bg-emerald-600 shrink-0" />
                Collected
              </span>
              <span className="flex items-center gap-1.5 font-medium text-[#64748B]">
                <span className="h-0.5 w-3 border-t-2 border-dashed border-slate-400 shrink-0" />
                Target
              </span>
            </div>
          </div>
        </div>

        {/* View Switcher Controls */}
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-[#E2E8F0] shrink-0 self-start">
          <button
            onClick={() => setViewMode('bars')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-[5px] transition-all ${
              viewMode === 'bars' 
                ? 'bg-white text-zinc-950 shadow-2xs' 
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Grouped Bar
          </button>
          <button
            onClick={() => setViewMode('area')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-[5px] transition-all ${
              viewMode === 'area' 
                ? 'bg-white text-zinc-950 shadow-2xs' 
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Trend Area
          </button>
          <button
            onClick={() => setViewMode('cumulative')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-[5px] transition-all ${
              viewMode === 'cumulative' 
                ? 'bg-white text-zinc-950 shadow-2xs' 
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Cumulative
          </button>
        </div>
      </div>

      {/* KPI Highlight Strip inside the card */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 p-2.5 bg-zinc-50/70 border border-zinc-100 rounded-[8px]">
        <div>
          <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400">Total Invoiced (H2)</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="num-mono text-[16px] font-bold text-zinc-950">₹{totalInvoiced.toFixed(1)}L</span>
            <span className="text-[10px] text-emerald-600 font-semibold">+18.4%</span>
          </div>
        </div>
        <div>
          <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400">Verified Deposits</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="num-mono text-[16px] font-bold text-emerald-700">₹{totalCollected.toFixed(1)}L</span>
            <span className="text-[10px] text-zinc-400">({realizationRate}%)</span>
          </div>
        </div>
        <div>
          <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400">Pending Realization</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="num-mono text-[16px] font-bold text-amber-700">₹{outstandingGap}L</span>
            <span className="text-[10px] text-zinc-400">DSO: 22d</span>
          </div>
        </div>
        <div>
          <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400">Target Efficiency</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="num-mono text-[16px] font-bold text-zinc-900">
              {((totalCollected / totalTarget) * 100).toFixed(1)}%
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold">On Track</span>
          </div>
        </div>
      </div>

      {/* Active Hover Inspector */}
      <div className="flex items-center justify-end text-[11px] mb-2">
        <div className="hidden sm:flex items-center gap-1.5 text-[#64748B] text-[11px] tabular-nums">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Active: <strong className="text-[#0F172A]">{activeItem.month} (₹{activeItem.invoiced}L inv / ₹{activeItem.collected}L rec)</strong></span>
        </div>
      </div>

      {/* ── Main Chart Canvas Area ── */}
      <div className="relative h-64 w-full pt-8 pb-4">
        
        {/* Y-Axis Reference Grid Lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-7 text-[9.5px] font-mono text-zinc-400">
          {[50, 40, 30, 20, 10, 0].map((step, i) => (
            <div key={i} className="flex items-center w-full">
              <span className="w-9 text-right pr-2 shrink-0">
                {viewMode === 'cumulative' ? `₹${(step * 4.4).toFixed(0)}L` : `₹${step}L`}
              </span>
              <div className="w-full border-b border-dashed border-zinc-200/80" />
            </div>
          ))}
        </div>

        {/* Render Mode: GROUPED BARS */}
        {viewMode === 'bars' && (
          <div className="relative h-full w-full flex items-end justify-between pl-10 pr-2 pb-7">
            {MONTHLY_REVENUE_DATA.map((item, idx) => {
              const invPercent = (item.invoiced / maxScale) * 100;
              const colPercent = (item.collected / maxScale) * 100;
              const targetPercent = (item.target / maxScale) * 100;
              const isHovered = activeHoverIdx === idx;

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setActiveHoverIdx(idx)}
                  onMouseLeave={() => setActiveHoverIdx(null)}
                  className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative px-1 sm:px-2"
                >
                  {/* Floating Detailed Popover on Hover */}
                  {isHovered && (
                    <div 
                      className="absolute -top-20 z-30 pointer-events-none rounded-[8px] bg-zinc-950 text-white p-2.5 text-[10.5px] shadow-2xl border border-zinc-800 animate-in fade-in zoom-in-95 duration-100 whitespace-nowrap"
                      style={{ 
                        left: idx >= 4 ? 'auto' : '50%', 
                        right: idx >= 4 ? '0' : 'auto',
                        transform: idx >= 4 ? 'none' : 'translateX(-50%)' 
                      }}
                    >
                      <div className="flex items-center justify-between gap-3 font-semibold pb-1 border-b border-zinc-800 text-[11px]">
                        <span>{item.month} 2026 ({item.quarter})</span>
                        <span className="text-emerald-400">{item.growthMoM} MoM</span>
                      </div>
                      <div className="mt-1.5 space-y-0.5 text-zinc-300">
                        <div className="flex justify-between gap-4">
                          <span className="text-zinc-400">Invoiced:</span>
                          <span className="font-mono font-semibold text-white">₹{item.invoiced.toFixed(2)} Lakhs</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-zinc-400">Collected:</span>
                          <span className="font-mono font-semibold text-emerald-400">₹{item.collected.toFixed(2)} Lakhs</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-zinc-400">Realization:</span>
                          <span className="font-mono text-zinc-200">{((item.collected / item.invoiced) * 100).toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between gap-4 text-[9.5px] pt-1 text-zinc-400 border-t border-zinc-800/80">
                          <span>Top Deal:</span>
                          <span className="text-zinc-200">{item.topClient}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Target Dashed Line Indicator */}
                  <div
                    style={{ bottom: `calc(${targetPercent}% + 28px)` }}
                    className="absolute w-full left-0 border-t-2 border-dashed border-zinc-400/70 z-10 opacity-70 group-hover:opacity-100 transition-opacity"
                  />

                  {/* Dual Rounded Columns */}
                  <div className="w-full max-w-[48px] flex items-end justify-center gap-1.5 h-[170px] relative">
                    
                    {/* Invoiced Bar */}
                    <div 
                      style={{ height: `${invPercent}%` }}
                      className={`w-1/2 max-w-[18px] rounded-t-[4px] transition-all duration-200 relative ${
                        isHovered 
                          ? 'bg-zinc-800 ring-2 ring-zinc-400 shadow-md' 
                          : 'bg-zinc-950 hover:bg-zinc-800'
                      }`}
                    >
                      {/* Top metric cap for high values */}
                      {isHovered && (
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-zinc-900 bg-white px-1 rounded shadow-xs border border-zinc-200">
                          {item.invoiced}L
                        </div>
                      )}
                    </div>

                    {/* Collected Bar */}
                    <div 
                      style={{ height: `${colPercent}%` }}
                      className={`w-1/2 max-w-[18px] rounded-t-[4px] transition-all duration-200 relative ${
                        isHovered 
                          ? 'bg-emerald-500 ring-2 ring-emerald-300 shadow-md' 
                          : 'bg-emerald-600 hover:bg-emerald-500'
                      }`}
                    >
                      {isHovered && (
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-emerald-800 bg-emerald-50 px-1 rounded shadow-xs border border-emerald-200">
                          {item.collected}L
                        </div>
                      )}
                    </div>
                  </div>

                  {/* X-Axis Month Label */}
                  <span className={`text-[11px] font-semibold mt-2 transition-colors ${
                    isHovered ? 'text-zinc-950 scale-105' : 'text-zinc-500'
                  }`}>
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Render Mode: SMOOTH AREA & CUMULATIVE SVG CURVES */}
        {(viewMode === 'area' || viewMode === 'cumulative') && (
          <div className="relative h-full w-full pl-10 pr-2 pb-7">
            <svg 
              viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
              className="w-full h-[180px] overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="invGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#18181b" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#18181b" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="colGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#059669" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Invoiced Area & Line */}
              <path d={invoicedAreaPath} fill="url(#invGrad)" />
              <path d={invoicedLinePath} fill="none" stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />

              {/* Collected Area & Line */}
              <path d={collectedAreaPath} fill="url(#colGrad)" />
              <path d={collectedLinePath} fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />

              {/* Data Point Markers */}
              {MONTHLY_REVENUE_DATA.map((item, idx) => {
                const maxVal = viewMode === 'cumulative' ? maxCumulative : maxScale;
                const invVal = viewMode === 'cumulative' ? cumulativeInvoiced[idx] : item.invoiced;
                const colVal = viewMode === 'cumulative' ? cumulativeCollected[idx] : item.collected;
                
                const x = (idx / (MONTHLY_REVENUE_DATA.length - 1)) * (chartWidth - 60) + 40;
                const yInv = chartHeight - (invVal / maxVal) * (chartHeight - 30) - 15;
                const yCol = chartHeight - (colVal / maxVal) * (chartHeight - 30) - 15;

                return (
                  <g key={idx}>
                    <circle cx={x} cy={yInv} r="4" fill="#ffffff" stroke="#18181b" strokeWidth="2.5" className="hover:r-6 cursor-pointer" />
                    <circle cx={x} cy={yCol} r="4" fill="#ffffff" stroke="#059669" strokeWidth="2.5" className="hover:r-6 cursor-pointer" />
                  </g>
                );
              })}
            </svg>

            {/* Bottom Month Labels */}
            <div className="flex justify-between pl-6 pr-2 mt-2">
              {MONTHLY_REVENUE_DATA.map((m, i) => (
                <span key={i} className="text-[11px] font-semibold text-zinc-500">
                  {m.month}
                </span>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Bottom Fiscal Audit Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-zinc-100 text-[11px] text-zinc-500 gap-2">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-zinc-700">FY 2026–27 (H2 Fiscal Cycle)</span>
          <span className="text-zinc-300">•</span>
          <span className="flex items-center gap-1 text-emerald-700 font-medium">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% Reconciliation Matched
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span>Net GST Output: <strong className="num-mono font-semibold text-zinc-900">₹6,84,000</strong></span>
          <span>Collection Velocity: <strong className="num-mono font-semibold text-zinc-900">14.2 Days</strong></span>
        </div>
      </div>

    </div>
  );
};
