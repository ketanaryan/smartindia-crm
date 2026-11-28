import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Layers,
  ChevronDown,
  Zap,
  ExternalLink,
  Settings,
  LogOut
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
    simulateIncomingLead,
    setActiveTab,
    showToast,
    logout
  } = useCrm();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const roles: UserRole[] = [
    'Super Admin', 'Sales Lead', 'Project Manager',
    'Developer', 'HR Manager', 'Finance Officer', 'Client'
  ];

  const roleColors: Record<string, string> = {
    'Super Admin': 'bg-zinc-900',
    'Sales Lead': 'bg-blue-500',
    'Project Manager': 'bg-violet-500',
    'Developer': 'bg-orange-500',
    'HR Manager': 'bg-pink-500',
    'Finance Officer': 'bg-emerald-500',
    'Client': 'bg-teal-500',
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/95 backdrop-blur-sm"
      style={{ boxShadow: '0 1px 0 rgba(9,9,11,0.06)' }}>
      <div className="flex h-[60px] items-center justify-between px-3 sm:px-6 lg:px-8">

        {/* Brand */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-zinc-950 shadow-sm shrink-0">
              <Layers className="h-4 w-4 text-white" strokeWidth={1.75} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[14px] sm:text-[15px] font-semibold tracking-[-0.03em] text-zinc-950 whitespace-nowrap">SMARTINDIA</span>
              <span className={`hidden sm:inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide border whitespace-nowrap ${
                currentRole === 'Client'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-zinc-100 text-zinc-600 border-zinc-200'
              }`}>
                {currentRole === 'Client' ? 'Client Portal' : 'Enterprise CRM'}
              </span>
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-2 pl-5 border-l border-zinc-200 text-[11px] text-zinc-500">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
            </span>
            <span>HQ: <strong className="text-zinc-800 font-medium">Mumbai</strong></span>
            <span className="text-zinc-300">·</span>
            <span className="text-emerald-600 font-medium">All Systems Go</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">

          {currentRole !== 'Client' && (
            <>
              <button onClick={simulateIncomingLead}
                className="group hidden xl:inline-flex items-center gap-1.5 rounded-[7px] border border-zinc-200 bg-white hover:bg-zinc-50 px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-600 transition-colors"
                title="Inject test lead">
                <Zap className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 transition-colors" strokeWidth={2} />
                Test Lead
              </button>

              <button onClick={toggleCheckIn}
                className={`hidden md:inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1.5 text-[11.5px] font-medium border transition-colors ${
                  todayCheckedIn
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                }`}>
                {todayCheckedIn
                  ? <><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2} /><span>09:05</span></>
                  : <><Clock className="h-3.5 w-3.5 text-amber-600" strokeWidth={2} /><span>Check In</span></>}
              </button>
            </>
          )}

          {/* Role indicator / switcher (Locked for Client role) */}
          {currentRole === 'Client' ? (
            <div className="flex items-center gap-1.5 sm:gap-2 rounded-[7px] border border-blue-200 bg-blue-50/80 px-2.5 py-1.5 text-[11px] sm:text-[11.5px] font-medium text-blue-900 whitespace-nowrap">
              <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0" />
              <span className="font-semibold">Client Portal</span>
            </div>
          ) : (
            <div className="relative shrink-0">
              <button onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center gap-1.5 sm:gap-2 rounded-[7px] border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 px-2 sm:pl-2.5 sm:pr-2 py-1.5 text-[11px] sm:text-[11.5px] font-medium text-zinc-700 transition-colors whitespace-nowrap">
                <span className={`h-2 w-2 rounded-full shrink-0 ${roleColors[currentRole] || 'bg-zinc-400'}`} />
                <span className="font-semibold text-zinc-900 truncate max-w-[80px] sm:max-w-none">{currentRole}</span>
                <ChevronDown className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 ${showRoleMenu ? 'rotate-180' : ''}`} strokeWidth={2} />
              </button>
              {showRoleMenu && (
                <div className="absolute right-0 mt-1.5 w-52 rounded-xl border border-zinc-200 bg-white py-1.5 z-50"
                  style={{ boxShadow: '0 8px 24px -4px rgba(9,9,11,0.12), 0 2px 8px -2px rgba(9,9,11,0.08)' }}
                  onMouseLeave={() => setShowRoleMenu(false)}>
                  <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-400 border-b border-zinc-100 mb-1">
                    Switch Role
                  </div>
                  {roles.map((r) => (
                    <button key={r} onClick={() => { 
                      setCurrentRole(r); 
                      setShowRoleMenu(false); 
                      showToast(`Switched to ${r} view`); 
                      if (r === 'Client') {
                        setActiveTab('client-portal');
                      }
                    }}
                      className={`flex w-full items-center gap-2.5 px-3 py-2 text-[12px] font-medium transition-colors ${
                        currentRole === r ? 'text-zinc-900 bg-zinc-50' : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                      }`}>
                      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${roleColors[r] || 'bg-zinc-300'}`} />
                      <span className="flex-1 text-left">{r}</span>
                      {currentRole === r && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" strokeWidth={2} />}
                    </button>
                  ))}
                  <div className="border-t border-zinc-100 mt-1 pt-1">
                    <button 
                      onClick={() => {
                        setShowRoleMenu(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 px-3 py-2 text-[12px] font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                      <span className="flex-1 text-left">Sign Out Session</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Notifications */}
          <div className="relative">
            <button onClick={() => setShowNotifications(!showNotifications)}
              className="relative flex h-8 w-8 items-center justify-center rounded-[7px] border border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-colors">
              <Bell className="h-4 w-4" strokeWidth={1.75} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            {showNotifications && (
              <div className="absolute right-0 mt-1.5 w-80 sm:w-96 rounded-xl border border-zinc-200 bg-white z-50 overflow-hidden"
                style={{ boxShadow: '0 8px 24px -4px rgba(9,9,11,0.12)' }}
                onMouseLeave={() => setShowNotifications(false)}>
                <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-zinc-900">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-rose-50 border border-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600">{unreadCount} new</span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button onClick={clearAllNotifications} className="text-[11px] text-zinc-500 hover:text-zinc-800 font-medium">Mark all read</button>
                  )}
                </div>
                <div className="max-h-[320px] overflow-y-auto divide-y divide-zinc-50">
                  {notifications.map((n) => (
                    <div key={n.id} onClick={() => { markNotificationRead(n.id); if (n.actionTargetTab) setActiveTab(n.actionTargetTab); setShowNotifications(false); }}
                      className={`group px-4 py-3 transition-colors cursor-pointer ${n.read ? 'bg-white' : 'bg-zinc-50/60'} hover:bg-zinc-50`}>
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[12px] font-semibold text-zinc-900 leading-snug">{n.title}</span>
                        <span className="text-[10px] text-zinc-400 whitespace-nowrap font-medium shrink-0">{n.timestamp}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-zinc-500 leading-relaxed">{n.description}</p>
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

          <button onClick={() => setIsSettingsOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-[7px] border border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-colors">
            <Settings className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <div className="flex items-center gap-2.5 pl-2 ml-1 border-l border-zinc-200">
            <img 
              src={currentRole === 'Client' ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' : currentUser.avatar} 
              alt={currentRole === 'Client' ? 'Rajesh K. Singhania' : currentUser.name} 
              className="h-7 w-7 rounded-full object-cover ring-1 ring-zinc-200" 
              onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'; }}
            />
            <div className="hidden lg:block">
              <p className="text-[12px] font-semibold text-zinc-900 leading-none">
                {currentRole === 'Client' ? 'Rajesh K. Singhania' : currentUser.name}
              </p>
              <p className="text-[10px] text-zinc-400 leading-none mt-0.5">
                {currentRole === 'Client' ? 'Client Stakeholder' : currentUser.designation}
              </p>
            </div>
          </div>

          <button 
            onClick={logout}
            title="Log out session"
            className="flex items-center gap-1.5 h-8 px-2 sm:px-2.5 rounded-[7px] border border-zinc-200 bg-white text-zinc-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/60 transition-colors text-[11.5px] font-medium"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span className="hidden sm:inline">Logout</span>
          </button>

        </div>
      </div>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </header>
  );
};
