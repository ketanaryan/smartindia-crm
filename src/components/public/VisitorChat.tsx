'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send } from 'lucide-react';
import { api, ApiError } from '../../lib/api-client';

interface Turn {
  role: 'user' | 'assistant';
  content: string;
}

interface Config {
  enabled: boolean;
  companyName: string;
  packages: string[];
  questions: string[];
}

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-400';

export const VisitorChat: React.FC = () => {
  const [config, setConfig] = useState<Config | null>(null);
  const [offline, setOffline] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [sessionId, setSessionId] = useState<string>();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<Config>('/api/public/chat')
      .then((c) => {
        setConfig(c);
        setOffline(!c.enabled);
      })
      .catch(() => setOffline(true));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [turns, sending]);

  const send = async (message: string) => {
    if (!message.trim() || sending) return;
    setSending(true);
    setError('');
    setDraft('');
    setTurns((prev) => [...prev, { role: 'user', content: message }]);
    try {
      const res = await api<{ sessionId: string; reply: string }>('/api/public/chat', 'POST', { sessionId, message });
      setSessionId(res.sessionId);
      setTurns((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    } catch (e) {
      // The server did not keep this turn, so give the visitor their text back.
      setTurns((prev) => prev.slice(0, -1));
      setDraft(message);
      if (e instanceof ApiError && e.status === 503) setOffline(true);
      else setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setSending(false);
    }
  };

  const name = config?.companyName || '';

  return (
    <div className="flex h-dvh flex-col bg-slate-50">
      <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-slate-900">{name} Assistant</h1>
          <p className="text-xs text-slate-500">Details you share are saved so our team can contact you.</p>
        </div>
      </header>

      {offline ? (
        <ContactForm packages={config?.packages || []} />
      ) : (
        <>
          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            <Bubble role="assistant">
              Hello! We build websites, online stores and business software. Ask me about our services, prices or delivery time.
            </Bubble>
            {turns.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {config?.packages.map((p) => (
                  <button
                    key={p}
                    onClick={() => send(`Tell me about the ${p} package.`)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {p}
                  </button>
                ))}
                {config?.questions.map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            {turns.map((t, i) => (
              <Bubble key={i} role={t.role}>
                {t.content}
              </Bubble>
            ))}
            {sending && <Bubble role="assistant">Typing…</Bubble>}
            <div ref={endRef} />
          </div>
          {error && <p className="px-4 pb-1 text-xs text-rose-600">{error}</p>}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(draft.trim());
            }}
            className="flex gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={1000}
              placeholder="Type your message"
              aria-label="Message"
              className={inputClass}
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              aria-label="Send"
              className="rounded-lg bg-slate-900 px-4 text-white disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </>
      )}
    </div>
  );
};

const Bubble: React.FC<{ role: Turn['role']; children: React.ReactNode }> = ({ role, children }) => (
  <div className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
    <div
      className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm ${
        role === 'user' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-800'
      }`}
    >
      {children}
    </div>
  </div>
);

const ContactForm: React.FC<{ packages: string[] }> = ({ packages }) => {
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    interestedPackage: '',
    requirements: '',
    website: ''
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setError('');
    try {
      await api('/api/public/inquiry', 'POST', form);
      setStatus('sent');
    } catch (err) {
      setStatus('idle');
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    }
  };

  if (status === 'sent') {
    return <p className="p-6 text-sm text-slate-700">Thank you. Our team will contact you shortly.</p>;
  }

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-md space-y-3 overflow-y-auto p-4">
      <p className="text-sm text-slate-600">Leave your details and our team will get back to you.</p>
      <input required placeholder="Your name" aria-label="Your name" value={form.name} onChange={set('name')} className={inputClass} />
      <input placeholder="Company" aria-label="Company" value={form.company} onChange={set('company')} className={inputClass} />
      <input type="email" placeholder="Email" aria-label="Email" value={form.email} onChange={set('email')} className={inputClass} />
      <input type="tel" placeholder="Phone" aria-label="Phone" value={form.phone} onChange={set('phone')} className={inputClass} />
      {packages.length > 0 && (
        <select aria-label="Package" value={form.interestedPackage} onChange={set('interestedPackage')} className={inputClass}>
          <option value="">Which package interests you?</option>
          {packages.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      )}
      <textarea rows={4} placeholder="What do you need?" aria-label="What do you need?" value={form.requirements} onChange={set('requirements')} className={inputClass} />
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} className="hidden" />
      {error && <p className="text-xs text-rose-600">{error}</p>}
      <button type="submit" disabled={status === 'sending'} className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
        {status === 'sending' ? 'Sending…' : 'Send inquiry'}
      </button>
    </form>
  );
};
