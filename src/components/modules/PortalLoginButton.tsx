import React, { useState } from 'react';
import { api } from '../../lib/api-client';
import { useCrm } from '../../context/CrmContext';

interface Login {
  email: string;
  setupLink: string;
  emailSent: boolean;
}

/** Admin control that gives a client their portal login. */
export const PortalLoginButton: React.FC<{ clientId: string; hasLogin?: boolean }> = ({ clientId, hasLogin }) => {
  const { currentRole, showToast } = useCrm();
  const [login, setLogin] = useState<Login>();
  const [busy, setBusy] = useState(false);
  if (currentRole !== 'Super Admin') return null;

  const create = async () => {
    setBusy(true);
    try {
      setLogin(await api<Login>(`/api/clients/${clientId}/portal`, 'POST', {}));
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not create the login');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <button onClick={create} disabled={busy} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50">
        {hasLogin || login ? 'New password link' : 'Create portal login'}
      </button>
      {login && (
        <div className="space-y-1 rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-[11px] text-slate-700">
          <p>
            Login: <strong>{login.email}</strong>. {login.emailSent ? 'The link was emailed.' : 'Copy this link and send it to the client.'} Valid 24 hours.
          </p>
          <input readOnly aria-label="Password setup link" value={login.setupLink} onFocus={(e) => e.target.select()} className="w-full rounded border border-slate-200 bg-white px-2 py-1 font-mono" />
        </div>
      )}
    </div>
  );
};
