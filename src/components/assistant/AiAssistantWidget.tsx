import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, ArrowRight } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import type { PageId } from '../../lib/types';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

const STARTER_PROMPTS = [
  'Which materials does Desai Engineering Works machine?',
  'What certification and GST number are verified?',
  'What automotive components do you supply?',
];

export default function AiAssistantWidget({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Hello. I can help with verified information about Desai Engineering Works (Pune), our CNC & VMC capabilities, supported materials, and how to submit an RFQ.',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setBusy(true);

    try {
      const res = await apiRequest<{ reply: string }>('/api/assistant', {
        method: 'POST',
        body: JSON.stringify({ message: trimmed }),
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: res.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach the assistant right now.',
          isError: true,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2.5 bg-blue-600 hover:bg-blue-500 text-white px-4.5 py-3 shadow-xl shadow-blue-950/50 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
          aria-label="Open Manufacturing Assistant"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Engineering Assistant</span>
        </button>
      ) : (
        <div className="w-[min(390px,92vw)] h-[510px] bg-[#0b1221] border border-slate-700 shadow-2xl shadow-black/70 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3.5 bg-[#070d19] border-b border-slate-800">
            <div>
              <p className="font-display text-sm font-bold text-white">Manufacturing Assistant</p>
              <p className="text-[11px] text-slate-400">Grounded in verified company records</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : m.isError
                      ? 'bg-red-950/60 border border-red-800/70 text-red-200'
                      : 'bg-slate-800/80 border border-slate-700/70 text-slate-200'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {busy && (
              <div className="text-xs text-slate-400 px-1">Preparing response...</div>
            )}

            {messages.length === 1 && !busy && (
              <div className="pt-2 space-y-1.5">
                {STARTER_PROMPTS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="block w-full text-left text-xs text-blue-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-800 px-3 py-2 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Footer shortcut + input */}
          <div className="px-3.5 py-2 bg-[#070d19] border-t border-slate-800">
            <button
              onClick={() => {
                setOpen(false);
                onNavigate('rfq');
              }}
              className="w-full mb-2 inline-flex items-center justify-center gap-1.5 text-[11px] font-medium text-blue-400 hover:text-blue-300 py-1 cursor-pointer"
            >
              Need an exact quotation? Open RFQ form <ArrowRight className="w-3 h-3" />
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 pb-1"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about components, materials..."
                maxLength={500}
                className="flex-1 bg-slate-900 border border-slate-700 focus:border-blue-500 outline-none px-3 py-2 text-xs text-white placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white p-2 cursor-pointer"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
