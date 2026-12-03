import React, { useState } from 'react';
import {
  Users,
  Briefcase,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  ChevronRight,
  ShieldAlert,
  UserCheck,
  X
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { Avatar } from '../ui/Avatar';
import { SalesLeadDashboard } from './dashboards/SalesLeadDashboard';
import { ProjectManagerDashboard } from './dashboards/ProjectManagerDashboard';
import { DeveloperDashboard } from './dashboards/DeveloperDashboard';
import { HrManagerDashboard } from './dashboards/HrManagerDashboard';
import { FinanceOfficerDashboard } from './dashboards/FinanceOfficerDashboard';
import { InteractiveRevenueChart } from '../dashboard/InteractiveRevenueChart';
import { LeadAcquisitionDonut } from '../dashboard/LeadAcquisitionDonut';
import { SalesFunnelChart } from '../dashboard/SalesFunnelChart';

export interface DashboardModuleProps {
  onOpenNewLeadModal?: () => void;
  onOpenNewTaskModal?: () => void;
  onOpenNewQuoteModal?: () => void;
  onOpenLeaveModal?: () => void;
  onOpenNewClientModal?: () => void;
  onOpenPaymentModal?: (id: string) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = (props) => {
  const {
    currentRole,
    leads,
    projects,
    invoices,
    metaTokenDays,
    setActiveTab,
    sendWhatsAppReminder,
    assignLead,
    employees,
    attendance,
    campaigns
  } = useCrm();

  const [dateRange, setDateRange] = useState<'Today' | 'This Week' | 'This Month' | 'Year-to-Date'>('This Month');
  const [dismissedAlerts, setDismissedAlerts] = useState<Record<string, boolean>>({});
  const dismissAlert = (key: string) => setDismissedAlerts((prev) => ({ ...prev, [key]: true }));

  // Role-Specific Dashboard Dispatcher
  if (currentRole === 'Sales Lead') {
    return (
      <SalesLeadDashboard
        onOpenNewLeadModal={props.onOpenNewLeadModal}
        onOpenNewQuoteModal={props.onOpenNewQuoteModal}
      />
    );
  }
  if (currentRole === 'Project Manager') {
    return (
      <ProjectManagerDashboard
        onOpenNewTaskModal={props.onOpenNewTaskModal}
        onOpenNewClientModal={props.onOpenNewClientModal}
      />
    );
  }
  if (currentRole === 'Developer') return <DeveloperDashboard />;
  if (currentRole === 'HR Manager') {
    return <HrManagerDashboard onOpenLeaveModal={props.onOpenLeaveModal} />;
  }
  if (currentRole === 'Finance Officer') {
    return (
      <FinanceOfficerDashboard
        onOpenNewQuoteModal={props.onOpenNewQuoteModal}
        onOpenPaymentModal={props.onOpenPaymentModal}
      />
    );
  }

  // ── Super Admin Executive Dashboard ──
  const rangeStart = (() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    if (dateRange === 'This Week') d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    if (dateRange === 'This Month') d.setDate(1);
    if (dateRange === 'Year-to-Date') d.setMonth(0, 1);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  })();

  // Lead totals are all-time; billing and collections follow the selected range.
  const totalLeadsCount = leads.length;
  const wonLeadsCount = leads.filter((l) => l.stage === 'Won').length;
  const conversionRate = ((wonLeadsCount / (totalLeadsCount || 1)) * 100).toFixed(1);

  const totalInvoiced = invoices.filter((i) => i.date >= rangeStart).reduce((acc, inv) => acc + inv.total, 0);
  const totalCollected = invoices
    .flatMap((i) => i.paymentHistory)
    .filter((p) => p.date >= rangeStart)
    .reduce((acc, p) => acc + p.amount, 0);
  const outstanding = invoices.reduce((acc, i) => acc + i.balanceDue, 0);
  const metaLeads = leads.filter((l) => l.source === 'Meta Ads').length;
  const adLeads = campaigns.reduce((acc, c) => acc + c.leads, 0);
  const cpl = adLeads ? Math.round(campaigns.reduce((acc, c) => acc + c.spend, 0) / adLeads) : 0;

  const activeProjects = projects.filter((p) => p.status === 'Active');
  const delayedProjects = projects.filter((p) => p.health === 'Delayed');

  const presentCount = attendance.length;
  const totalStaff = employees.length;
  const attendanceRate = Math.round((presentCount / (totalStaff || 1)) * 100);
  const overdue = invoices.filter((i) => i.status === 'Overdue');
  const salesReps = employees.filter((e) => e.department.toLowerCase().includes('sales'));
  const unassignedCount = leads.filter((l) => !l.assignedTo || l.assignedTo === 'Unassigned').length;

  const unassignedLead = leads.find((l) => !l.assignedTo || l.assignedTo === 'Unassigned');

  const activeAlerts: Array<{
    key: string;
    accent: string;
    icon: React.ReactNode;
    label: string;
    title: string;
    description: string;
    action: React.ReactNode;
  }> = [];

  if (!dismissedAlerts['meta'] && metaTokenDays !== null && metaTokenDays <= 30) {
    activeAlerts.push({
      key: 'meta',
      accent: 'border-l-amber-500',
      icon: <ShieldAlert className="h-3.5 w-3.5 text-amber-600 shrink-0" strokeWidth={2} />,
      label: 'Meta API',
      title: `Token expires in ${metaTokenDays}d`,
      description: 'OAuth renewal required to prevent dropped leads.',
      action: (
        <button onClick={() => setActiveTab('meta')} className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0F172A] hover:text-amber-700 whitespace-nowrap">
          Open Meta <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
        </button>
      ),
    });
  }

  if (!dismissedAlerts['lead'] && unassignedLead) {
    activeAlerts.push({
      key: 'lead',
      accent: 'border-l-blue-600',
      icon: <Users className="h-3.5 w-3.5 text-blue-600 shrink-0" strokeWidth={2} />,
      label: 'Sales Inbound',
      title: `${unassignedCount} Unassigned Lead${unassignedCount > 1 ? 's' : ''}`,
      description: `${unassignedLead.name} (${unassignedLead.company}) has no owner yet.`,
      action: (
        <div className="flex items-center gap-1.5">
          {salesReps.slice(0, 2).map((rep) => (
            <button key={rep.id} onClick={() => assignLead(unassignedLead.id, rep.name)}
              className="rounded-lg bg-white hover:bg-slate-50 border border-[#E2E8F0] text-[#0F172A] px-2.5 py-1 text-[11px] font-semibold transition-colors">
              + {rep.name.split(' ')[0]}
            </button>
          ))}
        </div>
      ),
    });
  }

  if (!dismissedAlerts['invoice'] && overdue.length > 0) {
    activeAlerts.push({
      key: 'invoice',
      accent: 'border-l-rose-500',
      icon: <AlertTriangle className="h-3.5 w-3.5 text-rose-600 shrink-0" strokeWidth={2} />,
      label: 'Overdue',
      title: `₹${(overdue.reduce((a, i) => a + i.balanceDue, 0) / 100000).toFixed(2)}L Pending`,
      description: `${overdue[0].clientCompany}: ${overdue[0].invoiceNumber} was due ${overdue[0].dueDate}.`,
      action: (
        <button onClick={() => sendWhatsAppReminder(overdue[0].id)} className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-rose-700 hover:text-rose-900 whitespace-nowrap">
          WhatsApp Alert <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
        </button>
      ),
    });
  }

  if (!dismissedAlerts['project'] && delayedProjects.length > 0) {
    activeAlerts.push({
      key: 'project',
      accent: 'border-l-amber-500',
      icon: <Clock className="h-3.5 w-3.5 text-amber-600 shrink-0" strokeWidth={2} />,
      label: 'Project Health',
      title: `${delayedProjects.length} Delayed Project${delayedProjects.length > 1 ? 's' : ''}`,
      description: `${delayedProjects[0].title} (${delayedProjects[0].clientCompany}).`,
      action: (
        <button onClick={() => setActiveTab('projects')} className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0F172A] hover:text-slate-700 whitespace-nowrap">
          View Blocker <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
        </button>
      ),
    });
  }

  return (
    <div className="space-y-6">

      {/* ── Page Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[22px] font-semibold tracking-[-0.03em] text-[#0F172A]">Executive Dashboard</h1>
          </div>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Consolidated metrics — Sales, Delivery, Cashflow & Team.
          </p>
        </div>
        <div className="btn-group self-start md:self-auto shrink-0">
          {(['Today', 'This Week', 'This Month', 'Year-to-Date'] as const).map((range) => (
            <button key={range} onClick={() => setDateRange(range)} className={`btn-group-item ${dateRange === range ? 'active' : ''}`}>
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* ── Compact Dismissible Action Strips (Active Exceptions Only) ── */}
      {activeAlerts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {activeAlerts.map((alert) => (
            <div
              key={alert.key}
              className={`ent-card border-l-[3px] ${alert.accent} px-4 py-3 flex items-start justify-between gap-3`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {alert.icon}
                  <span className="section-label">{alert.label}</span>
                </div>
                <p className="text-[13px] font-semibold text-[#0F172A] mt-1 leading-tight tabular-nums">{alert.title}</p>
                <p className="text-[11.5px] text-[#64748B] mt-0.5 leading-snug line-clamp-2">
                  {alert.description}
                </p>
                <div className="mt-2">{alert.action}</div>
              </div>
              <button
                onClick={() => dismissAlert(alert.key)}
                title="Dismiss"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── Primary KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="ent-card ent-card-hover p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="section-label">Total Leads</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="metric-display text-[32px]">{totalLeadsCount.toLocaleString('en-IN')}</span>
            <span className="text-[12px] text-zinc-400 font-medium">all time</span>
          </div>
          <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Meta: <strong className="text-zinc-800">{Math.round((metaLeads / (totalLeadsCount || 1)) * 100)}%</strong></span>
            <span className="num-mono">CPL ₹{cpl.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="ent-card ent-card-hover p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="section-label">Conversion</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="metric-display text-[32px]">{conversionRate}%</span>
            <span className="text-[12px] text-zinc-400 font-medium">won deals</span>
          </div>
          <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Won: <strong className="text-emerald-700 num-mono">{wonLeadsCount}</strong></span>
            <span>Open: <span className="num-mono font-semibold text-zinc-800">{leads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost').length}</span></span>
          </div>
        </div>

        <div className="ent-card ent-card-hover p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="section-label">Cash Realization</span>
            <span className="rounded-[5px] bg-zinc-100 border border-zinc-200 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600">{dateRange}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="metric-display text-[32px]">₹{(totalCollected / 100000).toFixed(2)}L</span>
            <span className="text-[12px] text-zinc-400 font-medium">collected</span>
          </div>
          <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Invoiced: <span className="num-mono font-semibold text-zinc-800">₹{(totalInvoiced / 100000).toFixed(2)}L</span></span>
            <span>Due: <span className="num-mono font-semibold text-rose-600">₹{(outstanding / 100000).toFixed(2)}L</span></span>
          </div>
        </div>

        <div className="ent-card ent-card-hover p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="section-label">Delivery & People</span>
            <span className="rounded-[5px] bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">{activeProjects.length} Active</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="metric-display text-[32px]">{attendanceRate}%</span>
            <span className="text-[12px] text-zinc-400 font-medium">present</span>
          </div>
          <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Present: <strong className="text-zinc-800 num-mono">{presentCount}/{totalStaff}</strong></span>
            <span className={delayedProjects.length > 0 ? 'text-amber-600 font-semibold' : 'text-emerald-600 font-semibold'}>
              {delayedProjects.length > 0 ? `${delayedProjects.length} Delayed` : 'All On Track'}
            </span>
          </div>
        </div>

      </div>

      {/* ── Revenue Chart + Lead Mix ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <InteractiveRevenueChart />
        <LeadAcquisitionDonut />
      </div>

      {/* ── Sales Pipeline Velocity Funnel ── */}
      <SalesFunnelChart />

      {/* ── Projects + Rep Leaderboard ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        <div className="ent-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Briefcase className="h-3.5 w-3.5 text-zinc-600" strokeWidth={1.75} />
              <h3 className="text-[12.5px] font-semibold text-zinc-900">Active Delivery</h3>
            </div>
            <button onClick={() => setActiveTab('projects')} className="flex items-center gap-1 text-[11.5px] font-semibold text-zinc-700 hover:text-zinc-950">
              View all <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
          <div className="space-y-2">
            {projects.map((proj) => (
              <div key={proj.id} onClick={() => setActiveTab('projects')}
                className="p-3 rounded-[8px] border border-zinc-100 bg-zinc-50 hover:bg-zinc-100 transition-colors cursor-pointer flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[12px] font-semibold text-zinc-900 truncate">{proj.title}</span>
                    <span className={`rounded-[4px] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide border shrink-0 ${
                      proj.health === 'On Track' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                      proj.health === 'Delayed'  ? 'bg-amber-50  border-amber-200  text-amber-700' :
                                                   'bg-rose-50   border-rose-200   text-rose-700'
                    }`}>{proj.health}</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {proj.clientCompany} · <span className="num-mono">{proj.targetDate}</span>
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="num-mono text-[12px] font-semibold text-zinc-900">₹{(proj.budget / 100000).toFixed(1)}L</span>
                  <div className="flex items-center gap-1.5 mt-1 justify-end">
                    <div className="w-16 h-1.5 rounded-full bg-zinc-200 overflow-hidden">
                      <div style={{ width: `${proj.progress}%` }} className="h-full bg-zinc-900 rounded-full" />
                    </div>
                    <span className="num-mono text-[10px] text-zinc-500">{proj.progress}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ent-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <UserCheck className="h-3.5 w-3.5 text-zinc-600" strokeWidth={1.75} />
              <h3 className="text-[12.5px] font-semibold text-zinc-900">Sales Performance</h3>
            </div>
            <button onClick={() => setActiveTab('leads')} className="flex items-center gap-1 text-[11.5px] font-semibold text-zinc-700 hover:text-zinc-950">
              Pipeline <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
          <div className="space-y-2">
            {salesReps.length === 0 && <p className="text-[11.5px] text-zinc-500">No sales staff yet.</p>}
            {salesReps.map((rep) => {
              const mine = leads.filter((l) => l.assignedTo === rep.name);
              const won = mine.filter((l) => l.stage === 'Won');
              const open = mine.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost');
              return (
                <div key={rep.id} className="p-3 rounded-[8px] border border-zinc-100 bg-zinc-50 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={rep.avatar} name={rep.name} className="h-8 w-8 text-[11px]" />
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-zinc-900 truncate">{rep.name}</p>
                      <p className="text-[10.5px] text-zinc-500">{won.length} won · {open.length} open</p>
                    </div>
                  </div>
                  <span className="num-mono text-[12px] font-semibold text-zinc-900 shrink-0">
                    ₹{(won.reduce((a, l) => a + l.dealValue, 0) / 100000).toFixed(1)}L
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
