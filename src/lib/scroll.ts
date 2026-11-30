import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { sections, type SectionId } from '../data/profile';
import { caps } from './capabilities';
import { useStore } from './store';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Where we are in the section sequence.
 * `floatIndex` is a sum of per-boundary transitions: the morph into section k
 * starts when its top edge rises past 95% of the viewport and completes at 35%.
 * That makes it continuous, reversible and independent of section height.
 */
function measure() {
  const vh = window.innerHeight;
  const mid = vh * 0.5;
  let active = 0;
  let floatIndex = 0;
  let sectionLocal = 0;

  for (let i = 0; i < sections.length; i++) {
    const el = document.getElementById(sections[i].id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (i > 0) floatIndex += smooth(clamp01((vh * 0.95 - rect.top) / (vh * 0.6)));
    if (rect.top <= mid) {
      active = i;
      sectionLocal = clamp01((mid - rect.top) / Math.max(1, rect.height));
    }
  }

  const max = document.documentElement.scrollHeight - vh;
  const pageProgress = max > 0 ? clamp01(window.scrollY / max) : 0;
  const state = useStore.getState();
  if (
    state.activeIndex !== active ||
    Math.abs(state.floatIndex - floatIndex) > 1e-4 ||
    Math.abs(state.sectionLocal - sectionLocal) > 1e-4 ||
    state.pageProgress !== pageProgress
  ) {
    useStore.setState({ activeIndex: active, floatIndex, sectionLocal, pageProgress });
  }
}

export function initScroll(): () => void {
  if (!caps.reducedMotion) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.on('scroll', () => {
      ScrollTrigger.update();
      measure();
    });
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', measure);
      lenis?.destroy();
      lenis = null;
    };
  }

  const onScroll = () => measure();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  measure();
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
}

export function scrollToSection(id: SectionId | string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView({ behavior: caps.reducedMotion ? 'auto' : 'smooth' });
}

export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

export { gsap, ScrollTrigger };
