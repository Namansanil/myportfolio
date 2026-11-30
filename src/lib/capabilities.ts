/** Device + preference detection, evaluated once at startup. */

function query(q: string): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(q).matches
    : false;
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();

const coarse = query('(pointer: coarse)');
const narrow = typeof window !== 'undefined' && window.innerWidth < 768;
const lowCores = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 8) <= 4;

export const caps = {
  /** User asked for less motion (OS setting) or forced via ?reduced=1 */
  reducedMotion: query('(prefers-reduced-motion: reduce)') || params.has('reduced'),
  /** Touch-first device: no custom cursor, no hover-only affordances */
  coarsePointer: coarse,
  /** Smaller particle budget and no antialiasing (phones, low-core machines) */
  lite: params.has('lite') || coarse || narrow || lowCores,
  webgl: typeof document !== 'undefined' ? hasWebGL() : false,
  /** Dev-only perf overlay via ?debug */
  debug: params.has('debug'),
};

/** Whether the full 3D scene should run at all. */
export const sceneEnabled = caps.webgl && !caps.reducedMotion;
