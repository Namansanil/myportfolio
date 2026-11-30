import { Suspense, lazy, useEffect, useState } from 'react';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';

// Each overlay (and framer-motion / cmdk with it) loads the first time it's opened, then stays mounted.
const CaseStudy = lazy(() => import('../sections/CaseStudy'));
const CommandPalette = lazy(() => import('./CommandPalette'));
const Terminal = lazy(() => import('./Terminal'));
const AIChat = lazy(() => import('./AIChat'));

function useEverOpened(flag: boolean) {
  const [ever, setEver] = useState(flag);
  useEffect(() => {
    if (flag) setEver(true);
  }, [flag]);
  return ever || flag;
}

function useHotkeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const next = !useStore.getState().paletteOpen;
        if (next) sfx.open();
        useStore.setState({ paletteOpen: next, terminalOpen: false });
      } else if (e.key === '`' && !typing) {
        e.preventDefault();
        useStore.setState((s) => ({ terminalOpen: !s.terminalOpen, paletteOpen: false }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

export default function Overlays() {
  useHotkeys();
  const caseStudy = useEverOpened(useStore((s) => s.openProject !== null));
  const palette = useEverOpened(useStore((s) => s.paletteOpen));
  const terminal = useEverOpened(useStore((s) => s.terminalOpen));
  const chat = useEverOpened(useStore((s) => s.chatOpen));

  // Warm the chunks while the browser is idle so first opens feel instant.
  useEffect(() => {
    const warm = () => {
      void import('../sections/CaseStudy');
      void import('./CommandPalette');
      void import('./AIChat');
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(warm) : window.setTimeout(warm, 2500);
    return () => {
      if (!w.requestIdleCallback) window.clearTimeout(id);
    };
  }, []);

  return (
    <Suspense fallback={null}>
      {caseStudy && <CaseStudy />}
      {palette && <CommandPalette />}
      {terminal && <Terminal />}
      {chat && <AIChat />}
    </Suspense>
  );
}
