import { Award } from 'lucide-react';
import { certifications, skillCategories, skills } from '../data/profile';
import { SectionLabel } from '../components/ui';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';

const levelDot: Record<string, string> = {
  Advanced: 'bg-accent',
  Certified: 'bg-cyan',
  Proficient: 'bg-violet',
  Intermediate: 'bg-faint',
};

export default function Skills() {
  const hovered = useStore((s) => s.hoveredCategory);

  return (
    <section id="skills" className="relative py-28 md:py-44">
      <div className="section-shell">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <SectionLabel index="02" label="Skills" />
            <h2 className="mt-6 text-[clamp(2.4rem,5.6vw,4.6rem)] font-bold leading-[0.95]" data-reveal>
              A constellation
              <br />
              <span className="text-violet">of tools.</span>
            </h2>
          </div>
          <p className="self-end text-dim md:col-span-5 md:col-start-8" data-reveal>
            Each cluster in the field behind this page is one discipline. Hover a group to light up its stars.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((cat, ci) => {
            const list = skills.filter((s) => s.category === cat.id);
            const active = hovered === cat.id;
            return (
              <div
                key={cat.id}
                data-reveal
                onMouseEnter={() => {
                  useStore.setState({ hoveredCategory: cat.id });
                  sfx.hover();
                }}
                onMouseLeave={() => useStore.setState({ hoveredCategory: null })}
                onFocus={() => useStore.setState({ hoveredCategory: cat.id })}
                onBlur={() => useStore.setState({ hoveredCategory: null })}
                tabIndex={0}
                className={`panel group rounded-2xl p-6 transition-[border-color,transform] duration-300 ${
                  active ? 'border-violet/60 -translate-y-1' : ''
                } ${ci === skillCategories.length - 1 ? 'lg:col-span-1' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`hud ${active ? 'text-violet' : ''}`}>
                    {String(ci + 1).padStart(2, '0')} · {cat.short}
                  </span>
                  <span className="hud">{list.length}</span>
                </div>
                <h3 className="mt-4 font-display text-xl">{cat.label}</h3>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {list.map((s) => (
                    <li key={s.name} className={`chip ${active ? 'border-line-strong bg-fg/[0.05]' : ''}`} title={s.level}>
                      <span className={`size-1.5 rounded-full ${levelDot[s.level]}`} aria-hidden />
                      {s.name}
                      <span className="sr-only"> — {s.level}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          <div className="panel rounded-2xl p-6 sm:col-span-2 lg:col-span-2" data-reveal>
            <div className="flex items-center justify-between">
              <span className="hud">Certifications</span>
              <Award size={16} className="text-cyan" />
            </div>
            <ul className="mt-4 divide-y divide-line">
              {certifications.map((c) => (
                <li key={c.title} className="grid gap-1 py-4 md:grid-cols-12 md:gap-4">
                  <span className="font-medium md:col-span-6">{c.title}</span>
                  <span className="text-sm text-dim md:col-span-4">{c.topics}</span>
                  <span className="hud md:col-span-2 md:text-right">
                    {c.issuer.replace('LinkedIn ', 'LI ')} · {c.year}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-5" aria-hidden>
          {Object.entries(levelDot).map(([lvl, cls]) => (
            <span key={lvl} className="hud flex items-center gap-2">
              <span className={`size-1.5 rounded-full ${cls}`} /> {lvl}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
