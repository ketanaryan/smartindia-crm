import React, { useState } from 'react';
import { 
  Building2, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Download, 
  MessageSquare, 
  ReceiptIndianRupee, 
  Send, 
  ShieldCheck, 
  ExternalLink,
  ChevronRight,
  Phone,
  Mail,
  FileCheck
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { ClientWorkPanel } from './ClientWorkPanel';

export const ClientPortalModule: React.FC = () => {
  const { 
    projects, 
    invoices, 
    clients, 
    approveClientMilestone, 
    setPreviewDoc,
    chatMessages,
    sendMessage,
    currentUser,
    currentRole,
    setActiveTab
  } = useCrm();

  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [activeSubTab, setActiveSubTab] = useState<'deliverables' | 'invoices' | 'chat'>('deliverables');
  const [chatInput, setChatInput] = useState('');

  // The API only returns a client user's own account; staff can pick which one to preview.
  const currentClient = clients.find((c) => c.id === selectedClientId) || clients[0];

  const clientProjects = projects.filter((p) => p.clientCompany === currentClient?.companyName);
  const activeProject = clientProjects[0];
  const clientInvoices = invoices.filter((i) => i.clientCompany === currentClient?.companyName);
  const clientMessages = chatMessages.filter((m) => m.channel === 'client' && m.projectId === activeProject?.id);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendMessage('client', chatInput.trim(), activeProject?.id);
    setChatInput('');
  };

  if (!currentClient) {
    return (
      <div className="ent-card p-8 text-center text-xs text-slate-500">
        {currentRole === 'Client'
          ? 'Your account is not linked to a client record yet. Please contact your account manager.'
          : 'No clients yet. Convert a won lead or onboard a client first.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Client Portal Executive Welcome Header */}
      <div className="ent-card p-6 border-slate-200 bg-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm shrink-0">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200 uppercase tracking-wider">
                  Client Self-Service Portal
                </span>
                <span className="text-xs text-slate-400 font-mono">ID: {currentClient?.id}</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
                {currentClient?.companyName}
              </h1>
              <p className="text-xs text-slate-500">
                Primary SPOC: <strong className="text-slate-800">{currentClient?.clientSpoc}</strong> • GSTIN: <span className="font-mono text-slate-800">{currentClient?.gstin}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Account Switcher for Internal Staff Demo/Testing Only */}
            {currentRole !== 'Client' && (
              <select
                value={currentClient.id}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-hidden"
                title="Switch Client Account Preview"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    Client: {c.companyName}
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={() => (currentRole === 'Client' ? setActiveTab('chat') : setActiveSubTab('chat'))}
              className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-2xs transition-colors"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Chat with your team</span>
            </button>
          </div>
        </div>

        {/* Quick KPI Bar for Client */}
        <div className="mt-6 pt-4 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Contract Value</span>
            <p className="num-mono text-lg font-extrabold text-slate-900 mt-0.5">
              ₹{((currentClient.totalContractValue) / 100000).toFixed(2)}L
            </p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Delivery Progress</span>
            <p className="num-mono text-lg font-extrabold text-emerald-700 mt-0.5">
              {activeProject?.progress || 0}% Complete
            </p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Invoiced Total</span>
            <p className="num-mono text-lg font-extrabold text-slate-900 mt-0.5">
              ₹{(clientInvoices.reduce((acc, i) => acc + i.total, 0) / 100000).toFixed(2)}L
            </p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Account Manager</span>
            <p className="text-xs font-bold text-slate-800 mt-1">
              {currentClient.accountManager || 'Not assigned'}
            </p>
          </div>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        {[
          { key: 'deliverables', label: 'Active Milestones & Deliverables', count: activeProject?.milestones.length || 0 },
          { key: 'invoices', label: 'Tax Invoices & Billing', count: clientInvoices.length },
          { key: 'chat', label: 'Direct Project Messenger', count: clientMessages.length }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveSubTab(tab.key as any)}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold transition-all border-b-2 ${
              activeSubTab === tab.key
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>{tab.label}</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-600">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* View 1: Deliverables & Milestone Sign-Offs */}
      {activeSubTab === 'deliverables' && (
        <div className="space-y-4">
          {activeProject && <ClientWorkPanel project={activeProject} />}
          <div className="ent-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  {activeProject ? `Project: ${activeProject.title}` : 'No project yet'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Target Handover: <strong className="font-mono text-slate-800">{activeProject?.targetDate}</strong> • Health: <span className="font-semibold text-emerald-700">{activeProject?.health}</span>
                </p>
              </div>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-mono font-bold text-slate-800 border border-slate-200">
                {activeProject?.progress}% Delivered
              </span>
            </div>

            <div className="space-y-3">
              {activeProject?.milestones.map((milestone, idx) => (
                <div
                  key={milestone.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-slate-400">0{idx + 1}</span>
                      <h4 className="text-xs font-bold text-slate-900">{milestone.title}</h4>
                      <span
                        className={`rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider border ${
                          milestone.status === 'Paid'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : milestone.status === 'Delivered'
                            ? 'border-blue-200 bg-blue-50 text-blue-800'
                            : milestone.status === 'In Progress'
                            ? 'border-amber-200 bg-amber-50 text-amber-800'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {milestone.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Amount: <strong className="num-mono text-slate-900">₹{milestone.amount.toLocaleString('en-IN')}</strong> • Target Due: <span className="font-mono">{milestone.dueDate}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {milestone.status === 'In Progress' && (
                      <button
                        onClick={() => approveClientMilestone(activeProject!.id, milestone.id)}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors"
                        title="Sign off on this deliverable"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Sign-Off & Approve</span>
                      </button>
                    )}
                    {milestone.status === 'Delivered' && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Client Approved</span>
                      </span>
                    )}
                    {milestone.status === 'Paid' && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                        <FileCheck className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Settled & Closed</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* View 2: Tax Invoices & Payment Ledger */}
      {activeSubTab === 'invoices' && (
        <div className="ent-card overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Official GST Tax Invoices & Payment Ledger
              </h3>
              <p className="text-[11px] text-slate-500">
                GSTIN: {currentClient?.gstin} • HSN/SAC 998314 compliant
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Invoice #</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Billing Type</th>
                  <th className="py-2.5 px-3 text-right">Total Amount</th>
                  <th className="py-2.5 px-3 text-right">Paid</th>
                  <th className="py-2.5 px-3 text-right">Balance Due</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {clientInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 text-center text-slate-400">
                      No invoices currently issued for this account.
                    </td>
                  </tr>
                ) : (
                  clientInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                      <td className="py-3 px-3 font-mono">{inv.date}</td>
                      <td className="py-3 px-3">{inv.billingType}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold">₹{inv.total.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 text-right font-mono text-emerald-700">₹{inv.amountPaid.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 text-right font-mono text-rose-700 font-bold">₹{inv.balanceDue.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 text-right">
                        <span
                          className={`rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider border ${
                            inv.status === 'Paid'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : inv.status === 'Overdue'
                              ? 'border-rose-200 bg-rose-50 text-rose-800'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setPreviewDoc({ type: 'invoice', data: inv })}
                          className="flex items-center gap-1 text-[11px] font-semibold text-slate-900 hover:text-blue-600 ml-auto"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>PDF Tax Invoice</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View 4: Direct Project Messenger */}
      {activeSubTab === 'chat' && (
        <div className="ent-card p-5 space-y-4">
          <div className="pb-3 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Direct Project Communication Channel
              </h3>
              <p className="text-[11px] text-slate-500">
                Encrypted client channel with Project Manager ({currentClient?.accountManager}) & Lead Engineers.
              </p>
            </div>
            <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
          </div>

          <div className="max-h-80 overflow-y-auto space-y-3 pr-2">
            {clientMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 text-xs ${
                  msg.senderName === currentUser.name
                    ? 'flex-row-reverse text-right'
                    : 'text-left'
                }`}
              >
                <img
                  src={msg.senderAvatar}
                  alt={msg.senderName}
                  className="h-8 w-8 rounded-full object-cover border border-slate-200 shrink-0"
                />
                <div
                  className={`rounded-xl p-3 max-w-[80%] ${
                    msg.senderName === currentUser.name
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-900 border border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 pb-1 font-bold text-[10px] text-slate-400">
                    <span>{msg.senderName}</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <p className="leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="flex gap-2 pt-2 border-t border-slate-200">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Send message to Project Manager..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden"
            />
            <button
              type="submit"
              disabled={!activeProject}
              className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}

    </div>
  );
};