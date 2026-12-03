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
  Building2,
  Bot,
  MessageCircle
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, currentRole, leads, projects, invoices, employees } = useCrm();

  const roleAllowedTabs: Record<string, string[]> = {
    'Super Admin':    ['dashboard', 'assistant', 'whatsapp', 'meta', 'leads', 'projects', 'chat', 'hr', 'finance', 'reports'],
    'Sales Lead':     ['dashboard', 'assistant', 'whatsapp', 'meta', 'leads', 'projects', 'finance', 'chat'],
    'Project Manager':['dashboard', 'projects', 'leads', 'chat', 'hr'],
    'Developer':      ['dashboard', 'projects', 'chat', 'hr'],
    'HR Manager':     ['dashboard', 'hr', 'chat'],
    'Finance Officer':['dashboard', 'finance', 'projects', 'reports'],
    'Client':         ['client-portal', 'chat']
  };

  const allowed = roleAllowedTabs[currentRole] || roleAllowedTabs['Developer'];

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
      id: 'assistant',
      label: 'AI Assistant',
      icon: Bot,
      badge: null,
      badgeColor: '',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      icon: MessageCircle,
      badge: null,
      badgeColor: '',
    },
    {
      id: 'client-portal',
      label: 'Client Portal',
      icon: Building2,
      badge: null,
      badgeColor: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    },
    {
      id: 'meta',
      label: 'Meta Ads & Leads',
      icon: Share2,
      badge: null,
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
    <aside className="w-full lg:w-60 shrink-0 border-r border-[#E2E8F0] bg-white flex flex-col justify-between lg:sticky lg:top-[56px] lg:h-[calc(100vh-56px)] lg:overflow-y-auto">

      {/* Nav links */}
      <div className="p-3">
        <div className="hidden lg:block px-2 pb-2.5 pt-1">
          <span className="section-label">Workspace</span>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-x-visible gap-0.5 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`group relative flex shrink-0 lg:shrink lg:w-full items-center justify-between rounded-lg px-3 py-2 text-[12.5px] font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`h-[15px] w-[15px] shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-[#0F172A]'}`}
                    strokeWidth={isActive ? 2 : 1.75}
                  />
                  <span className={isActive ? 'font-semibold' : ''}>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`rounded-[5px] px-1.5 py-0.5 text-[10px] font-semibold leading-none shrink-0 tabular-nums ${
                    isActive ? 'bg-slate-800 text-slate-200' : item.badgeColor
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Subtle footer role indicator */}
      <div className="hidden lg:flex items-center justify-between px-4 py-3 border-t border-slate-100 text-[11px] text-[#64748B]">
        <span className="truncate font-medium">{currentRole}</span>
        <span className="num-mono text-[10px] text-slate-400">v2.4</span>
      </div>

    </aside>
  );
};
