import { useEffect, useRef } from 'react';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import { projects } from '../data/profile';
import { CountUp, SectionLabel } from '../components/ui';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';

export default function Projects() {
  const refs = useRef<(HTMLElement | null)[]>([]);

  // Which project is centred → the 3D orbit turns that panel to face the camera.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = Number((e.target as HTMLElement).dataset.index);
            if (useStore.getState().focusedProject !== idx) {
              useStore.setState({ focusedProject: idx });
              sfx.whoosh();
            }
          }
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const open = (id: string) => {
    sfx.open();
    useStore.setState({ openProject: id });
  };

  return (
    <section id="projects" className="relative py-28 md:py-40">
      <div className="section-shell">
        <SectionLabel index="03" label="Selected work" />
        <h2 className="mt-6 max-w-4xl text-[clamp(2.4rem,5.6vw,4.6rem)] font-bold leading-[0.95]" data-reveal>
          Shipped to production,
          <br />
          <span className="text-accent">measured in milliseconds.</span>
        </h2>
      </div>

      <div className="mt-10 md:mt-16">
        {projects.map((p, i) => {
          const right = i % 2 === 1;
          return (
            <article
              key={p.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-index={i}
              className="section-shell flex min-h-[88svh] items-center py-12"
              aria-labelledby={`proj-${p.id}`}
            >
              <div className={`w-full md:w-[52%] lg:w-[46%] ${right ? 'md:ml-auto' : ''}`}>
                <div
                  className="panel group relative overflow-hidden rounded-3xl p-7 md:p-10"
                  data-reveal
                  onMouseEnter={() => useStore.setState({ hoveredProject: p.id })}
                  onMouseLeave={() => useStore.setState({ hoveredProject: null })}
                >
                  <div
                    className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-50"
                    style={{ background: p.accent }}
                    aria-hidden
                  />
                  <div className="flex items-center justify-between">
                    <span className="hud" style={{ color: p.accent }}>
                      {p.index} / {String(projects.length).padStart(2, '0')}
                    </span>
                    <span className="hud">{p.category}</span>
                  </div>

                  <h3 id={`proj-${p.id}`} className="mt-6 text-3xl font-bold leading-tight md:text-[2.6rem]">
                    {p.shortTitle}
                  </h3>
                  <p className="mt-2 text-sm text-dim">{p.title}</p>
                  <p className="mt-5 font-display text-lg leading-snug">{p.tagline}</p>
                  <p className="mt-4 leading-relaxed text-dim">{p.description}</p>

                  <dl
                    className="mt-7 grid gap-px overflow-hidden rounded-2xl border border-line bg-line"
                    style={{ gridTemplateColumns: `repeat(${p.metrics.length === 1 ? 1 : 2}, minmax(0, 1fr))` }}
                  >
                    {p.metrics.slice(0, 4).map((m) => (
                      <div key={m.label} className="bg-card/90 p-3.5">
                        <dt className="hud text-[10px]">{m.label}</dt>
                        <dd>
                          <CountUp metric={m} className="mt-1 block font-display text-2xl font-bold" />
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Tech stack">
                    {p.tech.slice(0, 7).map((t) => (
                      <li key={t} className="chip text-[0.72rem]">
                        {t}
                      </li>
                    ))}
                    {p.tech.length > 7 && <li className="chip text-[0.72rem] text-dim">+{p.tech.length - 7}</li>}
                  </ul>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <button
                      type="button"
                      data-magnetic
                      data-cursor="Open"
                      className="btn-primary"
                      onMouseEnter={() => sfx.hover()}
                      onClick={() => open(p.id)}
                    >
                      Case study <Maximize2 size={16} />
                    </button>
                    {p.liveUrl && (
                      <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost" data-magnetic>
                        Live <ArrowUpRight size={16} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
