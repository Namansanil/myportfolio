import { create } from 'zustand';
import type { SkillCategory } from '../data/profile';

function readMuted(): boolean {
  try {
    return window.localStorage.getItem('ns-muted') !== 'false';
  } catch {
    return true;
  }
}

export interface AppState {
  /** Index of the section whose area holds the viewport midline. */
  activeIndex: number;
  /**
   * Continuous position through the sections, e.g. 2.4 = 40% of the way
   * from section 2's shape to section 3's. Drives the particle morph.
   */
  floatIndex: number;
  /** 0..1 progress through the active section. */
  sectionLocal: number;
  /** 0..1 progress through the whole page. */
  pageProgress: number;
  /** Which project card is currently centred in the viewport (drives the orbit). */
  focusedProject: number;

  hoveredCategory: SkillCategory | null;
  hoveredProject: string | null;
  openProject: string | null;
  /** 0..1 — the contact CTA "explodes" the monogram while hovered */
  scatter: number;
  /** GitHub public events per day (30), feeds the terrain shape. */
  githubSeries: number[] | null;

  sceneReady: boolean;
  /** Preloader finished — hero intro may play. */
  introDone: boolean;
  muted: boolean;
  paletteOpen: boolean;
  terminalOpen: boolean;
  chatOpen: boolean;
  chatSeed: string | null;

  setMuted: (muted: boolean) => void;
  openChat: (seed?: string) => void;
}

export const useStore = create<AppState>((set) => ({
  activeIndex: 0,
  floatIndex: 0,
  sectionLocal: 0,
  pageProgress: 0,
  focusedProject: 0,
  hoveredCategory: null,
  hoveredProject: null,
  openProject: null,
  scatter: 0,
  githubSeries: null,
  sceneReady: false,
  introDone: false,
  muted: readMuted(),
  paletteOpen: false,
  terminalOpen: false,
  chatOpen: false,
  chatSeed: null,

  setMuted: (muted) => {
    try {
      window.localStorage.setItem('ns-muted', String(muted));
    } catch {
      /* storage blocked — keep it in memory only */
    }
    set({ muted });
  },
  openChat: (seed) => set({ chatOpen: true, chatSeed: seed ?? null, paletteOpen: false, terminalOpen: false }),
}));

if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('debug')) {
  (window as unknown as { __ns: typeof useStore }).__ns = useStore;
}
