'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Bot, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { api } from '../../lib/api-client';

interface ServicePackage {
  id: string;
  name: string;
  description: string;
  price: number | null;
  billingNote: string | null;
  deliveryTime: string | null;
  features: string[];
  active: boolean;
}

interface Inquiry {
  key: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  needsHuman: boolean;
  updatedAt: string;
  lead: { name: string; company: string; stage: string; assignedToName: string | null } | null;
}

const EMPTY = { id: '', name: '', description: '', price: '', billingNote: '', deliveryTime: '', features: '', active: true };

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400';

export const AssistantModule: React.FC = () => {
  const { showToast, setActiveTab } = useCrm();
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [openKey, setOpenKey] = useState('');
  const [origin, setOrigin] = useState('');

  const load = useCallback(async () => {
    try {
      const [p, i] = await Promise.all([
        api<ServicePackage[]>('/api/packages'),
        api<{ aiEnabled: boolean; inquiries: Inquiry[] }>('/api/inquiries')
      ]);
      setPackages(p);
      setInquiries(i.inquiries);
      setAiEnabled(i.aiEnabled);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not load the assistant data');
    }
  }, [showToast]);

  useEffect(() => {
    setOrigin(window.location.origin);
    load();
  }, [load]);

  const run = async (request: () => Promise<unknown>, message: string) => {
    try {
      await request();
      showToast(message);
      setForm(null);
      await load();
    } catch (error) {
      showToast(`Not saved: ${error instanceof Error ? error.message : 'unknown error'}`);
    }
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    run(() => api(form.id ? `/api/packages/${form.id}` : '/api/packages', form.id ? 'PATCH' : 'POST', form), 'Package saved');
  };

  const embedCode = `<iframe src="${origin}/chat" title="Chat with us" style="width:380px;height:600px;border:0"></iframe>`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Bot className="h-6 w-6" /> AI Assistant
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            The website chatbot answers from the packages below and saves inquiries to the lead pipeline.
          </p>
        </div>
        <a href="/chat" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
          <ExternalLink className="h-4 w-4" /> Open chat page
        </a>
      </div>

      {!aiEnabled && (
        <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          No AI key is set on the server, so the chat uses built-in replies from your packages and company details. Add GEMINI_API_KEY, OPENAI_API_KEY or ANTHROPIC_API_KEY for smarter answers.
        </div>
      )}

      <div className="ent-card p-5 space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Put the chat on your website</h2>
        <p className="text-xs text-slate-500">
          Share {origin}/chat as a link, or embed it. Embedding requires your website address in the CHAT_EMBED_ORIGINS setting.
        </p>
        <code className="block overflow-x-auto rounded-lg bg-slate-100 p-3 text-[11px] text-slate-700">{embedCode}</code>
      </div>

      <div className="ent-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Service packages ({packages.length})</h2>
          <button onClick={() => setForm({ ...EMPTY })} className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Plus className="h-3.5 w-3.5" /> Add package
          </button>
        </div>

        {form && (
          <form onSubmit={save} className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <input required placeholder="Package name" aria-label="Package name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            <input type="number" min="0" placeholder="Price in ₹ (blank = quoted later)" aria-label="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputClass} />
            <input placeholder="Billing note, e.g. one time" aria-label="Billing note" value={form.billingNote} onChange={(e) => setForm({ ...form, billingNote: e.target.value })} className={inputClass} />
            <input placeholder="Delivery time, e.g. 3-4 weeks" aria-label="Delivery time" value={form.deliveryTime} onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })} className={inputClass} />
            <textarea required rows={3} placeholder="Description" aria-label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
            <textarea rows={3} placeholder="What is included, one item per line" aria-label="Features" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} className={inputClass} />
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
              Visible to the chatbot
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600">Cancel</button>
              <button type="submit" className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white">Save</button>
            </div>
          </form>
        )}

        {packages.length === 0 && !form && (
          <p className="text-xs text-slate-500">No packages yet. Until you add them, the chatbot collects requirements without quoting prices.</p>
        )}
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {packages.map((p) => (
            <div key={p.id} className={`rounded-lg border border-slate-200 p-3 space-y-1 ${p.active ? '' : 'opacity-60'}`}>
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-slate-900">{p.name}{!p.active && ' (hidden)'}</p>
                <div className="flex gap-1">
                  <button
                    aria-label={`Edit ${p.name}`}
                    onClick={() => setForm({ id: p.id, name: p.name, description: p.description, price: p.price?.toString() ?? '', billingNote: p.billingNote || '', deliveryTime: p.deliveryTime || '', features: p.features.join('\n'), active: p.active })}
                    className="rounded p-1 text-slate-400 hover:text-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    aria-label={`Delete ${p.name}`}
                    onClick={() => window.confirm(`Delete package "${p.name}"?`) && run(() => api(`/api/packages/${p.id}`, 'DELETE'), 'Package deleted')}
                    className="rounded p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="num-mono text-xs text-slate-700">
                {p.price == null ? 'Quoted on request' : `₹${p.price.toLocaleString('en-IN')}`} {p.billingNote}
              </p>
              <p className="text-xs text-slate-500">{p.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="ent-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Chat inquiries ({inquiries.length})</h2>
          <button onClick={() => setActiveTab('leads')} className="text-xs font-semibold text-slate-600 hover:text-slate-900">Open lead pipeline</button>
        </div>
        {inquiries.length === 0 && <p className="text-xs text-slate-500">No conversations yet.</p>}
        {inquiries.map((i) => (
          <div key={i.key} className="rounded-lg border border-slate-200">
            <button onClick={() => setOpenKey(openKey === i.key ? '' : i.key)} className="flex w-full flex-wrap items-center justify-between gap-2 p-3 text-left">
              <span className="text-xs font-semibold text-slate-900">
                {i.lead ? `${i.lead.name} (${i.lead.company})` : 'Visitor, no contact details yet'}
              </span>
              <span className="flex items-center gap-2 text-[11px] text-slate-500">
                {i.needsHuman && <span className="rounded bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-700">Wants a person</span>}
                {i.lead && <span>{i.lead.stage} • {i.lead.assignedToName}</span>}
                <span>{new Date(i.updatedAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>
              </span>
            </button>
            {openKey === i.key && (
              <div className="space-y-2 border-t border-slate-100 bg-slate-50 p-3">
                {i.messages.map((m, n) => (
                  <p key={n} className="whitespace-pre-wrap text-xs text-slate-700">
                    <strong>{m.role === 'user' ? 'Visitor' : 'Assistant'}:</strong> {m.content}
                  </p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
