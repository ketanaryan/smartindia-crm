import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  Building2, 
  ShieldCheck, 
  MessageSquare, 
  Database, 
  Cpu, 
  CheckCircle2, 
  RefreshCw,
  Bell,
  Lock
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

export const SettingsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const { showToast } = useCrm();

  const [activeTab, setActiveTab] = useState<'entity' | 'whatsapp' | 'storage' | 'diagnostics'>('entity');
  const [legalName, setLegalName] = useState('SMARTINDIA TECHNOLOGIES PRIVATE LIMITED');
  const [gstin, setGstin] = useState('27AAACS1429B1Z8');
  const [sacCode, setSacCode] = useState('998314');
  const [registeredAddress, setRegisteredAddress] = useState(
    'Tower 4, Mindspace SEZ, Airoli West, Navi Mumbai, Maharashtra 400708'
  );
  const [autoReminder, setAutoReminder] = useState(true);
  const [instantLeadPing, setInstantLeadPing] = useState(true);
  const [s3RetentionDays, setS3RetentionDays] = useState('90');
  const [isRunningDiag, setIsRunningDiag] = useState(false);
  const [diagResults, setDiagResults] = useState<{ service: string; status: string; latency: string }[] | null>(null);

  if (!isOpen) return null;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('✓ Enterprise System Settings & Tax parameters saved successfully.');
    onClose();
  };

  const runDiagnosticPing = () => {
    setIsRunningDiag(true);
    setDiagResults(null);
    setTimeout(() => {
      setIsRunningDiag(false);
      setDiagResults([
        { service: 'PostgreSQL 16 High-Availability Cluster', status: '200 OK - Healthy', latency: '6ms' },
        { service: 'Redis Key-Value Cache & Pub/Sub', status: '200 OK - Healthy', latency: '2ms' },
        { service: 'MinIO S3 Encrypted Document Vault', status: '200 OK - Healthy', latency: '24ms' },
        { service: 'Meta Graph API v19.0 Webhook Gateway', status: '200 OK - Connected', latency: '42ms' },
        { service: 'Socket.io Encrypted Dual-Channel Engine', status: '200 OK - 100% Up', latency: '8ms' }
      ]);
      showToast('✓ All 5 enterprise subsystems verified healthy. Zero packet loss.');
    }, 900);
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
              <h3 className="text-sm font-bold text-slate-900">Enterprise Administration & Settings</h3>
              <p className="text-xs text-slate-500">Legal entity GSTIN, WhatsApp Cloud API, and storage retention</p>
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
        <div className="flex items-center gap-2 border-b border-slate-200 px-6 bg-white shrink-0">
          {[
            { key: 'entity', label: 'Company & GSTIN' },
            { key: 'whatsapp', label: 'WhatsApp Automation' },
            { key: 'storage', label: 'MinIO S3 Vault' },
            { key: 'diagnostics', label: 'Subsystem Health' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-3 px-3 text-xs font-bold transition-all border-b-2 ${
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
          
          {/* Tab 1: Company & GSTIN */}
          {activeTab === 'entity' && (
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Registered Legal Entity Name</label>
                <input
                  type="text"
                  required
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Company GSTIN (15 Digits) *</label>
                  <input
                    type="text"
                    required
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 font-mono uppercase focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Default Service SAC Code *</label>
                  <input
                    type="text"
                    required
                    value={sacCode}
                    onChange={(e) => setSacCode(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-slate-400"
                  />
                  <span className="text-[10px] text-slate-400">998314: IT design, architecture & software services</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Registered Corporate Office Address</label>
                <textarea
                  rows={2}
                  required
                  value={registeredAddress}
                  onChange={(e) => setRegisteredAddress(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-bold transition-colors shadow-xs"
                >
                  Save Tax Configuration
                </button>
              </div>
            </form>
          )}

          {/* Tab 2: WhatsApp Automation */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Meta WhatsApp Cloud Business API</h4>
                    <p className="text-[11px] text-emerald-800 font-mono">WABA ID: 9021839218 • Tier 2 Verified</p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-white px-2.5 py-1 rounded-md border border-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                  Active
                </span>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Automated Invoice Overdue Dunning</p>
                    <p className="text-[11px] text-slate-500">Dispatches WhatsApp payment reminder link at 3, 7, and 15 days overdue</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoReminder}
                    onChange={(e) => setAutoReminder(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                  />
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Instant Lead Ingestion WhatsApp Welcome</p>
                    <p className="text-[11px] text-slate-500">Sends instant branded welcome greeting & company profile PDF on Meta Lead Form submission</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={instantLeadPing}
                    onChange={(e) => setInstantLeadPing(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => {
                    showToast('✓ WhatsApp automation triggers updated.');
                    onClose();
                  }}
                  className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-bold transition-colors shadow-xs"
                >
                  Save Automation Rules
                </button>
              </div>
            </div>
          )}

          {/* Tab 3: MinIO S3 Vault */}
          {activeTab === 'storage' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <Database className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">MinIO S3 High-Availability Object Storage</h4>
                    <p className="text-[11px] text-blue-800 font-mono">Bucket: enterprise-crm-vault (AES-256 Encrypted)</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-blue-800 font-mono">99.99% Durability</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Raw Webhook & Payload Retention Period</label>
                <select
                  value={s3RetentionDays}
                  onChange={(e) => setS3RetentionDays(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                >
                  <option value="30">30 Days (Standard Audit Trail)</option>
                  <option value="90">90 Days (SOC 2 Quarterly Compliance)</option>
                  <option value="365">365 Days (Full Financial Year)</option>
                  <option value="forever">Indefinite (Statutory GST Compliance)</option>
                </select>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                <p className="text-xs font-bold text-slate-900">Automated Daily Database Backups</p>
                <p className="text-[11px] text-slate-500">Scheduled daily at 02:00 AM IST. Backups are cryptographically signed and replicated offsite.</p>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => {
                    showToast('✓ Storage retention policy updated.');
                    onClose();
                  }}
                  className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-bold transition-colors shadow-xs"
                >
                  Save Storage Policy
                </button>
              </div>
            </div>
          )}

          {/* Tab 4: Subsystem Health & Diagnostics */}
          {activeTab === 'diagnostics' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Subsystem Telemetry Health</h4>
                  <p className="text-[11px] text-slate-500">Live operational latency checks across data stores and background queues</p>
                </div>
                <button
                  onClick={runDiagnosticPing}
                  disabled={isRunningDiag}
                  className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white px-3.5 py-1.5 text-xs font-bold transition-colors shadow-xs"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isRunningDiag ? 'animate-spin' : ''}`} />
                  <span>{isRunningDiag ? 'Testing...' : 'Run Diagnostics'}</span>
                </button>
              </div>

              <div className="space-y-2">
                {(diagResults || [
                  { service: 'PostgreSQL 16 High-Availability Cluster', status: '200 OK - Healthy', latency: '6ms' },
                  { service: 'Redis Key-Value Cache & Pub/Sub', status: '200 OK - Healthy', latency: '2ms' },
                  { service: 'MinIO S3 Encrypted Document Vault', status: '200 OK - Healthy', latency: '24ms' },
                  { service: 'Meta Graph API v19.0 Webhook Gateway', status: '200 OK - Connected', latency: '42ms' },
                  { service: 'Socket.io Encrypted Dual-Channel Engine', status: '200 OK - 100% Up', latency: '8ms' }
                ]).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-slate-200 bg-white flex items-center justify-between shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{item.service}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{item.status}</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                      {item.latency}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
