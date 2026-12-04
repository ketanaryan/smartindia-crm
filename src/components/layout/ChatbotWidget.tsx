import React, { useState } from 'react';
import { Bot, X } from 'lucide-react';

/** The website chatbot, available inside the app from a floating button. */
export const ChatbotWidget: React.FC<{ hidden?: boolean }> = ({ hidden }) => {
  const [open, setOpen] = useState(false);
  // The chat stays loaded after the first open, so closing it keeps the conversation.
  const [loaded, setLoaded] = useState(false);

  return (
    // Hidden rather than removed, so the conversation is still there afterwards.
    <div className={hidden ? 'hidden' : 'contents'}>
      {loaded && (
        <div
          className={`fixed bottom-20 right-5 z-40 h-[min(560px,calc(100dvh-7rem))] w-[min(380px,calc(100vw-2.5rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl ${open ? '' : 'hidden'}`}
        >
          <iframe src="/chat" title="AI Chatbot" className="h-full w-full border-0" />
        </div>
      )}
      <button
        onClick={() => {
          setLoaded(true);
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-xl hover:bg-slate-800"
      >
        {open ? <X className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        <span>{open ? 'Close' : 'Ask AI'}</span>
      </button>
    </div>
  );
};
