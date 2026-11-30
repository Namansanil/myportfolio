import { Command, Menu } from 'lucide-react';
import { sections } from '../data/profile';
import { scrollToSection } from '../lib/scroll';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';

export function Monogram({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11" fill="#0e1116" stroke="#0e1116" strokeWidth="1.5" />
      <text x="20" y="25.5" textAnchor="middle" fontFamily="Unbounded Variable, sans-serif" fontWeight="700" fontSize="14" fill="#f4f2ec" letterSpacing="-0.5">
        NS
      </text>
      <circle cx="31" cy="9" r="2.2" fill="#3d35f5" />
    </svg>
  );
}

function SoundToggle() {
  const muted = useStore((s) => s.muted);
  return (
    <button
      type="button"
      onClick={() => {
        const next = !muted;
        useStore.getState().setMuted(next);
        if (!next) sfx.unmute();
      }}
      className="panel flex h-10 items-center gap-2 rounded-full px-3.5"
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      aria-pressed={!muted}
      data-magnetic
    >
      <span className="flex h-3.5 items-end gap-[2px]" aria-hidden>
        {[0.5, 1, 0.7, 0.35].map((h, i) => (
          <span
            key={i}
            className="w-[2px] rounded-full bg-fg transition-all"
            style={{
              height: muted ? '2px' : `${h * 100}%`,
              animation: muted ? 'none' : `sound-bar 0.9s ${i * 0.12}s ease-in-out infinite alternate`,
            }}
          />
        ))}
      </span>
      <span className="hud hidden text-fg sm:inline">{muted ? 'Sound off' : 'Sound on'}</span>
    </button>
  );
}

export default function Nav() {
  const active = useStore((s) => s.activeIndex);
  const progress = useStore((s) => s.pageProgress);
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  const go = (id: string) => {
    sfx.click();
    scrollToSection(id);
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="flex items-center justify-between px-4 py-4 md:px-10 md:py-6">
          <button
            type="button"
            onClick={() => go('home')}
            className="pointer-events-auto flex items-center gap-3"
            aria-label="Back to top"
            data-magnetic
          >
            <Monogram />
            <span className="hud hidden text-fg sm:inline">naman.sanil</span>
          </button>

          <nav className="panel pointer-events-auto hidden items-center gap-0.5 rounded-full p-1 lg:flex" aria-label="Sections">
            {sections.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(s.id)}
                onMouseEnter={() => sfx.hover()}
                aria-current={active === i ? 'true' : undefined}
                className={`rounded-full px-3.5 py-1.5 text-[0.82rem] transition-colors ${
                  active === i ? 'bg-fg/[0.09] text-fg' : 'text-dim hover:text-fg'
                }`}
              >
                {s.label}
              </button>
            ))}
          </nav>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sfx.open();
                useStore.setState({ paletteOpen: true });
              }}
              className="panel flex h-10 items-center gap-2 rounded-full px-3.5"
              aria-label="Open command palette"
              aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
              data-magnetic
            >
              <Menu size={15} className="lg:hidden" />
              <Command size={14} className="hidden lg:block" />
              <span className="hud text-fg">
                <span className="lg:hidden">Menu</span>
                <span className="hidden lg:inline">{isMac ? '⌘K' : 'Ctrl K'}</span>
              </span>
            </button>
            <SoundToggle />
          </div>
        </div>
        <div className="h-px bg-line">
          <div className="h-px origin-left bg-accent" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </header>

      {/* Section rail */}
      <nav className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 2xl:flex" aria-label="Section progress">
        {sections.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => go(s.id)}
            className="group flex items-center gap-3"
            aria-label={`Go to ${s.label}`}
          >
            <span className={`h-px transition-all duration-500 ${active === i ? 'w-6 bg-accent' : 'w-3 bg-line-strong group-hover:w-5'}`} />
            <span className={`hud text-[10px] transition-opacity ${active === i ? 'opacity-100 text-fg' : 'opacity-0 group-hover:opacity-100'}`}>
              {String(i).padStart(2, '0')} {s.label}
            </span>
          </button>
        ))}
      </nav>
    </>
  );
}
