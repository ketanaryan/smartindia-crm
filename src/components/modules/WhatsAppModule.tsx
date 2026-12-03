'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Bot, MessageCircle, Send } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { api } from '../../lib/api-client';

export const OPEN_CHAT_KEY = 'whatsapp-open-lead';

interface ChatLead {
  id: string;
  name: string;
  company: string;
  phone: string;
  stage: string;
  whatsappAiPaused: boolean;
  whatsappOptOut: boolean;
  assignedToName?: string | null;
  requirements?: string;
}

interface Inbox {
  configured: boolean;
  template: boolean;
  aiReplies: boolean;
  conversations: { lead: ChatLead; body: string; direction: string; createdAt: string; status: string }[];
}

interface Thread {
  lead: ChatLead;
  windowOpen: boolean;
  messages: { id: string; direction: string; body: string; status: string; error: string | null; sentBy: string | null; createdAt: string }[];
}

const time = (value: string) =>
  new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const WhatsAppModule: React.FC = () => {
  const { showToast } = useCrm();
  const [inbox, setInbox] = useState<Inbox | null>(null);
  const [leadId, setLeadId] = useState('');
  const [thread, setThread] = useState<Thread | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const selected = useRef('');
  const list = useRef<HTMLDivElement>(null);
  selected.current = leadId;

  const load = useCallback(async () => {
    try {
      const next = await api<Inbox>('/api/whatsapp');
      setInbox(next);
      const id = selected.current;
      if (!id) return;
      const data = await api<Thread>(`/api/leads/${id}/whatsapp`);
      if (selected.current === id) setThread(data);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not load WhatsApp chats');
    }
  }, [showToast]);

  useEffect(() => {
    const wanted = sessionStorage.getItem(OPEN_CHAT_KEY);
    if (wanted) {
      sessionStorage.removeItem(OPEN_CHAT_KEY);
      setLeadId(wanted);
    }
  }, []);

  useEffect(() => {
    setThread(null);
    setText('');
    load();
    const timer = setInterval(() => document.visibilityState === 'visible' && load(), 15000);
    const es = new EventSource('/api/events/stream');
    es.addEventListener('whatsapp.message', () => {
      load();
    });
    return () => {
      clearInterval(timer);
      es.close();
    };
  }, [leadId, load]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [thread?.messages.length]);

  const run = async (request: () => Promise<unknown>, done?: () => void) => {
    setBusy(true);
    try {
      await request();
      done?.();
    } catch (error) {
      showToast(`Not sent: ${error instanceof Error ? error.message : 'unknown error'}`);
    } finally {
      await load();
      setBusy(false);
    }
  };

  const url = `/api/leads/${leadId}/whatsapp`;
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) run(() => api(url, 'POST', { text }), () => setText(''));
  };

  const canType = Boolean(thread?.windowOpen && !thread.lead.whatsappOptOut && inbox?.configured);

  return (
    <div className="space-y-4">
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">WhatsApp</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Conversations with leads. {inbox?.aiReplies ? 'The AI replies first; sending a message yourself pauses it for that lead.' : 'Automatic AI replies are off.'}
        </p>
      </div>

      {inbox && !inbox.configured && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>WhatsApp is not connected yet. Set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID on the server (see LAUNCH.md).</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="ent-card overflow-y-auto max-h-[70vh] divide-y divide-slate-100">
          {inbox?.conversations.length === 0 && <p className="p-4 text-xs text-slate-500">No WhatsApp messages yet.</p>}
          {inbox?.conversations.map((c) => (
            <button
              key={c.lead.id}
              onClick={() => setLeadId(c.lead.id)}
              className={`w-full text-left p-3 space-y-0.5 hover:bg-slate-50 ${c.lead.id === leadId ? 'bg-slate-100' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 truncate">{c.lead.name}</span>
                <span className="text-[10px] text-slate-400 shrink-0">{time(c.createdAt)}</span>
              </div>
              <p className="text-[11px] text-slate-600 truncate">{c.body}</p>
              <div className="flex gap-1.5 text-[10px] font-semibold">
                {c.direction === 'IN' && !c.lead.whatsappOptOut && <span className="text-rose-600">Waiting for reply</span>}
                {c.status === 'failed' && <span className="text-rose-600">Send failed</span>}
                {c.lead.whatsappOptOut && <span className="text-slate-500">Opted out</span>}
                <span className="text-slate-400">{c.lead.assignedToName}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="md:col-span-2 ent-card flex flex-col h-[70vh]">
          {!thread ? (
            <div className="m-auto flex flex-col items-center gap-2 text-xs text-slate-500">
              <MessageCircle className="h-6 w-6" />
              {leadId ? 'Loading…' : 'Select a conversation.'}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-3">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    {thread.lead.name} · {thread.lead.company}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {thread.lead.phone || 'WhatsApp user'} · {thread.lead.stage}
                  </p>
                </div>
                <button
                  disabled={busy}
                  onClick={() => run(() => api(url, 'PATCH', { aiPaused: !thread.lead.whatsappAiPaused }))}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Bot className="h-3.5 w-3.5" />
                  {thread.lead.whatsappAiPaused ? 'AI paused: resume' : 'AI on: pause'}
                </button>
              </div>

              <div ref={list} className="flex-1 overflow-y-auto space-y-2 p-3 bg-slate-50">
                {thread.messages.length === 0 && <p className="text-xs text-slate-500">No messages with this lead yet.</p>}
                {thread.messages.map((m) => (
                  <div key={m.id} className={`flex ${m.direction === 'OUT' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-xl border px-3 py-2 ${m.direction === 'OUT' ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
                      <p className="text-xs text-slate-900 whitespace-pre-wrap break-words">{m.body}</p>
                      <p className={`mt-1 text-[10px] ${m.status === 'failed' ? 'text-rose-600' : 'text-slate-400'}`}>
                        {time(m.createdAt)}
                        {m.direction === 'OUT' && ` · ${m.sentBy} · ${m.status}`}
                        {m.error && ` · ${m.error}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 p-3 space-y-2">
                {thread.lead.whatsappOptOut ? (
                  <p className="text-xs text-rose-700">This customer asked to stop receiving messages.</p>
                ) : (
                  !thread.windowOpen && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                      <span>No message from the customer in 24 hours, so only the approved template can be sent.</span>
                      <button
                        disabled={busy || !inbox?.configured || !inbox.template}
                        onClick={() => run(() => api(url, 'POST', { template: true }))}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 font-bold text-white disabled:opacity-40"
                      >
                        Send template
                      </button>
                    </div>
                  )
                )}
                <form onSubmit={send} className="flex gap-2">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    disabled={!canType}
                    maxLength={4000}
                    placeholder={canType ? 'Type a reply' : 'Replying is not available'}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400 disabled:bg-slate-100"
                  />
                  <button disabled={!canType || busy || !text.trim()} className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-40">
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
