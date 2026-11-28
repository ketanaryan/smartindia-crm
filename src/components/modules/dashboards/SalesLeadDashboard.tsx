import React from 'react';
import { 
  TrendingUp, 
  Users, 
  Kanban, 
  ReceiptIndianRupee, 
  ArrowUpRight, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Phone, 
  ChevronRight, 
  Zap, 
  UserCheck, 
  Share2, 
  Plus, 
  FileText 
} from 'lucide-react';
import { useCrm } from '../../../context/CrmContext';

interface SalesLeadDashboardProps {
  onOpenNewLeadModal?: () => void;
  onOpenNewQuoteModal?: () => void;
}

export const SalesLeadDashboard: React.FC<SalesLeadDashboardProps> = ({
  onOpenNewLeadModal,
  onOpenNewQuoteModal
}) => {
  const { leads, assignLead, setActiveTab } = useCrm();

  const openLeads = leads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost');
  const wonLeads = leads.filter((l) => l.stage === 'Won');
  const totalPipelineValue = openLeads.reduce((acc, l) => acc + l.dealValue, 0);
  const totalWonValue = wonLeads.reduce((acc, l) => acc + l.dealValue, 0);
  const unassignedLead = leads.find((l) => !l.assignedTo || l.assignedTo === 'Unassigned');

  // Rep quotas
  const repPerformance = [
    { name: 'Ananya Roy', quota: 500000, closed: 650000, pipeline: 880000, dealsCount: 2, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80' },
    { name: 'Rohan Mehta', quota: 500000, closed: 420000, pipeline: 740000, dealsCount: 3, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Title & Sales Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sales Command & Pipeline Velocity</h1>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
              Sales Lead View
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time inbound lead ingestion, quota attainment, and deal conversion velocity.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onOpenNewQuoteModal && (
            <button
              onClick={onOpenNewQuoteModal}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
            >
              <FileText className="h-4 w-4 text-slate-500" />
              <span>+ New Proposal</span>
            </button>
          )}

          {onOpenNewLeadModal && (
            <button
              onClick={onOpenNewLeadModal}
              className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>+ Create Opportunity</span>
            </button>
          )}
        </div>
      </div>

      {/* Action Center Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Unassigned Leads Card */}
        <div className={`ent-card p-4 ${unassignedLead ? 'border-blue-200 bg-blue-50/50' : 'border-emerald-200 bg-emerald-50/50'}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${unassignedLead ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'}`}>
                {unassignedLead ? <Users className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
              </div>
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${unassignedLead ? 'text-blue-800' : 'text-emerald-800'}`}>
                  Sales Allocation Queue
                </p>
                <p className="text-xs font-semibold text-slate-900">
                  {unassignedLead ? '1 Lead Awaiting Assignment' : 'All Leads Allocated'}
                </p>
              </div>
            </div>
            {unassignedLead && (
              <span className="rounded-md bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-800">
                &gt;30m
              </span>
            )}
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            {unassignedLead 
              ? `${unassignedLead.name} (${unassignedLead.company}) captured via Meta Ads.`
              : 'Zero unassigned leads. All inbound leads actively owned by sales reps.'}
          </p>
          {unassignedLead && (
            <div className="mt-2.5 flex items-center gap-1.5">
              <button
                onClick={() => assignLead(unassignedLead.id, 'Ananya Roy')}
                className="rounded bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 text-[10px] font-bold shadow-2xs transition-colors"
              >
                + Assign Ananya
              </button>
              <button
                onClick={() => assignLead(unassignedLead.id, 'Rohan Mehta')}
                className="rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 px-2 py-1 text-[10px] font-bold transition-colors"
              >
                + Rohan
              </button>
            </div>
          )}
        </div>

        {/* Today's Scheduled Warm Follow-Ups */}
        <div className="ent-card p-4 border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700 border border-amber-200">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Upcoming Follow-Up</p>
              <p className="text-xs font-semibold text-slate-900">Dr. Priya Nambiar (₹4.20L)</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            Scheduled for 02:30 PM: Revised commercial proposal with WhatsApp template dispatch.
          </p>
          <a
            href="https://wa.me/919447123091"
            target="_blank"
            rel="noreferrer"
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            <Phone className="h-3 w-3" />
            <span>Open Client WhatsApp</span>
          </a>
        </div>

        {/* Lead Ingestion Velocity */}
        <div className="ent-card p-4 border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
              <Zap className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Inbound Ad Gateway</p>
              <p className="text-xs font-semibold text-slate-900">Meta Graph API Active</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            Average Cost Per Lead: <strong className="font-mono text-slate-900">₹487.60</strong> • 482 inbound impressions today.
          </p>
          <button
            onClick={() => setActiveTab('meta')}
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline"
          >
            <span>Manage Meta Ads</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>

      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Pipeline Value</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">₹{(totalPipelineValue / 100000).toFixed(2)}L</p>
          <p className="text-[10px] text-slate-500">{openLeads.length} open deals</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Closed Won (Month)</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-emerald-700">₹{(totalWonValue / 100000).toFixed(2)}L</p>
          <p className="text-[10px] text-slate-500">{wonLeads.length} won contracts</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Conversion Rate</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">
            {((wonLeads.length / (leads.length || 1)) * 100).toFixed(1)}%
          </p>
          <p className="text-[10px] text-slate-500">Target: 20.0%</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Avg Deal Value</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">
            ₹{((totalPipelineValue + totalWonValue) / (leads.length * 100000 || 1)).toFixed(2)}L
          </p>
          <p className="text-[10px] text-slate-500">Enterprise B2B tier</p>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Pipeline Opportunities Stage Watchlist */}
        <div className="lg:col-span-2 ent-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Kanban className="h-4 w-4 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Active High-Value Opportunities
              </h3>
            </div>
            <button
              onClick={() => setActiveTab('leads')}
              className="text-xs font-bold text-slate-900 hover:underline flex items-center gap-1"
            >
              <span>View Full Pipeline</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {openLeads.map((lead) => (
              <div key={lead.id} className="py-3 flex items-center justify-between gap-4 hover:bg-slate-50/60 p-2 rounded-lg transition-colors">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{lead.company}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-700 border border-slate-200">
                      {lead.stage}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Contact: <strong className="text-slate-800">{lead.name}</strong> • Rep: <span className="text-slate-700">{lead.assignedTo}</span>
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-bold font-mono text-slate-900">
                    ₹{(lead.dealValue / 1000).toFixed(0)}k
                  </span>
                  <a
                    href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-[10px] font-semibold text-emerald-700 hover:underline mt-0.5"
                  >
                    WhatsApp Client
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Rep Quota Attainment */}
        <div className="ent-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Quota Attainment</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">Target ₹5.0L</span>
          </div>

          <div className="space-y-4">
            {repPerformance.map((rep) => {
              const attainment = Math.round((rep.closed / rep.quota) * 100);
              return (
                <div key={rep.name} className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={rep.avatar}
                        alt={rep.name}
                        className="h-6 w-6 rounded-full object-cover border border-slate-200"
                      />
                      <span className="text-xs font-bold text-slate-900">{rep.name}</span>
                    </div>
                    <span className="num-mono text-xs font-extrabold text-emerald-700">
                      {attainment}%
                    </span>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      style={{ width: `${Math.min(attainment, 100)}%` }}
                      className={`h-full rounded-full ${attainment >= 100 ? 'bg-emerald-600' : 'bg-slate-900'}`}
                    ></div>
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>Closed: ₹{(rep.closed / 100000).toFixed(2)}L</span>
                    <span>Pipeline: ₹{(rep.pipeline / 100000).toFixed(2)}L</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};