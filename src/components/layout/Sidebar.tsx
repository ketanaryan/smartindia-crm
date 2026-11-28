import React, { useEffect } from 'react';
import {
  LayoutDashboard,
  Share2,
  Kanban,
  Briefcase,
  MessageSquare,
  Users2,
  ReceiptIndianRupee,
  FileSpreadsheet,
  Building2
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, currentRole, leads, projects, invoices, employees } = useCrm();

  const roleAllowedTabs: Record<string, string[]> = {
    'Super Admin':    ['dashboard', 'meta', 'leads', 'projects', 'chat', 'hr', 'finance', 'reports'],
    'Sales Lead':     ['dashboard', 'meta', 'leads', 'projects', 'finance', 'chat'],
    'Project Manager':['dashboard', 'projects', 'leads', 'chat', 'hr'],
    'Developer':      ['dashboard', 'projects', 'chat', 'hr'],
    'HR Manager':     ['dashboard', 'hr', 'chat'],
    'Finance Officer':['dashboard', 'finance', 'projects', 'reports'],
    'Client':         ['client-portal', 'chat']
  };

  const allowed = roleAllowedTabs[currentRole] || roleAllowedTabs['Super Admin'];

  useEffect(() => {
    if (!allowed.includes(activeTab)) {
      setActiveTab(allowed[0]);
    }
  }, [currentRole, allowed, activeTab, setActiveTab]);

  const getDashboardLabel = () => {
    switch (currentRole) {
      case 'Sales Lead':     return 'Sales Command';
      case 'Project Manager':return 'Operations Command';
      case 'Developer':      return 'Developer Workbench';
      case 'HR Manager':     return 'People & Attendance';
      case 'Finance Officer':return 'Finance Command';
      default:               return 'Executive Dashboard';
    }
  };

  const allNavItems = [
    {
      id: 'dashboard',
      label: getDashboardLabel(),
      icon: LayoutDashboard,
      badge: currentRole !== 'Super Admin' ? '●' : null,
      badgeColor: 'text-emerald-500',
    },
    {
      id: 'client-portal',
      label: 'Client Portal',
      icon: Building2,
      badge: 'Live',
      badgeColor: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    },
    {
      id: 'meta',
      label: 'Meta Ads & Leads',
      icon: Share2,
      badge: 'Live',
      badgeColor: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    },
    {
      id: 'leads',
      label: 'Pipeline & Leads',
      icon: Kanban,
      badge: `${leads.filter(l => l.stage !== 'Won' && l.stage !== 'Lost').length}`,
      badgeColor: 'bg-zinc-100 text-zinc-600 border border-zinc-200',
    },
    {
      id: 'projects',
      label: 'Operations & Tasks',
      icon: Briefcase,
      badge: `${projects.filter(p => p.status === 'Active').length}`,
      badgeColor: 'bg-zinc-100 text-zinc-600 border border-zinc-200',
    },
    {
      id: 'chat',
      label: currentRole === 'Client' ? 'Support Chat' : 'Team Chat',
      icon: MessageSquare,
      badge: null,
      badgeColor: '',
    },
    {
      id: 'hr',
      label: 'HR & Attendance',
      icon: Users2,
      badge: `${employees.length}`,
      badgeColor: 'bg-zinc-100 text-zinc-600 border border-zinc-200',
    },
    {
      id: 'finance',
      label: 'Finance & Billing',
      icon: ReceiptIndianRupee,
      badge: invoices.filter(i => i.status === 'Overdue').length > 0 ? 'Overdue' : null,
      badgeColor: 'bg-rose-50 text-rose-600 border border-rose-200',
    },
    {
      id: 'reports',
      label: 'Reports & Audit',
      icon: FileSpreadsheet,
      badge: null,
      badgeColor: '',
    }
  ];

  const navItems = allNavItems.filter((item) => allowed.includes(item.id));

  return (
    <aside className="w-full lg:w-64 shrink-0 border-r border-zinc-200 bg-white flex flex-col justify-between lg:sticky lg:top-[60px] lg:h-[calc(100vh-60px)] lg:overflow-y-auto"
      style={{ boxShadow: '1px 0 0 rgba(9,9,11,0.03)' }}>

      {/* Nav links */}
      <div className="p-3">
        <div className="hidden lg:block px-2 pb-2.5 pt-1">
          <span className="section-label">Navigation</span>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-x-visible gap-0.5 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`group relative flex shrink-0 lg:shrink lg:w-full items-center justify-between rounded-[8px] px-3 py-2.5 text-[12.5px] font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-zinc-950 text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-[15px] w-[15px] shrink-0 ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-600'}`}
                    strokeWidth={isActive ? 2 : 1.75}
                  />
                  <span className={isActive ? 'font-semibold' : ''}>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`rounded-[5px] px-1.5 py-0.5 text-[10px] font-semibold leading-none shrink-0 ${
                    isActive ? 'bg-zinc-800 text-zinc-200' : item.badgeColor
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom org status */}
      <div className="hidden lg:block p-3 border-t border-zinc-100">
        <div className="rounded-[10px] border border-zinc-200 bg-zinc-50 p-3">
          <div className="flex items-center justify-between mb-2.5 pb-2.5 border-b border-zinc-200">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-700">Operational</span>
            </div>
            <span className="font-mono text-[9.5px] text-zinc-400 font-medium">SLA 99.98%</span>
          </div>
          <div className="space-y-2 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Entity</span>
              <span className="text-zinc-800 font-medium text-right truncate max-w-[110px]" title="SMARTINDIA Technologies Pvt Ltd">SmartIndia Pvt. Ltd.</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Role</span>
              <span className="font-mono text-[10px] bg-white border border-zinc-200 rounded-[5px] px-1.5 py-0.5 text-zinc-900 font-semibold truncate max-w-[110px]">{currentRole}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Region</span>
              <span className="font-mono text-zinc-700 text-[10px]">ap-south-1</span>
            </div>
          </div>
        </div>
      </div>

    </aside>
  );
};
