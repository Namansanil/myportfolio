import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Mail, RotateCcw, Sparkles, Square, X } from 'lucide-react';
import { profile } from '../data/profile';
import { TWIN_LIMITS, TWIN_SUGGESTIONS } from '../data/twin';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
  /** Assistant messages that failed or were refused get a note instead of content. */
  note?: string;
}

const ERRORS: Record<string, string> = {
  offline: `My AI twin is offline right now — email me at ${profile.email} and the real me will reply.`,
  rate_limited: 'Easy there — that was a lot of questions in a row. Give it a minute and try again.',
  busy: 'The model is busy for a moment. Try again in a few seconds.',
  refusal: "That's not something I can help with here. Ask me about my projects, stack or experience instead.",
  network: "Couldn't reach the server. Check your connection and try again.",
};

export default function AIChat() {
  const open = useStore((s) => s.chatOpen);
  const seed = useStore((s) => s.chatSeed);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [offline, setOffline] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const close = () => {
    sfx.close();
    useStore.setState({ chatOpen: false, chatSeed: null });
  };

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 120);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const send = useCallback(
    async (text: string) => {
      const question = text.trim().slice(0, TWIN_LIMITS.maxMessageChars);
      if (!question || streaming) return;
      sfx.click();
      setInput('');
      const history: Msg[] = [...messages.filter((m) => !m.note), { role: 'user', content: question }];
      setMessages([...messages, { role: 'user', content: question }, { role: 'assistant', content: '' }]);
      setStreaming(true);

      const patchLast = (fn: (m: Msg) => Msg) =>
        setMessages((list) => {
          const next = [...list];
          next[next.length - 1] = fn(next[next.length - 1]);
          return next;
        });

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          if (err.error === 'offline') setOffline(true);
          patchLast((m) => ({ ...m, note: ERRORS[err.error ?? ''] ?? ERRORS.network }));
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let nl = buffer.indexOf('\n');
          while (nl >= 0) {
            const line = buffer.slice(0, nl).trim();
            buffer = buffer.slice(nl + 1);
            nl = buffer.indexOf('\n');
            if (!line) continue;
            const evt = JSON.parse(line) as { t: string; text?: string; stop?: string; code?: string };
            if (evt.t === 'delta' && evt.text) patchLast((m) => ({ ...m, content: m.content + evt.text }));
            else if (evt.t === 'done' && evt.stop === 'refusal') patchLast((m) => ({ ...m, note: ERRORS.refusal }));
            else if (evt.t === 'error' && evt.code !== 'aborted') {
              if (evt.code === 'offline') setOffline(true);
              patchLast((m) => ({ ...m, note: ERRORS[evt.code ?? ''] ?? ERRORS.busy }));
            }
          }
        }
      } catch (e) {
        if ((e as Error).name !== 'AbortError') patchLast((m) => ({ ...m, note: ERRORS.network }));
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [messages, streaming],
  );

  // A seed (from a CTA or the terminal) asks its question as soon as the panel opens.
  useEffect(() => {
    if (open && seed) {
      useStore.setState({ chatSeed: null });
      void send(seed);
    }
  }, [open, seed, send]);

  useEffect(() => () => abortRef.current?.abort(), []);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.aside
            key="chat"
            role="dialog"
            aria-label="Chat with Naman's AI twin"
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-2 bottom-2 z-[85] flex h-[min(640px,82svh)] flex-col overflow-hidden rounded-3xl border border-line-strong bg-card/95 shadow-[0_40px_100px_-30px_rgba(20,24,40,0.3)] backdrop-blur-xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[420px]"
          >
            <header className="flex items-center gap-3 border-b border-line px-5 py-4">
              <span className="relative grid size-9 place-items-center rounded-full border border-accent/50 bg-accent/10 text-accent">
                <Sparkles size={16} />
                <span className={`absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-card ${offline ? 'bg-faint' : 'bg-accent'}`} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[0.95rem] leading-tight">Naman's AI twin</p>
                <p className="hud mt-0.5 text-[10px]">{offline ? 'offline · email instead' : 'trained on this portfolio · powered by Claude'}</p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    abortRef.current?.abort();
                    setMessages([]);
                  }}
                  className="grid size-8 place-items-center rounded-full text-dim hover:bg-fg/5 hover:text-fg"
                  aria-label="Start over"
                >
                  <RotateCcw size={15} />
                </button>
              )}
              <button type="button" onClick={close} className="grid size-8 place-items-center rounded-full text-dim hover:bg-fg/5 hover:text-fg" aria-label="Close chat">
                <X size={16} />
              </button>
            </header>

            <div ref={listRef} className="scroll-thin flex-1 space-y-4 overflow-y-auto px-5 py-5" data-lenis-prevent aria-live="polite">
              {messages.length === 0 && (
                <div>
                  <p className="text-[0.95rem] leading-relaxed">
                    Hey — I'm Naman's AI twin. Ask me about my projects, how I built them, my stack, or whether I'm available for work.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {TWIN_SUGGESTIONS.map((q) => (
                      <button key={q} type="button" onClick={() => void send(q)} className="chip text-left hover:border-cyan/60 hover:text-cyan">
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) =>
                m.role === 'user' ? (
                  <div key={i} className="ml-10 rounded-2xl rounded-br-md bg-fg/[0.07] px-4 py-2.5 text-[0.92rem]">
                    {m.content}
                  </div>
                ) : (
                  <div key={i} className="mr-6 text-[0.92rem] leading-relaxed text-fg/90">
                    {m.content ? (
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    ) : !m.note && streaming && i === messages.length - 1 ? (
                      <span className="hud flex items-center gap-2" aria-label="Thinking">
                        <span className="flex gap-1">
                          {[0, 1, 2].map((d) => (
                            <span key={d} className="size-1.5 animate-pulse rounded-full bg-accent" style={{ animationDelay: `${d * 0.15}s` }} />
                          ))}
                        </span>
                        thinking
                      </span>
                    ) : null}
                    {m.note && (
                      <p className="mt-1 rounded-xl border border-line bg-fg/[0.03] px-3 py-2 text-sm text-dim">
                        {m.note}
                        {offline && (
                          <a href={`mailto:${profile.email}`} className="mt-2 flex items-center gap-1.5 text-accent">
                            <Mail size={13} /> {profile.email}
                          </a>
                        )}
                      </p>
                    )}
                  </div>
                ),
              )}
            </div>

            <form
              className="border-t border-line p-3"
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
            >
              <div className="flex items-end gap-2 rounded-2xl border border-line bg-fg/[0.03] p-2 focus-within:border-accent/60">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, TWIN_LIMITS.maxMessageChars))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void send(input);
                    }
                  }}
                  rows={1}
                  placeholder="Ask about a project, stack, availability…"
                  className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-[0.92rem] outline-none placeholder:text-faint"
                  aria-label="Your question"
                />
                {streaming ? (
                  <button type="button" onClick={() => abortRef.current?.abort()} className="grid size-9 place-items-center rounded-xl bg-fg/10" aria-label="Stop">
                    <Square size={14} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="grid size-9 place-items-center rounded-xl bg-accent text-paper transition-opacity disabled:opacity-30"
                    aria-label="Send"
                  >
                    <ArrowUp size={16} />
                  </button>
                )}
              </div>
              <p className="hud mt-2 px-1 text-[9px]">AI can be wrong — for anything important, email {profile.email}</p>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
