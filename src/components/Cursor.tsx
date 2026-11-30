import { useEffect, useRef, useState } from 'react';
import { caps } from '../lib/capabilities';

/**
 * Dot + trailing ring. The ring snaps toward [data-magnetic] elements (which
 * also lean toward the pointer) and shows a label for [data-cursor="…"].
 * Disabled on touch devices and for reduced motion — the native cursor stays.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const labelRef = useRef('');
  const enabled = !caps.coarsePointer && !caps.reducedMotion;

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pos };
    let target: HTMLElement | null = null;
    let raf = 0;
    let visible = false;
    let down = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        dot.current?.style.setProperty('opacity', '1');
        ring.current?.style.setProperty('opacity', '1');
      }
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-magnetic], [data-cursor], a, button, input, textarea, [role="button"]');
      if (el !== target) {
        if (target?.hasAttribute('data-magnetic')) target.style.transform = '';
        target = el ?? null;
        labelRef.current = el?.getAttribute('data-cursor') ?? '';
        setLabel(labelRef.current);
        ring.current?.setAttribute('data-state', el ? (el.matches('input, textarea') ? 'text' : 'hover') : 'idle');
      }
      if (target?.hasAttribute('data-magnetic')) {
        const r = target.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        target.style.transform = `translate(${dx * 0.18}px, ${dy * 0.25}px)`;
        target.style.transition =
          'transform 0.3s cubic-bezier(0.16,1,0.3,1), box-shadow 0.25s, background-color 0.2s, border-color 0.2s, color 0.2s';
      }
    };
    const onLeave = () => {
      visible = false;
      dot.current?.style.setProperty('opacity', '0');
      ring.current?.style.setProperty('opacity', '0');
    };
    const onDown = () => {
      down = true;
    };
    const onUp = () => {
      down = false;
    };

    const tick = () => {
      let tx = pos.x;
      let ty = pos.y;
      let w = 34;
      let h = 34;
      if (target?.hasAttribute('data-magnetic')) {
        const r = target.getBoundingClientRect();
        tx = r.left + r.width / 2 + (pos.x - (r.left + r.width / 2)) * 0.15;
        ty = r.top + r.height / 2 + (pos.y - (r.top + r.height / 2)) * 0.15;
        w = r.width + 14;
        h = r.height + 14;
      } else if (ring.current?.getAttribute('data-state') === 'hover') {
        w = h = 54;
      }
      if (labelRef.current) w = h = 84;
      ringPos.x += (tx - ringPos.x) * 0.2;
      ringPos.y += (ty - ringPos.y) * 0.2;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${down ? 0.6 : 1})`;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
        ring.current.style.width = `${w}px`;
        ring.current.style.height = `${h}px`;
        ring.current.style.borderRadius = target?.hasAttribute('data-magnetic') ? '999px' : '50%';
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div
        ref={ring}
        data-state="idle"
        className="pointer-events-none fixed left-0 top-0 z-[200] grid place-items-center border border-fg/35 opacity-0 transition-[width,height,border-color,background-color,opacity,border-radius] duration-300 ease-out data-[state=hover]:border-accent data-[state=hover]:bg-accent/5 data-[state=text]:opacity-0"
        style={{ width: 34, height: 34 }}
        aria-hidden
      >
        {label && <span className="hud text-[10px] text-fg">{label}</span>}
      </div>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[201] size-1.5 rounded-full bg-accent opacity-0" aria-hidden />
    </>
  );
}
