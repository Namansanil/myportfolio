import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/scroll';
import { caps } from '../lib/capabilities';
import type { Metric } from '../data/profile';

export function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <div className="hud flex items-center gap-3" data-reveal>
      <span className="text-accent">{index}</span>
      <span className="h-px w-10 bg-line-strong" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

/** Counts from 0 to the metric's value the first time it scrolls into view. */
export function CountUp({ metric, className = '' }: { metric: Metric; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const decimals = metric.decimals ?? 0;
  const format = (v: number) => v.toFixed(decimals);
  const [shown, setShown] = useState(caps.reducedMotion ? format(metric.value) : format(0));

  useEffect(() => {
    const el = ref.current;
    if (!el || caps.reducedMotion) return;
    const counter = { v: 0 };
    const tween = gsap.to(counter, {
      v: metric.value,
      duration: 1.8,
      ease: 'expo.out',
      paused: true,
      onUpdate: () => setShown(format(counter.v)),
    });
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          tween.play();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metric.value]);

  return (
    <span ref={ref} className={className} aria-label={`${metric.prefix ?? ''}${metric.value}${metric.suffix ?? ''}`}>
      <span aria-hidden>
        {metric.prefix}
        {shown}
        {metric.suffix}
      </span>
    </span>
  );
}

export function GithubIcon({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

export function LinkedinIcon({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28z" />
    </svg>
  );
}

/** True once /resume.pdf is confirmed to exist (dev servers answer 200 + HTML for missing files). */
export function useResumeAvailable(url: string): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch(url, { method: 'HEAD' })
      .then((r) => {
        if (alive) setOk(r.ok && (r.headers.get('content-type') ?? '').includes('pdf'));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [url]);
  return ok;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
