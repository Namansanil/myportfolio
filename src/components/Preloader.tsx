import { useEffect, useRef, useState } from 'react';
import { caps, sceneEnabled } from '../lib/capabilities';
import { useStore } from '../lib/store';
import { gsap } from '../lib/scroll';

const LINES = ['init neural-field', `allocating ${caps.lite ? '5,000' : '14,000'} nodes`, 'wiring synapses', 'calibrating camera', 'ready'];
const MIN_MS = 1500;
const MAX_MS = 6000;

export default function Preloader() {
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(caps.reducedMotion);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (caps.reducedMotion) {
      useStore.setState({ introDone: true });
      return;
    }
    const start = performance.now();
    let raf = 0;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      setPct(100);
      gsap.to(root.current, {
        clipPath: 'inset(0 0 100% 0)',
        duration: 1.1,
        ease: 'expo.inOut',
        delay: 0.25,
        onStart: () => useStore.setState({ introDone: true }),
        onComplete: () => setGone(true),
      });
    };

    const tick = () => {
      const elapsed = performance.now() - start;
      const ready = !sceneEnabled || useStore.getState().sceneReady;
      // Ease toward 90% while waiting on the GPU, then snap to 100 once ready.
      const target = ready ? 100 : 90;
      const t = Math.min(1, elapsed / MIN_MS);
      setPct(Math.floor(target * (1 - Math.pow(1 - t, 3))));
      if ((ready && elapsed >= MIN_MS) || elapsed >= MAX_MS) finish();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (gone) return null;
  const lineCount = Math.min(LINES.length, Math.floor((pct / 100) * LINES.length) + 1);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-paper p-5 md:p-10"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      role="status"
      aria-label="Loading"
    >
      <div className="hud flex justify-between">
        <span>naman.sanil // portfolio</span>
        <span>{new Date().getFullYear()}</span>
      </div>
      <div className="font-mono text-[0.8rem] leading-6 text-dim">
        {LINES.slice(0, lineCount).map((l, i) => (
          <p key={l}>
            <span className="text-accent">&gt;</span> {l}
            {i === lineCount - 1 && pct < 100 ? <span className="ml-1 animate-blink">_</span> : <span className="text-faint"> ✓</span>}
          </p>
        ))}
      </div>
      <div className="flex items-end justify-between gap-6">
        <span className="font-display text-[clamp(4rem,16vw,12rem)] font-bold leading-none tracking-tighter">
          {String(pct).padStart(3, '0')}
        </span>
        <div className="mb-4 h-px flex-1 bg-line">
          <div className="h-px bg-accent transition-[width] duration-150" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}
