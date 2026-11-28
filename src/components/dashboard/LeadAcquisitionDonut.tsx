'use client';

import React, { useState } from 'react';
import { 
  PieChart as PieIcon, 
  ArrowUpRight, 
  Sparkles, 
  Radio, 
  Layers, 
  Filter,
  CheckCircle2
} from 'lucide-react';

interface ChannelData {
  source: string;
  count: number;
  percent: number;
  cpl: string;
  wonDeals: number;
  revenue: number; // in Lakhs
  conversionRate: string;
  color: string;
  strokeColor: string;
}

const CHANNELS: ChannelData[] = [
  { source: 'Meta Lead Ads', count: 361, percent: 62, cpl: '₹495', wonDeals: 38, revenue: 54.2, conversionRate: '10.5%', color: 'bg-zinc-950', strokeColor: '#09090b' },
  { source: 'Direct Website', count: 105, percent: 18, cpl: '₹0', wonDeals: 16, revenue: 28.4, conversionRate: '15.2%', color: 'bg-blue-600', strokeColor: '#2563eb' },
  { source: 'Partner Referrals', count: 70, percent: 12, cpl: '₹310', wonDeals: 12, revenue: 21.0, conversionRate: '17.1%', color: 'bg-emerald-600', strokeColor: '#059669' },
  { source: 'Organic / SEO', count: 46, percent: 8, cpl: '₹0', wonDeals: 6, revenue: 8.5, conversionRate: '13.0%', color: 'bg-amber-500', strokeColor: '#f59e0b' }
];

export const LeadAcquisitionDonut: React.FC = () => {
  const [activeChannelIdx, setActiveChannelIdx] = useState<number | null>(null);
  const [metricView, setMetricView] = useState<'volume' | 'revenue'>('volume');

  const totalLeads = CHANNELS.reduce((acc, c) => acc + c.count, 0);
  const totalRevenue = CHANNELS.reduce((acc, c) => acc + c.revenue, 0);

  const activeChannel = activeChannelIdx !== null ? CHANNELS[activeChannelIdx] : null;

  // SVG Donut calculation
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  return (
    <div className="ent-card p-5 relative bg-white border border-zinc-200 shadow-xs flex flex-col justify-between">
      
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-zinc-100">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-zinc-900 text-white">
              <PieIcon className="h-3.5 w-3.5" strokeWidth={2} />
            </div>
            <div>
              <h3 className="text-[13px] font-semibold text-zinc-950">Lead Acquisition Mix</h3>
              <p className="text-[11px] text-zinc-500">Inbound source conversion & CAC efficiency</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-zinc-100 p-0.5 rounded-[6px]">
            <button
              onClick={() => setMetricView('volume')}
              className={`px-2 py-0.5 text-[10px] font-semibold rounded-[4px] transition-colors ${
                metricView === 'volume' ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-500'
              }`}
            >
              Leads
            </button>
            <button
              onClick={() => setMetricView('revenue')}
              className={`px-2 py-0.5 text-[10px] font-semibold rounded-[4px] transition-colors ${
                metricView === 'revenue' ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-500'
              }`}
            >
              Revenue
            </button>
          </div>
        </div>

        {/* Visual Donut Chart + Center Callout */}
        <div className="flex items-center justify-between gap-4 py-2">
          
          {/* SVG Donut */}
          <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 140 140" className="w-full h-full transform -rotate-90">
              {/* Background circle track */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#f4f4f5"
                strokeWidth="14"
              />

              {/* Segments */}
              {CHANNELS.map((ch, idx) => {
                const strokeDasharray = `${(ch.percent / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
                accumulatedPercent += ch.percent;
                const isHovered = activeChannelIdx === idx;

                return (
                  <circle
                    key={idx}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={ch.strokeColor}
                    strokeWidth={isHovered ? 17 : 13}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="butt"
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setActiveChannelIdx(idx)}
                    onMouseLeave={() => setActiveChannelIdx(null)}
                  />
                );
              })}
            </svg>

            {/* Inner Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="num-mono text-[18px] font-extrabold text-zinc-950 leading-none">
                {activeChannel 
                  ? (metricView === 'volume' ? activeChannel.count : `₹${activeChannel.revenue}L`) 
                  : (metricView === 'volume' ? totalLeads : `₹${totalRevenue.toFixed(0)}L`)}
              </span>
              <span className="text-[10px] font-medium text-zinc-400 mt-0.5">
                {activeChannel ? activeChannel.source.split(' ')[0] : 'Total Inbound'}
              </span>
            </div>
          </div>

          {/* Quick Summary Pill next to chart */}
          <div className="flex-1 space-y-1.5 text-[11px]">
            <div className="p-2 rounded-[7px] bg-zinc-50 border border-zinc-100">
              <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider block">Top Channel</span>
              <p className="text-[12px] font-semibold text-zinc-900 mt-0.5">
                Meta Lead Ads ({metricView === 'volume' ? '62%' : '48.4%'})
              </p>
              <p className="text-[10px] text-emerald-600 font-medium">
                {metricView === 'volume' ? '₹495 CPL · 38 Closed Deals' : '₹54.2L Generated Revenue'}
              </p>
            </div>
            <div className="p-2 rounded-[7px] bg-zinc-50 border border-zinc-100">
              <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider block">Blended Win Rate</span>
              <p className="num-mono text-[12px] font-semibold text-zinc-900 mt-0.5">12.4% Across Sources</p>
            </div>
          </div>

        </div>

        {/* Detailed Breakdown List */}
        <div className="space-y-2.5 mt-3 pt-3 border-t border-zinc-100">
          {CHANNELS.map((ch, idx) => {
            const isHovered = activeChannelIdx === idx;
            return (
              <div 
                key={idx} 
                onMouseEnter={() => setActiveChannelIdx(idx)}
                onMouseLeave={() => setActiveChannelIdx(null)}
                className={`p-2 rounded-[6px] transition-all cursor-pointer ${
                  isHovered ? 'bg-zinc-50 ring-1 ring-zinc-300' : 'hover:bg-zinc-50/60'
                }`}
              >
                <div className="flex items-center justify-between text-[11.5px] mb-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-[3px] ${ch.color} shrink-0`} />
                    <span className="font-semibold text-zinc-800">{ch.source}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="num-mono font-bold text-zinc-900">
                      {metricView === 'volume' ? `${ch.count} (${ch.percent}%)` : `₹${ch.revenue}L`}
                    </span>
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                  <div 
                    style={{ width: `${ch.percent}%` }} 
                    className={`h-full rounded-full ${ch.color} transition-all duration-300`} 
                  />
                </div>

                <div className="flex items-center justify-between mt-1 text-[10px] text-zinc-400">
                  <span>CPL: <strong className="text-zinc-600">{ch.cpl}</strong></span>
                  <span>Won: <strong className="text-emerald-700">{ch.wonDeals} deals</strong></span>
                  <span>Conv: <strong className="text-zinc-700">{ch.conversionRate}</strong></span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Webhook & Ingestion Health Footer */}
      <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
        <span className="flex items-center gap-1.5">
          <Radio className="h-3 w-3 text-emerald-600 animate-pulse" />
          Webhook Ingestion
        </span>
        <span className="flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-[5px] border border-emerald-200">
          <CheckCircle2 className="h-3 w-3" />
          200 OK · 0.18s
        </span>
      </div>

    </div>
  );
};
