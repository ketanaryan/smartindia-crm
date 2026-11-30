import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Layers,
  ChevronDown,
  ExternalLink,
  Settings,
  LogOut,
  Search,
  Building2,
  ShieldCheck,
  X
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { UserRole } from '../../types';
import { SettingsModal } from '../modals/SettingsModal';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    currentRole,
    setCurrentRole,
    todayCheckedIn,
    toggleCheckIn,
    notifications,
    markNotificationRead,
    clearAllNotifications,
    setActiveTab,
    showToast,
    logout,
    leads,
    invoices,
    projects
  } = useCrm();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [showHealthPopover, setShowHealthPopover] = useState(false);
  const [showCommandBar, setShowCommandBar] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  const roles: UserRole[] = [
    'Super Admin', 'Sales Lead', 'Project Manager',
    'Developer', 'HR Manager', 'Finance Officer', 'Client'
  ];

  const roleColors: Record<string, string> = {
    'Super Admin': 'bg-slate-900',
    'Sales Lead': 'bg-blue-600',
    'Project Manager': 'bg-violet-600',
    'Developer': 'bg-orange-500',
    'HR Manager': 'bg-pink-600',
    'Finance Officer': 'bg-emerald-600',
    'Client': 'bg-teal-600',
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowNotifications(false);
        setShowAvatarMenu(false);
        setShowHealthPopover(false);
        setShowCommandBar(prev => !prev);
      } else if (e.key === 'Escape') {
        setShowCommandBar(false);
        setShowAvatarMenu(false);
        setShowNotifications(false);
        setShowHealthPopover(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openCommandBar = () => {
    setShowNotifications(false);
    setShowAvatarMenu(false);
    setShowHealthPopover(false);
    setShowCommandBar(true);
  };

  useEffect(() => {
    if (showCommandBar) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setCommandQuery('');
    }
  }, [showCommandBar]);

  const q = commandQuery.trim().toLowerCase();
  const quickNavItems = currentRole === 'Client'
    ? [
        { label: 'Client Portal', tab: 'client-portal' },
        { label: 'Support Chat', tab: 'chat' },
      ]
    : [
        { label: 'Executive Dashboard', tab: 'dashboard' },
        { label: 'Meta Ads & Leads', tab: 'meta' },
        { label: 'Pipeline & Leads', tab: 'leads' },
        { label: 'Operations & Tasks', tab: 'projects' },
        { label: 'Team Chat', tab: 'chat' },
        { label: 'HR & Attendance', tab: 'hr' },
        { label: 'Finance & Billing', tab: 'finance' },
        { label: 'Reports & Audit', tab: 'reports' },
      ];

  const matchedLeads = q && currentRole !== 'Client'
    ? leads.filter(l => l.name.toLowerCase().includes(q) || l.company.toLowerCase().includes(q)).slice(0, 3)
    : [];
  const matchedInvoices = q && currentRole !== 'Client'
    ? invoices.filter(i => i.invoiceNumber.toLowerCase().includes(q) || i.clientName.toLowerCase().includes(q)).slice(0, 3)
    : [];
  const matchedProjects = q && currentRole !== 'Client'
    ? projects.filter(p => p.title.toLowerCase().includes(q) || p.clientCompany.toLowerCase().includes(q)).slice(0, 3)
    : [];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
      <div className="flex h-[56px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* 1. Brand + Single Subtle System Health Dot */}
        <div className="relative flex items-center gap-2.5 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] shrink-0">
            <Layers className="h-4 w-4 text-white" strokeWidth={1.75} />
          </div>
          <span className="text-[14px] sm:text-[15px] font-semibold tracking-[-0.025em] text-[#0F172A] whitespace-nowrap">
            SMARTINDIA
          </span>

          <button
            onClick={() => setShowHealthPopover(!showHealthPopover)}
            title="System Health & Region"
            className="flex items-center justify-center h-5 w-5 rounded-full hover:bg-slate-100 transition-colors"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
          </button>

          {showHealthPopover && (
            <div
              className="absolute left-0 top-11 w-64 rounded-xl border border-[#E2E8F0] bg-white p-3.5 z-50"
              style={{ boxShadow: '0 10px 25px -4px rgba(15, 23, 42, 0.12)' }}
              onMouseLeave={() => setShowHealthPopover(false)}
            >
              <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-semibold text-[#0F172A]">All Systems Operational</span>
                </div>
                <span className="num-mono text-[10px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">99.98% SLA</span>
              </div>
              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Entity</span>
                  <span className="font-medium text-[#0F172A]">SmartIndia Pvt. Ltd.</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Region</span>
                  <span className="num-mono text-[#0F172A]">ap-south-1 (Mumbai)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Workspace</span>
                  <span className="font-medium text-[#0F172A]">{currentRole === 'Client' ? 'Client Portal' : 'Enterprise CRM'}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. Centered Global Command Bar (Cmd + K) */}
        <div className="hidden md:flex flex-1 max-w-md mx-auto">
          <button
            onClick={openCommandBar}
            className="w-full flex items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white hover:border-slate-300 px-3 py-1.5 text-[12px] text-[#64748B] transition-colors"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" strokeWidth={2} />
              <span className="truncate">Search leads, invoices, or run actions...</span>
            </span>
            <kbd className="hidden lg:inline-flex items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500 shrink-0">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* 3 & 4. Right Controls: Notifications + Consolidated Avatar Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile Search Icon */}
          <button
            onClick={openCommandBar}
            className="md:hidden flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-500 hover:text-[#0F172A] hover:bg-slate-50 transition-colors"
            title="Search (Cmd+K)"
          >
            <Search className="h-4 w-4" strokeWidth={1.75} />
          </button>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowAvatarMenu(false);
              }}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-500 hover:text-[#0F172A] hover:bg-slate-50 transition-colors"
              title="Notifications"
            >
              <Bell className="h-4 w-4" strokeWidth={1.75} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-[17px] min-w-[17px] px-1 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div
                className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-[#E2E8F0] bg-white z-50 overflow-hidden"
                style={{ boxShadow: '0 10px 25px -4px rgba(15, 23, 42, 0.12)' }}
                onMouseLeave={() => setShowNotifications(false)}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-[#0F172A]">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-rose-50 border border-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600 tabular-nums">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button onClick={clearAllNotifications} className="text-[11px] text-[#64748B] hover:text-[#0F172A] font-medium">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-[320px] overflow-y-auto divide-y divide-slate-100">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.actionTargetTab) setActiveTab(n.actionTargetTab);
                        setShowNotifications(false);
                      }}
                      className={`group px-4 py-3 transition-colors cursor-pointer ${n.read ? 'bg-white' : 'bg-slate-50/70'} hover:bg-slate-50`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[12px] font-semibold text-[#0F172A] leading-snug">{n.title}</span>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap font-medium shrink-0 tabular-nums">{n.timestamp}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#64748B] leading-relaxed">{n.description}</p>
                      {n.actionLabel && (
                        <div className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                          <span>{n.actionLabel}</span>
                          <ExternalLink className="h-3 w-3" strokeWidth={2} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Consolidated Avatar Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowAvatarMenu(!showAvatarMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 pl-1.5 pr-2.5 py-1 transition-colors"
            >
              <img
                src={currentRole === 'Client' ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' : currentUser.avatar}
                alt={currentRole === 'Client' ? 'Rajesh K. Singhania' : currentUser.name}
                className="h-6 w-6 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
                onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'; }}
              />
              <div className="hidden sm:block text-left">
                <p className="text-[12px] font-semibold text-[#0F172A] leading-none">
                  {currentRole === 'Client' ? 'Rajesh K. Singhania' : currentUser.name}
                </p>
                <p className="text-[10px] text-[#64748B] leading-none mt-0.5">
                  {currentRole}
                </p>
              </div>
              <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-150 ${showAvatarMenu ? 'rotate-180' : ''}`} strokeWidth={2} />
            </button>

            {showAvatarMenu && (
              <div
                className="absolute right-0 mt-2 w-64 rounded-xl border border-[#E2E8F0] bg-white py-2 z-50"
                style={{ boxShadow: '0 10px 25px -4px rgba(15, 23, 42, 0.12)' }}
                onMouseLeave={() => setShowAvatarMenu(false)}
              >
                {/* User Identity & Entity */}
                <div className="px-3.5 pb-2.5 border-b border-slate-100">
                  <p className="text-[12.5px] font-semibold text-[#0F172A]">
                    {currentRole === 'Client' ? 'Rajesh K. Singhania' : currentUser.name}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {currentRole === 'Client' ? 'Client Stakeholder' : currentUser.designation}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-2 py-1">
                    <span className="flex items-center gap-1 font-medium">
                      <Building2 className="h-3 w-3 text-slate-400" />
                      SmartIndia Pvt. Ltd.
                    </span>
                    <span className="num-mono text-slate-500">ap-south-1</span>
                  </div>
                </div>

                {/* Attendance Check-in (non-Client) */}
                {currentRole !== 'Client' && (
                  <div className="px-2 py-1.5 border-b border-slate-100">
                    <button
                      onClick={() => {
                        toggleCheckIn();
                        setShowAvatarMenu(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] font-medium hover:bg-slate-50 transition-colors"
                    >
                      <span className="flex items-center gap-2 text-[#0F172A]">
                        {todayCheckedIn ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2} />
                        ) : (
                          <Clock className="h-3.5 w-3.5 text-amber-600" strokeWidth={2} />
                        )}
                        <span>{todayCheckedIn ? 'Checked In (09:05)' : 'Check In Now'}</span>
                      </span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        todayCheckedIn ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {todayCheckedIn ? 'Active' : 'Pending'}
                      </span>
                    </button>
                  </div>
                )}

                {/* Role Switcher (Hidden for Client role) */}
                {currentRole !== 'Client' && (
                  <div className="px-2 py-1.5 border-b border-slate-100">
                    <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Switch Role View
                    </div>
                    <div className="max-h-44 overflow-y-auto space-y-0.5">
                      {roles.map((r) => (
                        <button
                          key={r}
                          onClick={() => {
                            setCurrentRole(r);
                            setShowAvatarMenu(false);
                            showToast(`Switched to ${r} view`);
                            if (r === 'Client') setActiveTab('client-portal');
                          }}
                          className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                            currentRole === r ? 'text-[#0F172A] bg-slate-100 font-semibold' : 'text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${roleColors[r] || 'bg-slate-300'}`} />
                          <span className="flex-1 text-left">{r}</span>
                          {currentRole === r && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" strokeWidth={2} />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Settings & Sign Out */}
                <div className="px-2 pt-1.5 space-y-0.5">
                  <button
                    onClick={() => {
                      setShowAvatarMenu(false);
                      setIsSettingsOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#475569] hover:bg-slate-50 hover:text-[#0F172A] transition-colors"
                  >
                    <Settings className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.75} />
                    <span>Workspace Settings</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowAvatarMenu(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Global Command Bar Modal (Cmd+K) */}
      {showCommandBar && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 backdrop-blur-[2px] pt-20 px-4"
          onClick={() => setShowCommandBar(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white overflow-hidden"
            style={{ boxShadow: '0 20px 40px -8px rgba(15, 23, 42, 0.2)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#E2E8F0]">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Search leads, invoices, projects, or jump to module..."
                className="flex-1 text-[13px] text-[#0F172A] placeholder:text-slate-400 outline-none bg-transparent"
              />
              <button
                onClick={() => setShowCommandBar(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-2">
              {matchedLeads.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">Leads</div>
                  {matchedLeads.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => { setActiveTab('leads'); setShowCommandBar(false); }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[12px] hover:bg-slate-50 text-left"
                    >
                      <span className="font-medium text-[#0F172A]">{l.name} <span className="text-[#64748B]">· {l.company}</span></span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">{l.stage}</span>
                    </button>
                  ))}
                </div>
              )}

              {matchedInvoices.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">Invoices</div>
                  {matchedInvoices.map((inv) => (
                    <button
                      key={inv.id}
                      onClick={() => { setActiveTab('finance'); setShowCommandBar(false); }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[12px] hover:bg-slate-50 text-left"
                    >
                      <span className="font-medium text-[#0F172A]"><span className="num-mono">{inv.invoiceNumber}</span> · {inv.clientName}</span>
                      <span className="num-mono text-[11px] font-semibold text-[#0F172A]">₹{(inv.total / 100000).toFixed(2)}L</span>
                    </button>
                  ))}
                </div>
              )}

              {matchedProjects.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">Projects</div>
                  {matchedProjects.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => { setActiveTab('projects'); setShowCommandBar(false); }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[12px] hover:bg-slate-50 text-left"
                    >
                      <span className="font-medium text-[#0F172A]">{p.title}</span>
                      <span className="text-[10px] text-[#64748B]">{p.clientCompany}</span>
                    </button>
                  ))}
                </div>
              )}

              <div>
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">Quick Navigation</div>
                {quickNavItems
                  .filter(item => !q || item.label.toLowerCase().includes(q))
                  .map((item) => (
                    <button
                      key={item.tab}
                      onClick={() => { setActiveTab(item.tab); setShowCommandBar(false); }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[12.5px] font-medium text-[#0F172A] hover:bg-slate-50"
                    >
                      <span>{item.label}</span>
                      <span className="text-[10px] text-[#64748B]">Jump →</span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </header>
  );
};
