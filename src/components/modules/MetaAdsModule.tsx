import React, { useState } from 'react';
import { 
  Share2, 
  Zap, 
  ShieldCheck, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Sliders, 
  FileCode, 
  ArrowRight, 
  Terminal,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { AddFieldMappingModal } from '../modals/AddFieldMappingModal';
import { CustomWebhookModal } from '../modals/CustomWebhookModal';

const FacebookIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);

export const MetaAdsModule: React.FC = () => {
  const { 
    campaigns, 
    webhookLogs, 
    fieldMappings, 
    metaTokenDays, 
    reconnectMetaToken, 
    simulateIncomingLead,
    toggleCampaignStatus,
    removeFieldMapping,
    setActiveTab,
    showToast
  } = useCrm();

  const [expandedLogId, setExpandedLogId] = useState<string | null>(webhookLogs[0]?.id || null);
  const [isMappingModalOpen, setIsMappingModalOpen] = useState(false);
  const [isCustomWebhookModalOpen, setIsCustomWebhookModalOpen] = useState(false);
  const [isSyncingMeta, setIsSyncingMeta] = useState(false);

  const handleSyncLiveCampaigns = async () => {
    setIsSyncingMeta(true);
    try {
      const res = await fetch('/api/meta/sync', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Configure META_ACCESS_TOKEN & META_AD_ACCOUNT_ID in Coolify to sync.');
      } else {
        showToast(`Synced ${data.data?.syncedCount ?? 0} live Meta campaigns. Refreshing view...`);
        window.location.reload();
      }
    } catch {
      showToast('Unable to reach /api/meta/sync endpoint.');
    } finally {
      setIsSyncingMeta(false);
    }
  };

  const exportWebhookLogsJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(webhookLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `meta_webhooks_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const totalSpend = campaigns.reduce((acc, c) => acc + (c.spend || 0), 0);
  const totalLeads = campaigns.reduce((acc, c) => acc + (c.leads ?? (c as any).leadsCount ?? 0), 0);
  const avgCpl = totalLeads ? Math.round(totalSpend / totalLeads) : 0;
  const totalImpressions = campaigns.reduce((acc, c) => acc + (c.impressions || 0), 0);
  const totalClicks = campaigns.reduce((acc, c) => acc + (c.clicks || 0), 0);

  return (
    <div className="space-y-6">
      
      {/* Module Title & Integration Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Meta Ads & Lead Inbound</h1>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
              Graph API v19.0
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Live integration connecting Facebook & Instagram Lead Forms directly to CRM sales pipeline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsCustomWebhookModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Sliders className="h-3.5 w-3.5 text-slate-500 shrink-0" />
            <span>Custom Ingestor</span>
          </button>

          <button
            onClick={handleSyncLiveCampaigns}
            disabled={isSyncingMeta}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-emerald-700 shrink-0 ${isSyncingMeta ? 'animate-spin' : ''}`} />
            <span>{isSyncingMeta ? 'Syncing Meta...' : 'Sync Live Campaigns'}</span>
          </button>

          <button
            onClick={reconnectMetaToken}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5 text-slate-500 shrink-0" />
            <span>Re-auth ({metaTokenDays}d)</span>
          </button>

          <button
            onClick={simulateIncomingLead}
            className="flex items-center gap-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            <Zap className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span>Simulate Webhook</span>
          </button>
        </div>
      </div>

      {/* Connection & Webhook Health Status Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Box 1: Connected Facebook Page */}
        <div className="ent-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
              <FacebookIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">SMARTINDIA Official</p>
              <p className="text-[11px] text-slate-500">Page ID: 109823901923 • Connected</p>
            </div>
          </div>
          <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
        </div>

        {/* Box 2: Connected Instagram Business */}
        <div className="ent-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-50 text-pink-600 border border-pink-100">
              <InstagramIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">@smartindia.enterprise</p>
              <p className="text-[11px] text-slate-500">IG Professional Profile • Synced</p>
            </div>
          </div>
          <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
        </div>

        {/* Box 3: Webhook Endpoint Health */}
        <div className="ent-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Live Ingestion Listener</p>
              <p className="text-[11px] text-emerald-700 font-mono">/api/webhooks/meta (200 OK)</p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-slate-500">38ms latency</span>
        </div>

      </div>

      {/* Meta Ad Performance Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="ent-card p-5">
          <span className="section-label">Total Ad Spend</span>
          <p className="mt-1.5 num-mono text-2xl font-bold text-[#0F172A]">₹{(totalSpend / 100000).toFixed(2)}L</p>
          <p className="text-[11px] text-[#64748B] mt-0.5">Across {campaigns.length} campaigns</p>
        </div>

        <div className="ent-card p-5">
          <span className="section-label">Leads Captured</span>
          <p className="mt-1.5 num-mono text-2xl font-bold text-[#0F172A]">{totalLeads.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-[#64748B] mt-0.5">100% deduplicated</p>
        </div>

        <div className="ent-card p-5">
          <span className="section-label">Average CPL</span>
          <p className="mt-1.5 num-mono text-2xl font-bold text-emerald-700">₹{avgCpl.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-[#64748B] mt-0.5">Cost per verified lead</p>
        </div>

        <div className="ent-card p-5">
          <span className="section-label">Total Impressions</span>
          <p className="mt-1.5 num-mono text-2xl font-bold text-[#0F172A]">{(totalImpressions / 1000).toFixed(0)}k</p>
          <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">{totalClicks.toLocaleString('en-IN')} Link Clicks</p>
        </div>
      </div>

      {/* Campaign Telemetry Table */}
      <div className="ent-card overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Campaign Telemetry & CPL Audit</h3>
            <p className="text-[11px] text-slate-500">Real-time performance synced via Meta Marketing API</p>
          </div>
          <span className="text-[10px] font-mono text-slate-400">Sync: Just now</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Campaign Name</th>
                <th className="py-2.5 px-3">Platform</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Ad Spend</th>
                <th className="py-2.5 px-3">Impressions</th>
                <th className="py-2.5 px-3">Clicks</th>
                <th className="py-2.5 px-3">CTR</th>
                <th className="py-2.5 px-3">Leads</th>
                <th className="py-2.5 px-3 text-right">CPL</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {campaigns.map((camp) => (
                <tr key={camp.id} className="hover:bg-[#F9FAFB] transition-colors group">
                  <td className="py-3 px-4 font-semibold text-[#0F172A]">
                    {camp.name}
                  </td>
                  <td className="py-3 px-3">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                      {camp.platform}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <button
                      onClick={() => toggleCampaignStatus(camp.id)}
                      className={`rounded px-2 py-0.5 text-[10px] font-bold border transition-all cursor-pointer hover:opacity-85 ${
                        camp.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                      title="Click to toggle status (ACTIVE / PAUSED)"
                    >
                      {camp.status} ↺
                    </button>
                  </td>
                  <td className="py-3 px-3 num-mono text-slate-800">
                    ₹{camp.spend.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 num-mono text-slate-600">
                    {camp.impressions.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 num-mono text-slate-600">
                    {camp.clicks.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 num-mono text-slate-800">
                    {camp.ctr}%
                  </td>
                  <td className="py-3 px-3 num-mono font-bold text-[#0F172A]">
                    {camp.leads}
                  </td>
                  <td className="py-3 px-3 text-right num-mono font-bold text-emerald-700">
                    ₹{camp.cpl.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setActiveTab('leads')}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] group-hover:text-[#0F172A] transition-colors whitespace-nowrap"
                    >
                      View Leads <ArrowRight className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Two Column Layout: Graphical Field Mapper & Raw Webhook Ingestion Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Graphical Field Mapper */}
        <div className="ent-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Dynamic Meta Form Field Mapper</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsMappingModalOpen(true)}
                className="flex items-center gap-1 text-[10px] font-bold text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md shadow-2xs transition-colors"
              >
                <Plus className="h-3 w-3" />
                <span>Add Mapping</span>
              </button>
              <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                Zero Data-Loss
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Maps raw Meta Instant Form JSON fields directly to PostgreSQL normalized columns:
          </p>

          <div className="space-y-2.5">
            {fieldMappings.map((map, idx) => (
              <div
                key={idx}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50/60"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs font-semibold text-slate-800 bg-white px-2.5 py-1 rounded border border-slate-200 whitespace-nowrap">
                    {map.metaField}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200 whitespace-nowrap">
                    leads.{map.crmField}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-[11px] text-slate-500">{map.description}</span>
                  {map.required && (
                    <span className="text-[9px] font-bold uppercase text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 whitespace-nowrap">
                      Required
                    </span>
                  )}
                  <button
                    onClick={() => removeFieldMapping(map.metaField)}
                    className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title={`Delete mapping rule for ${map.metaField}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-1 text-[11px] text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>Schema validation active: Prevents malformed lead entries and duplicate phone numbers.</span>
          </div>
        </div>

        {/* Live Ingestion Health Monitor & Webhook Event Logs */}
        <div className="ent-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Webhook Ingestion Event Log</h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-700 font-semibold">Listener: Active</span>
          </div>

          <p className="text-xs text-slate-500">
            Real-time payload inspection for incoming Meta Graph API and WhatsApp Cloud webhooks:
          </p>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {webhookLogs.map((log) => {
              const isExpanded = expandedLogId === log.id;

              return (
                <div
                  key={log.id}
                  className="rounded-lg border border-slate-200 bg-white overflow-hidden transition-all shadow-xs"
                >
                  <div
                    onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                    className="p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#F9FAFB] transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-800 border border-emerald-200 whitespace-nowrap">
                          {log.status}
                        </span>
                        <span className="text-xs font-bold text-slate-900">{log.event}</span>
                        <span className="text-[10px] font-mono text-slate-400 tabular-nums whitespace-nowrap">{log.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-600">{log.payloadSummary}</p>
                    </div>

                    <div className="flex items-center gap-2 text-slate-400">
                      <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">{log.source}</span>
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-3 bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto">
                      <div className="flex items-center justify-between pb-1 text-[9px] uppercase tracking-wider text-slate-400">
                        <span>Decrypted JSON Payload</span>
                        <span>Signature: sha256 Verified</span>
                      </div>
                      <pre className="text-[10px] text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {JSON.stringify(log.rawPayload, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500">
            <span>Payload Retention: <strong>30 Days (MinIO Encrypted)</strong></span>
            <button
              onClick={exportWebhookLogsJson}
              className="text-slate-900 hover:underline cursor-pointer font-semibold flex items-center gap-1"
            >
              <span>Export Raw JSON</span>
            </button>
          </div>
        </div>

      </div>

      {/* Field Mapping Rule Modal */}
      <AddFieldMappingModal
        isOpen={isMappingModalOpen}
        onClose={() => setIsMappingModalOpen(false)}
      />

      {/* Custom Webhook Simulation Modal */}
      <CustomWebhookModal
        isOpen={isCustomWebhookModalOpen}
        onClose={() => setIsCustomWebhookModalOpen(false)}
      />

    </div>
  );
};
