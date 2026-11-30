import { GraduationCap, MapPin } from 'lucide-react';
import { impactMetrics, profile } from '../data/profile';
import { CountUp, SectionLabel } from '../components/ui';

export default function About() {
  return (
    <section id="about" className="relative py-28 md:py-44">
      <div className="section-shell grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <SectionLabel index="01" label="About" />
          <h2 className="mt-6 text-[clamp(2.4rem,5.6vw,4.6rem)] font-bold leading-[0.95]" data-reveal>
            Production
            <br />
            engineer.
            <br />
            <span className="text-cyan">AI by training.</span>
          </h2>

          <div className="mt-8 space-y-5 text-[1.02rem] leading-relaxed text-dim">
            {profile.about.map((p) => (
              <p key={p.slice(0, 24)} data-reveal>
                {p}
              </p>
            ))}
          </div>

          <div className="panel mt-8 flex items-start gap-4 rounded-2xl p-5" data-reveal>
            <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-fg/[0.03] text-accent">
              <GraduationCap size={20} />
            </div>
            <div>
              <p className="font-medium">{profile.education.degree}</p>
              <p className="mt-1 text-sm text-dim">
                {profile.education.school} · {profile.education.status} · SGPA {profile.education.sgpa}
              </p>
              <p className="hud mt-3 flex items-center gap-2">
                <MapPin size={12} /> {profile.location}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 lg:pl-8">
          <div className="grid grid-cols-2 overflow-hidden rounded-3xl border border-line">
            {impactMetrics.map((m, i) => (
              <div
                key={m.label}
                className={`bg-paper/30 p-6 shadow-[inset_0_0_0_0.5px_var(--color-line-strong)] md:p-8 ${i === 0 ? 'col-span-2' : ''}`}
                data-reveal
              >
                <p className="hud">{m.label}</p>
                <CountUp
                  metric={m}
                  className={`mt-3 block font-display font-bold leading-none tracking-tight ${
                    i === 0 ? 'text-[clamp(4rem,11vw,8.5rem)] text-accent' : 'text-[clamp(2.4rem,5vw,3.6rem)]'
                  }`}
                />
                <p className="mt-3 text-sm text-dim">{m.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 divide-y divide-line border-y border-line">
            {profile.focusAreas.map((f, i) => (
              <div key={f.title} className="grid gap-2 py-6 md:grid-cols-12 md:gap-6" data-reveal>
                <span className="hud md:col-span-1">0{i + 1}</span>
                <h3 className="font-display text-lg md:col-span-4">{f.title}</h3>
                <p className="text-sm leading-relaxed text-dim md:col-span-7">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
