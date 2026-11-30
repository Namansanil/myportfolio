import { useEffect, useRef } from 'react';
import { Briefcase, GraduationCap } from 'lucide-react';
import { achievements, timeline } from '../data/profile';
import { SectionLabel } from '../components/ui';
import { gsap, ScrollTrigger } from '../lib/scroll';
import { caps } from '../lib/capabilities';

export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || caps.reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-rail-fill]',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-rail]', start: 'top 60%', end: 'bottom 60%', scrub: true },
        },
      );
      gsap.utils.toArray<HTMLElement>('[data-node]').forEach((node) => {
        ScrollTrigger.create({
          trigger: node,
          start: 'top 60%',
          end: 'bottom 60%',
          toggleClass: { targets: node, className: 'is-lit' },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" ref={root} className="relative py-28 md:py-44">
      <div className="section-shell">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <SectionLabel index="04" label="Experience" />
            <h2 className="mt-6 text-[clamp(2.4rem,5.6vw,4.6rem)] font-bold leading-[0.95]" data-reveal>
              The helix
              <br />
              <span className="text-cyan">so far.</span>
            </h2>
          </div>
        </div>

        <ol data-rail className="relative mt-16 ml-2 md:ml-0">
          <span className="absolute left-0 top-0 h-full w-px bg-line md:left-[calc(25%-0.5px)]" aria-hidden />
          <span
            data-rail-fill
            className="absolute left-0 top-0 h-full w-px origin-top bg-gradient-to-b from-accent via-cyan to-violet md:left-[calc(25%-0.5px)]"
            style={caps.reducedMotion ? undefined : { transform: 'scaleY(0)' }}
            aria-hidden
          />
          {timeline.map((item) => (
            <li key={item.id} data-node className="group relative grid gap-4 pb-16 pl-8 md:grid-cols-4 md:gap-10 md:pl-0">
              <span
                className="absolute left-0 top-1.5 size-3 -translate-x-1/2 rounded-full border border-line-strong bg-paper transition-all duration-500 group-[.is-lit]:scale-125 group-[.is-lit]:border-accent group-[.is-lit]:bg-accent group-[.is-lit]:shadow-[0_0_0_6px_rgba(61,53,245,0.14)] md:left-1/4"
                aria-hidden
              />
              <div className="md:pr-10 md:text-right">
                <p className="hud text-fg">{item.period}</p>
                <p className="hud mt-1">{item.mode}</p>
              </div>
              <div className="md:col-span-3 md:pl-6" data-reveal>
                <p className="hud flex items-center gap-2 text-cyan">
                  {item.type === 'work' ? <Briefcase size={12} /> : <GraduationCap size={12} />}
                  {item.type === 'work' ? 'Work' : 'Education'}
                </p>
                <h3 className="mt-3 text-2xl font-bold md:text-3xl">{item.title}</h3>
                <p className="mt-1 text-lg text-dim">{item.org}</p>
                <p className="mt-4 max-w-3xl leading-relaxed text-dim">{item.description}</p>
                <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex gap-2 text-sm">
                      <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" aria-hidden />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {item.tags.map((t) => (
                    <li key={t} className="chip text-[0.72rem]">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {achievements.map((a) => (
            <div key={a.title} className="panel rounded-2xl p-6" data-reveal>
              <div className="flex items-center justify-between">
                <span className="hud text-accent">{a.category}</span>
                <span className="hud">{a.period}</span>
              </div>
              <h3 className="mt-4 font-display text-lg leading-snug">{a.title}</h3>
              <p className="mt-1 text-sm text-fg/80">{a.subtitle}</p>
              <p className="mt-3 text-sm leading-relaxed text-dim">{a.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
