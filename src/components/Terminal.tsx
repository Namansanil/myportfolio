import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { certifications, profile, projects, sections, skillCategories, skills } from '../data/profile';
import { scrollToSection } from '../lib/scroll';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';
import { copyText } from './ui';

type Line = { id: number; kind: 'in' | 'out' | 'err' | 'sys'; body: ReactNode };

const COMMANDS = ['help', 'whoami', 'ls', 'cat', 'open', 'skills', 'certs', 'contact', 'goto', 'ask', 'sudo', 'matrix', 'clear', 'exit'];

const findProject = (q: string) => {
  const k = q.toLowerCase().replace(/[^a-z0-9]/g, '');
  return projects.find((p) => p.id.replace(/-/g, '') === k || p.shortTitle.toLowerCase().replace(/[^a-z0-9]/g, '') === k || p.index === q);
};

let nextId = 1;
const out = (body: ReactNode, kind: Line['kind'] = 'out'): Line => ({ id: nextId++, kind, body });

const BANNER = [
  out(
    <pre className="text-accent leading-tight">{String.raw` _   _  ____
| \ | |/ ___|   naman.sanil — interactive shell
|  \| |\___ \   type 'help' to begin
| |\  | ___) |
|_| \_||____/ `}</pre>,
    'sys',
  ),
];

function Matrix({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const rect = c.getBoundingClientRect();
    c.width = rect.width;
    c.height = rect.height;
    const cols = Math.floor(c.width / 14);
    const drops = Array.from({ length: cols }, () => Math.random() * -40);
    const glyphs = 'アカサタナハマヤラワ0123456789NAMANSANIL<>/{}';
    let raf = 0;
    const start = performance.now();
    const tick = () => {
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.font = '13px "JetBrains Mono Variable", monospace';
      drops.forEach((y, i) => {
        ctx.fillStyle = Math.random() > 0.96 ? '#0e1116' : '#3d35f5';
        ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], i * 14, y * 16);
        drops[i] = y * 16 > c.height && Math.random() > 0.97 ? 0 : y + 1;
      });
      if (performance.now() - start < 4200) raf = requestAnimationFrame(tick);
      else onDone();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full opacity-70" aria-hidden />;
}

