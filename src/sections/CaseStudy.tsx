import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { projects, type Project } from '../data/profile';
import { CountUp } from '../components/ui';
import { useStore } from '../lib/store';
import { lockScroll } from '../lib/scroll';
import { sfx } from '../lib/sound';
import { caps } from '../lib/capabilities';

function Flow({ project }: { project: Project }) {
  return (
    <ol className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:flex xl:items-stretch xl:gap-0" aria-label="Request flow">
      {project.flow.map((node, i) => (
        <li key={node.label} className="relative flex items-stretch xl:flex-1">
          <motion.div
            initial={caps.reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.09, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full rounded-2xl border border-line bg-fg/[0.03] p-4"
          >
            <span className="hud text-[10px]" style={{ color: project.accent }}>
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="mt-2 font-display text-[0.95rem]">{node.label}</p>
            <p className="mt-1 text-xs text-dim">{node.sub}</p>
          </motion.div>
          {i < project.flow.length - 1 && (
            <svg className="hidden w-8 shrink-0 self-center xl:block" height="12" viewBox="0 0 32 12" aria-hidden>
              <line x1="0" y1="6" x2="26" y2="6" stroke={project.accent} strokeWidth="1.5" strokeDasharray="4 4" className="animate-dash" />
              <path d="M24 2 L30 6 L24 10" fill="none" stroke={project.accent} strokeWidth="1.5" />
            </svg>
          )}
        </li>
      ))}
    </ol>
  );
}

export default function CaseStudy() {
  const openId = useStore((s) => s.openProject);
  const project = projects.find((p) => p.id === openId) ?? null;
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const idx = project ? projects.indexOf(project) : -1;

  const close = () => {
    sfx.close();
    useStore.setState({ openProject: null });
  };
  const step = (dir: 1 | -1) => {
    const next = projects[(idx + dir + projects.length) % projects.length];
    sfx.click();
    useStore.setState({ openProject: next.id });
  };

  useEffect(() => {
    if (!project) return;
    lastFocus.current = document.activeElement as HTMLElement | null;
    lockScroll(true);
    const t = window.setTimeout(() => closeRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
      lastFocus.current?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="case-study"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-title"
          className="fixed inset-0 z-[80]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="absolute inset-0 bg-paper/80 backdrop-blur-xl" onClick={close} aria-hidden />
          <motion.div
            key={project.id}
            className="scroll-thin relative mx-auto h-full max-w-6xl overflow-y-auto px-5 pb-24 md:px-10"
            data-lenis-prevent
            initial={caps.reducedMotion ? false : { y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="sticky top-0 z-10 -mx-5 flex items-center justify-between bg-paper/85 px-5 pb-4 pt-6 backdrop-blur-md md:-mx-10 md:px-10">
              <span className="hud" style={{ color: project.accent }}>
                Case study · {project.index}/{String(projects.length).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => step(-1)} className="btn-ghost !p-2.5" aria-label="Previous project">
                  <ArrowLeft size={16} />
                </button>
                <button type="button" onClick={() => step(1)} className="btn-ghost !p-2.5" aria-label="Next project">
                  <ArrowRight size={16} />
                </button>
                <button ref={closeRef} type="button" onClick={close} className="btn-ghost !p-2.5" aria-label="Close case study (Esc)">
                  <X size={16} />
                </button>
              </div>
            </div>

            <header className="mt-10">
              <p className="hud">{project.category}{project.year ? ` · ${project.year}` : ''}</p>
              <h2 id="case-title" className="mt-4 text-[clamp(2.2rem,6vw,5rem)] font-bold leading-[0.95]">
                {project.shortTitle}
              </h2>
              <p className="mt-4 max-w-3xl font-display text-xl leading-snug text-dim md:text-2xl">{project.tagline}</p>
            </header>

            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-4">
              {project.metrics.map((m) => (
                <div key={m.label} className="bg-card p-5 md:p-7">
                  <dt className="hud">{m.label}</dt>
                  <dd>
                    <CountUp metric={m} className="mt-2 block font-display text-4xl font-bold" />
                    <span className="mt-2 block text-xs text-dim">{m.detail}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <section className="mt-14 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h3 className="hud">Overview</h3>
                <p className="mt-4 text-lg leading-relaxed">{project.longDescription}</p>
              </div>
              <div className="lg:col-span-7">
                <h3 className="hud">Production highlights</h3>
                <ul className="mt-4 space-y-3">
                  {project.features.map((f) => (
                    <li key={f} className="flex gap-3 text-dim">
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0" style={{ color: project.accent }} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="mt-14">
              <h3 className="hud">Architecture — how a request moves</h3>
              <div className="mt-5">
                <Flow project={project} />
              </div>
              <ul className="mt-8 grid gap-3 md:grid-cols-2">
                {project.architecture.map((a) => (
                  <li key={a} className="rounded-2xl border border-line p-4 font-mono text-[0.8rem] leading-relaxed text-dim">
                    <span style={{ color: project.accent }}>→ </span>
                    {a}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-14 flex flex-wrap items-end justify-between gap-6">
              <div>
                <h3 className="hud">Stack</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex gap-3">
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                    Visit live <ArrowUpRight size={16} />
                  </a>
                )}
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    close();
                    useStore.getState().openChat(`Tell me more about how you built ${project.shortTitle}.`);
                  }}
                >
                  Ask the AI twin about it
                </button>
              </div>
            </section>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
