import { Suspense, lazy, useEffect } from 'react';
import { initScroll } from './lib/scroll';
import { initReveals } from './lib/reveal';
import { sceneEnabled } from './lib/capabilities';
import StaticBackdrop from './components/StaticBackdrop';
import Preloader from './components/Preloader';
import Nav from './components/Nav';
import Hero from './sections/Hero';
import About from './sections/About';
import Skills from './sections/Skills';
import Projects from './sections/Projects';
import Experience from './sections/Experience';
import GitHubStats from './sections/GitHubStats';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import Overlays from './components/Overlays';
import ChatLauncher from './components/ChatLauncher';
import Cursor from './components/Cursor';

const Scene = lazy(() => import('./three/Scene'));

export default function App() {
  useEffect(() => initScroll(), []);
  useEffect(() => initReveals(), []);

  return (
    <div className="grain relative">
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      <StaticBackdrop showNodes={!sceneEnabled} />
      {sceneEnabled && (
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      )}
      <Preloader />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <GitHubStats />
        <Contact />
      </main>
      <Footer />
      <ChatLauncher />
      <Overlays />
      <Cursor />
    </div>
  );
}
