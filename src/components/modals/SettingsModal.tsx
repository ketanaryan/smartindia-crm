import React, { useState, useEffect } from 'react';
import { X, Settings, CheckCircle2, UserPlus, KeyRound, Copy, Users } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { useCompany } from '../../lib/use-company';

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  department?: string;
  designation?: string;
  createdAt?: string;
}

const generateStrongPassword = () => {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$!%';
  const all = upper + lower + digits + symbols;
  let pw =
    upper[Math.floor(Math.random() * upper.length)] +
    lower[Math.floor(Math.random() * lower.length)] +
    digits[Math.floor(Math.random() * digits.length)] +
    symbols[Math.floor(Math.random() * symbols.length)];
  for (let i = 0; i < 8; i++) {
    pw += all[Math.floor(Math.random() * all.length)];
  }
  return pw;
};

export const SettingsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const { showToast, currentRole } = useCrm();

  const [activeTab, setActiveTab] = useState<'users' | 'entity' | 'diagnostics'>(
    currentRole === 'Super Admin' ? 'users' : 'entity'
  );
  const [usersList, setUsersList] = useState<ManagedUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('Sales Lead');
  const [newDept, setNewDept] = useState('Enterprise Sales');
  const [newPassword, setNewPassword] = useState(() => generateStrongPassword());
  const [creatingUser, setCreatingUser] = useState(false);
  const [lastIssuedCreds, setLastIssuedCreds] = useState<{ name: string; email: string; password: string; role: string } | null>(null);
  const [health, setHealth] = useState('');
  const company = useCompany();

  const loadUsers = async () => {
    if (currentRole !== 'Super Admin') return;
    setLoadingUsers(true);
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (res.ok && data.success) {
        setUsersList(data.data || []);
      }
    } catch {
      // silent
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'users' && currentRole === 'Super Admin') {
      loadUsers();
    }
  }, [isOpen, activeTab, currentRole]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim() || newPassword.length < 10) return;
    setCreatingUser(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          email: newEmail.trim(),
          password: newPassword,
          role: newRole,
          department: newDept.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to create user');
      } else {
        setLastIssuedCreds({
          name: newName.trim(),
          email: newEmail.trim().toLowerCase(),
          password: newPassword,
          role: newRole,
        });
        setNewName('');
        setNewEmail('');
        setNewPassword(generateStrongPassword());
        showToast(
          data.data.emailSent
            ? `Account created & credentials emailed to ${data.data.email}`
            : `Account created for ${data.data.email} (copy credentials below)`
        );
        loadUsers();
      }
    } catch {
      showToast('Error creating user');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleResetPassword = async (user: ManagedUser) => {
    const tempPw = generateStrongPassword();
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: tempPw }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLastIssuedCreds({
          name: user.name,
          email: user.email,
          password: tempPw,
          role: user.role,
        });
        showToast(
          data.data.emailSent
            ? `Password reset & emailed to ${user.email}`
            : `Password reset for ${user.email} (copy credentials below)`
        );
      } else {
        showToast(data.error || 'Failed to reset password');
      }
    } catch {
      showToast('Error resetting password');
    }
  };

  const copyCreds = (creds: { name: string; email: string; password: string; role: string }) => {
    const text = `SMARTINDIA CRM Login\nName: ${creds.name}\nRole: ${creds.role}\nURL: ${typeof window !== 'undefined' ? window.location.origin : 'https://crm.smartindia.store'}\nEmail: ${creds.email}\nPassword: ${creds.password}`;
    navigator.clipboard?.writeText(text);
    showToast('Credentials copied to clipboard');
  };

  if (!isOpen) return null;

  const checkHealth = async () => {
    setHealth('Checking…');
    try {
      const res = await fetch('/api/health');
      setHealth(res.ok ? 'Application and database are reachable.' : 'Database is not reachable.');
    } catch {
      setHealth('Server is not reachable.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Administration & Settings</h3>
              <p className="text-xs text-slate-500">User accounts, company details and system health</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 px-6 bg-white shrink-0 overflow-x-auto no-scrollbar">
          {[
            ...(currentRole === 'Super Admin' ? [{ key: 'users', label: 'Users & Access' }] : []),
            { key: 'entity', label: 'Company & GSTIN' },
            { key: 'diagnostics', label: 'System Health' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-3 px-3 text-xs font-bold transition-all border-b-2 whitespace-nowrap ${
                activeTab === tab.key
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">

          {/* Tab 0: Admin User & Credential Provisioning */}
          {activeTab === 'users' && currentRole === 'Super Admin' && (
            <div className="space-y-5">
              {lastIssuedCreds && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Ready-to-Share Login Credentials ({lastIssuedCreds.role})
                    </span>
                    <button
                      type="button"
                      onClick={() => copyCreds(lastIssuedCreds)}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-700 hover:bg-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-white whitespace-nowrap"
                    >
                      <Copy className="h-3 w-3" />
                      Copy Credentials
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono bg-white border border-emerald-200 rounded-lg p-2.5">
                    <div><span className="text-slate-500">Email:</span> <strong className="text-slate-900">{lastIssuedCreds.email}</strong></div>
                    <div><span className="text-slate-500">Password:</span> <strong className="text-slate-900">{lastIssuedCreds.password}</strong></div>
                  </div>
                </div>
              )}

              <form onSubmit={handleCreateUser} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider">
                  <UserPlus className="h-4 w-4 text-slate-700" />
                  Provision New Staff / Client Account
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <input
                    type="text"
                    required
                    placeholder="Full Name (e.g. Rahul Verma)"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Work Email (e.g. rahul@smartindia.store)"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900"
                  />
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900"
                  >
                    <option value="Sales Lead">Sales Lead</option>
                    <option value="Project Manager">Project Manager</option>
                    <option value="Developer">Developer</option>
                    <option value="HR Manager">HR Manager</option>
                    <option value="Finance Officer">Finance Officer</option>
                    <option value="Client">Client Portal</option>
                    <option value="Super Admin">Super Admin</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Department (e.g. Enterprise Sales)"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <input
                    type="text"
                    required
                    minLength={10}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Password (10+ letters and numbers)"
                    className="flex-1 min-w-[180px] rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setNewPassword(generateStrongPassword())}
                    className="rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap"
                  >
                    Generate Password
                  </button>
                  <button
                    type="submit"
                    disabled={creatingUser}
                    className="rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-50 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
                  >
                    {creatingUser ? 'Creating...' : 'Create User'}
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    Active CRM Accounts ({usersList.length})
                  </h4>
                  {loadingUsers && <span className="text-[11px] text-slate-400">Loading...</span>}
                </div>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white max-h-56 overflow-y-auto">
                  {usersList.map((u) => (
                    <div key={u.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{u.name}</p>
                        <p className="text-[11px] text-slate-500 font-mono truncate">{u.email}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                          {u.role}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleResetPassword(u)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 px-2 py-1 text-[10.5px] font-semibold text-slate-700 whitespace-nowrap"
                          title="Generate a new password for this user"
                        >
                          <KeyRound className="h-3 w-3" />
                          Reset PW
                        </button>
                      </div>
                    </div>
                  ))}
                  {!loadingUsers && usersList.length === 0 && (
                    <div className="p-4 text-center text-xs text-slate-400">
                      No accounts found.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'entity' && (
            <div className="space-y-3 text-xs">
              <p className="text-slate-500">Printed on invoices. Set these with the COMPANY_* variables on the server.</p>
              {[
                ['Name', company?.name],
                ['Address', company?.address],
                ['GSTIN', company?.gstin],
                ['PAN', company?.pan],
                ['Bank', company?.bankName],
                ['Account number', company?.bankAccount],
                ['IFSC', company?.bankIfsc]
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-900 text-right">{value || 'Not set'}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'diagnostics' && (
            <div className="space-y-3 text-xs">
              <button onClick={checkHealth} className="rounded-lg bg-slate-900 px-3.5 py-2 font-bold text-white">
                Check system health
              </button>
              {health && <p className="text-slate-700">{health}</p>}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
