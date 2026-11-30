import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, FileText, Sparkles } from 'lucide-react';
import { profile } from '../data/profile';
import { gsap, scrollToSection } from '../lib/scroll';
import { caps, sceneEnabled } from '../lib/capabilities';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';
import { useResumeAvailable } from '../components/ui';

function Letters({ word }: { word: string }) {
  return (
    <>
      {word.split('').map((ch, i) => (
        <span key={i} data-letter className="inline-block will-change-transform">
          {ch}
        </span>
      ))}
    </>
  );
}

function RoleCycler() {
  const [i, setI] = useState(0);
  const [text, setText] = useState<string>(profile.roles[0]);

  useEffect(() => {
    const id = window.setInterval(() => setI((v) => (v + 1) % profile.roles.length), 3200);
    return () => window.clearInterval(id);
  }, []);

  // Typewriter: delete + retype each role
  useEffect(() => {
    const target = profile.roles[i];
    if (caps.reducedMotion) {
      setText(target);
      return;
    }
    let frame = 0;
    let current = text;
    let deleting = !target.startsWith(current) || current === target;
    const id = window.setInterval(() => {
      frame++;
      if (deleting) {
        current = current.slice(0, -1);
        if (current.length === 0 || target.startsWith(current)) deleting = false;
      } else if (current.length < target.length) {
        current = target.slice(0, current.length + 1);
      } else {
        window.clearInterval(id);
      }
      setText(current);
      if (frame > 200) window.clearInterval(id);
    }, 28);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  return (
    <span className="text-fg" aria-live="polite">
      {text}
      <span className="ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-accent animate-blink" aria-hidden />
    </span>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const introDone = useStore((s) => s.introDone);
  const resume = useResumeAvailable(profile.resumeUrl);

  useEffect(() => {
    const el = root.current;
    if (!el || !introDone || caps.reducedMotion) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('[data-letter]', { yPercent: 115, rotate: 6, duration: 1.4, stagger: 0.045 })
        .from('[data-hero-fade]', { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, '-=1.0')
        .from('[data-hero-hud]', { autoAlpha: 0, duration: 1.2, stagger: 0.1 }, '-=0.9');
    }, el);
    return () => ctx.revert();
  }, [introDone]);

  return (
    <section
      id="home"
      ref={root}
      className="relative flex min-h-[100svh] flex-col justify-end pb-14 pt-28 md:pb-16"
      style={{ visibility: introDone || caps.reducedMotion ? 'visible' : 'hidden' }}
    >
      {/* Readability gradient: keeps the brain visible but the type crisp */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-paper via-paper/60 to-transparent" aria-hidden />

      {/* HUD readouts */}
      <div className="pointer-events-none absolute right-5 top-28 hidden text-right [text-shadow:0_0_10px_#f4f2ec,0_0_18px_#f4f2ec] md:right-10 md:block" aria-hidden>
        <p className="hud" data-hero-hud>neural-field // {sceneEnabled ? 'online' : 'static mode'}</p>
        <p className="hud mt-1" data-hero-hud>
          {sceneEnabled ? (
            <>
              nodes <span className="text-fg">{caps.lite ? '5,000' : '14,000'}</span> ·{' '}
            </>
          ) : null}
          p50 <span className="text-accent">281ms</span>
        </p>
        <p className="hud mt-1" data-hero-hud>
          13.09°N 74.79°E · {profile.timezone.split(' ')[0]}
        </p>
      </div>

      <div className="section-shell">
        <div className="hud mb-6 flex items-center gap-3" data-hero-fade>
          <span className="size-2 rounded-full bg-accent animate-pulse-dot" aria-hidden />
          {profile.availability}
        </div>

        <h1
          aria-label={profile.shortName}
          className="select-none font-display text-[clamp(3.4rem,15.5vw,14.5rem)] font-bold leading-[0.8] tracking-[-0.045em]"
        >
          <span className="block overflow-hidden pb-[0.04em]" aria-hidden>
            <Letters word="NAMAN" />
          </span>
          <span className="block overflow-hidden pb-[0.06em] text-outline" aria-hidden>
            <Letters word="SANIL" />
          </span>
        </h1>

        <div className="mt-8 grid items-end gap-8 md:mt-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="max-w-xl font-display text-xl leading-snug md:text-[1.7rem]" data-hero-fade>
              {profile.headline}
            </p>
            <p className="hud mt-4 min-h-5 normal-case tracking-[0.06em]" data-hero-fade>
              <span className="uppercase tracking-[0.14em]">I am a&nbsp;</span>
              <RoleCycler />
            </p>
          </div>

          <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-end" data-hero-fade>
            <button
              type="button"
              data-magnetic
              className="btn-primary"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.click();
                scrollToSection('projects');
              }}
            >
              Explore the work <ArrowDownRight size={18} />
            </button>
            <button
              type="button"
              data-magnetic
              className="btn-ghost"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.open();
                useStore.getState().openChat();
              }}
            >
              <Sparkles size={16} className="text-cyan" /> Ask my AI twin
            </button>
            {resume && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic
                className="btn-ghost"
                onMouseEnter={() => sfx.hover()}
              >
                <FileText size={16} /> Résumé
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex" aria-hidden data-hero-hud>
        <span className="hud text-[10px]">scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-line">
          <span className="absolute inset-x-0 top-0 h-1/2 bg-accent animate-drip" />
        </span>
      </div>
    </section>
  );
}