export default function Terminal() {
  const open = useStore((s) => s.terminalOpen);
  const [lines, setLines] = useState<Line[]>(BANNER);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState(-1);
  const [matrix, setMatrix] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const close = () => useStore.setState({ terminalOpen: false });

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const exec = (raw: string): Line[] => {
    const [cmd, ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(' ');
    switch ((cmd ?? '').toLowerCase()) {
      case '':
        return [];
      case 'help':
        return [
          out(
            <div className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-0.5">
              {[
                ['whoami', 'who is behind this page'],
                ['ls [projects]', 'list sections or projects'],
                ['cat <project>', 'print a project summary'],
                ['open <project>', 'open the full case study'],
                ['skills · certs', 'the toolbox'],
                ['contact', 'how to reach me'],
                ['goto <section>', 'fly to a section'],
                ['ask <question>', 'ask my AI twin'],
                ['sudo hire naman', 'you know you want to'],
                ['matrix · clear · exit', '…'],
              ].map(([c, d]) => (
                <span key={c} className="contents">
                  <span className="text-accent">{c}</span>
                  <span className="text-dim">{d}</span>
                </span>
              ))}
            </div>,
          ),
        ];
      case 'whoami':
        return [out(<span className="text-fg">{profile.name}</span>), out(profile.summary), out(`${profile.location} · ${profile.timezone}`, 'sys')];
      case 'ls':
        if (/proj/.test(arg))
          return projects.map((p) =>
            out(
              <span>
                <span className="text-accent">{p.index}</span> {p.id.padEnd(16, ' ')} <span className="text-dim">{p.tagline}</span>
              </span>,
            ),
          );
        return [out(sections.map((s) => `${s.id}/`).join('   ')), out("try 'ls projects'", 'sys')];
      case 'cat': {
        const p = findProject(arg);
        if (!p) return [out(`cat: ${arg || '<project>'}: no such project. try 'ls projects'`, 'err')];
        return [
          out(<span className="text-fg">{p.title}</span>),
          out(p.longDescription),
          ...p.metrics.map((m) => out(`  ▸ ${m.prefix ?? ''}${m.value}${m.suffix ?? ''} ${m.label.toLowerCase()} — ${m.detail}`)),
          out(`stack: ${p.tech.join(', ')}`, 'sys'),
          out(`'open ${p.id}' for the case study`, 'sys'),
        ];
      }
      case 'open': {
        const p = findProject(arg);
        if (!p) return [out(`open: ${arg || '<project>'}: not found`, 'err')];
        window.setTimeout(() => {
          close();
          useStore.setState({ openProject: p.id });
        }, 250);
        return [out(`opening ${p.shortTitle}…`, 'sys')];
      }
      case 'skills':
        return skillCategories.map((c) =>
          out(
            <span>
              <span className="text-accent">{c.label.padEnd(18, ' ')}</span>
              {skills
                .filter((s) => s.category === c.id)
                .map((s) => s.name)
                .join(' · ')}
            </span>,
          ),
        );
      case 'certs':
        return certifications.map((c) => out(`${c.year}  ${c.title} — ${c.issuer}`));
      case 'contact':
        return [
          out(`email   ${profile.email}`),
          out(`phone   ${profile.phone}`),
          out(`github  ${profile.socials.github}`),
          ...(profile.socials.linkedin ? [out(`linkedin ${profile.socials.linkedin}`)] : []),
        ];
      case 'goto':
      case 'cd': {
        const s = sections.find((x) => x.id === arg.replace(/\/$/, '').toLowerCase() || x.label.toLowerCase() === arg.toLowerCase());
        if (!s) return [out(`goto: unknown section. options: ${sections.map((x) => x.id).join(', ')}`, 'err')];
        window.setTimeout(() => {
          close();
          scrollToSection(s.id);
        }, 200);
        return [out(`warping to ${s.id}…`, 'sys')];
      }
      case 'ask':
        window.setTimeout(() => useStore.getState().openChat(arg || undefined), 200);
        return [out('patching you through to the AI twin…', 'sys')];
      case 'sudo':
        if (/hire\s+naman/i.test(arg)) {
          void copyText(profile.email);
          return [
            out('[sudo] password for recruiter: ********', 'sys'),
            out(<span className="text-accent">✔ ACCESS GRANTED — excellent decision.</span>),
            out(`email copied to clipboard: ${profile.email}`),
          ];
        }
        return [out(`${raw.trim()}: permission denied (nice try)`, 'err')];
      case 'matrix':
        setMatrix(true);
        return [out('wake up, neo…', 'sys')];
      case 'clear':
        setLines([]);
        return [];
      case 'exit':
        close();
        return [];
      default:
        return [out(`${cmd}: command not found. type 'help'`, 'err')];
    }
  };

  const submit = () => {
    const raw = input;
    setInput('');
    setHIndex(-1);
    if (raw.trim()) setHistory((h) => [raw, ...h].slice(0, 50));
    sfx.click();
    const result = exec(raw);
    if (raw.trim().toLowerCase() === 'clear') return;
    setLines((l) => [...l, out(raw, 'in'), ...result]);
  };

  const complete = () => {
    const parts = input.split(' ');
    if (parts.length === 1) {
      const m = COMMANDS.filter((c) => c.startsWith(parts[0]));
      if (m.length === 1) setInput(`${m[0]} `);
    } else if (['cat', 'open'].includes(parts[0])) {
      const m = projects.map((p) => p.id).filter((id) => id.startsWith(parts[1] ?? ''));
      if (m.length === 1) setInput(`${parts[0]} ${m[0]}`);
    } else if (['goto', 'cd'].includes(parts[0])) {
      const m = sections.map((s) => s.id).filter((id) => id.startsWith(parts[1] ?? ''));
      if (m.length === 1) setInput(`${parts[0]} ${m[0]}`);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-end justify-center p-3 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-paper/60 backdrop-blur-sm" onClick={close} aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Terminal"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex h-[min(560px,78vh)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line-strong bg-card/95 font-mono text-[0.8rem] shadow-[0_40px_100px_-30px_rgba(20,24,40,0.3)]"
            onClick={() => inputRef.current?.focus()}
          >
            <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
              <span className="hud ml-3">guest@naman.sanil — zsh</span>
              <button type="button" onClick={close} className="ml-auto text-dim hover:text-fg" aria-label="Close terminal">
                <X size={15} />
              </button>
            </div>
            <div ref={scrollRef} className="scroll-thin relative flex-1 space-y-1 overflow-y-auto p-4" data-lenis-prevent aria-live="polite">
              {matrix && <Matrix onDone={() => setMatrix(false)} />}
              {lines.map((l) => (
                <div
                  key={l.id}
                  className={`relative whitespace-pre-wrap break-words ${
                    l.kind === 'err' ? 'text-danger' : l.kind === 'sys' ? 'text-faint' : l.kind === 'in' ? 'text-fg' : 'text-dim'
                  }`}
                >
                  {l.kind === 'in' && <span className="text-cyan">➜ ~ </span>}
                  {l.body}
                </div>
              ))}
              <form
                className="relative flex items-center"
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
              >
                <label htmlFor="term-input" className="text-cyan">
                  ➜ ~&nbsp;
                </label>
                <input
                  id="term-input"
                  ref={inputRef}
                  value={input}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  onChange={(e) => {
                    setInput(e.target.value);
                    sfx.type();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') close();
                    else if (e.key === 'Tab') {
                      e.preventDefault();
                      complete();
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      const i = Math.min(history.length - 1, hIndex + 1);
                      if (i >= 0) {
                        setHIndex(i);
                        setInput(history[i]);
                      }
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      const i = hIndex - 1;
                      setHIndex(Math.max(-1, i));
                      setInput(i >= 0 ? history[i] : '');
                    }
                  }}
                  className="flex-1 bg-transparent text-fg caret-accent outline-none"
                  aria-label="Terminal command"
                />
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
