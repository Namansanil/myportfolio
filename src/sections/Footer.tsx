import { ArrowUp } from 'lucide-react';
import { profile } from '../data/profile';
import { scrollToSection } from '../lib/scroll';
import { useStore } from '../lib/store';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-line">
      <div className="section-shell flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <p className="hud">
          © {new Date().getFullYear()} {profile.name} · Built with React Three Fiber, GSAP & Claude
        </p>
        <div className="flex items-center gap-3">
          <button type="button" className="hud hover:text-fg" onClick={() => useStore.setState({ terminalOpen: true })}>
            &gt;_ terminal
          </button>
          <span className="text-faint" aria-hidden>
            ·
          </span>
          <button type="button" onClick={() => scrollToSection('home')} className="hud flex items-center gap-2 hover:text-fg" data-magnetic>
            Back to top <ArrowUp size={12} />
          </button>
        </div>
      </div>
    </footer>
  );
}
