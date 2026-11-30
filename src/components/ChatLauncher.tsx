import { Sparkles } from 'lucide-react';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';

/** Floating "Ask my AI twin" pill. Lives in the main bundle; the chat panel itself is lazy-loaded. */
export default function ChatLauncher() {
  const open = useStore((s) => s.chatOpen);
  const introDone = useStore((s) => s.introDone);
  // The hero has its own "Ask my AI twin" CTA, so the pill appears once you scroll past it.
  const pastHero = useStore((s) => s.activeIndex > 0);
  const shown = introDone && !open && pastHero;
  return (
    <button
      type="button"
      onClick={() => {
        sfx.open();
        useStore.getState().openChat();
      }}
      onMouseEnter={() => sfx.hover()}
      className={`panel fixed bottom-4 right-4 z-[70] flex items-center gap-2.5 rounded-full py-2.5 pl-3 pr-4 transition-[opacity,translate] duration-500 md:bottom-6 md:right-6 ${
        shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
      aria-label="Ask my AI twin"
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
      data-magnetic
    >
      <span className="relative grid size-7 place-items-center rounded-full bg-accent text-paper">
        <Sparkles size={14} />
        <span className="absolute inset-0 rounded-full animate-pulse-dot" aria-hidden />
      </span>
      <span className="text-sm font-medium">Ask my AI twin</span>
    </button>
  );
}
