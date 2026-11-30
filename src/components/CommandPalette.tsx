import { Command } from 'cmdk';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, AtSign, Copy, FileText, FolderOpen, Sparkles, SquareTerminal, Volume2, VolumeX } from 'lucide-react';
import { profile, projects, sections } from '../data/profile';
import { scrollToSection } from '../lib/scroll';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';
import { GithubIcon, LinkedinIcon, copyText } from './ui';

const itemCls =
  'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-dim aria-selected:bg-fg/[0.07] aria-selected:text-fg data-[disabled=true]:opacity-40';

export default function CommandPalette() {
  const open = useStore((s) => s.paletteOpen);
  const muted = useStore((s) => s.muted);
  const close = () => useStore.setState({ paletteOpen: false });

  const run = (fn: () => void) => {
    sfx.click();
    close();
    // let the dialog close before scrolling/opening the next layer
    window.setTimeout(fn, 60);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[14vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-paper/70 backdrop-blur-sm" onClick={close} aria-hidden />
          <motion.div
            initial={{ y: 14, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 8, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl"
          >
            <Command
              label="Command palette"
              loop
              className="overflow-hidden rounded-2xl border border-line-strong bg-card/95 shadow-[0_30px_90px_-24px_rgba(20,24,40,0.28)]"
              onKeyDown={(e) => {
                if (e.key === 'Escape') close();
              }}
              filter={(value, search) => {
                if (search.startsWith('>')) return value.includes('terminal') ? 1 : 0;
                return value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0;
              }}
            >
              <div className="flex items-center gap-3 border-b border-line px-4">
                <span className="hud text-accent">⌘</span>
                <Command.Input
                  autoFocus
                  placeholder="Jump to… or type > for the terminal"
                  className="h-14 flex-1 bg-transparent text-[0.95rem] text-fg outline-none placeholder:text-faint"
                  onValueChange={(v) => {
                    if (v === '>') run(() => useStore.setState({ terminalOpen: true }));
                  }}
                />
                <kbd className="hud rounded border border-line px-1.5 py-0.5 text-[10px]">esc</kbd>
              </div>
              <Command.List className="scroll-thin max-h-[52vh] overflow-y-auto p-2" data-lenis-prevent>
                <Command.Empty className="px-3 py-8 text-center text-sm text-dim">Nothing matches — try “projects”.</Command.Empty>

                <Command.Group heading="Ask" className="[&_[cmdk-group-heading]]:hud [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2">
                  <Command.Item value="ask ai twin chat question" className={itemCls} onSelect={() => run(() => useStore.getState().openChat())}>
                    <Sparkles size={16} className="text-cyan" /> Ask my AI twin anything
                    <ArrowRight size={14} className="ml-auto" />
                  </Command.Item>
                </Command.Group>

                <Command.Group heading="Navigate" className="[&_[cmdk-group-heading]]:hud [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2">
                  {sections.map((s, i) => (
                    <Command.Item key={s.id} value={`go ${s.label} section`} className={itemCls} onSelect={() => run(() => scrollToSection(s.id))}>
                      <span className="hud w-6 text-faint">{String(i).padStart(2, '0')}</span> {s.label}
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group heading="Case studies" className="[&_[cmdk-group-heading]]:hud [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2">
                  {projects.map((p) => (
                    <Command.Item
                      key={p.id}
                      value={`open case study ${p.shortTitle} ${p.title} ${p.tech.join(' ')}`}
                      className={itemCls}
                      onSelect={() => run(() => useStore.setState({ openProject: p.id }))}
                    >
                      <FolderOpen size={16} style={{ color: p.accent }} /> {p.shortTitle}
                      <span className="ml-auto text-xs text-faint">{p.category}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group heading="Do" className="[&_[cmdk-group-heading]]:hud [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2">
                  <Command.Item value="copy email address contact" className={itemCls} onSelect={() => run(() => void copyText(profile.email))}>
                    <Copy size={16} /> Copy email <span className="ml-auto font-mono text-xs text-faint">{profile.email}</span>
                  </Command.Item>
                  <Command.Item value="email compose mail" className={itemCls} onSelect={() => run(() => (window.location.href = `mailto:${profile.email}`))}>
                    <AtSign size={16} /> Write an email
                  </Command.Item>
                  <Command.Item value="github profile code" className={itemCls} onSelect={() => run(() => window.open(profile.socials.github, '_blank', 'noopener'))}>
                    <GithubIcon size={16} /> GitHub
                  </Command.Item>
                  {profile.socials.linkedin && (
                    <Command.Item value="linkedin profile" className={itemCls} onSelect={() => run(() => window.open(profile.socials.linkedin, '_blank', 'noopener'))}>
                      <LinkedinIcon size={16} /> LinkedIn
                    </Command.Item>
                  )}
                  <Command.Item value="resume cv pdf" className={itemCls} onSelect={() => run(() => window.open(profile.resumeUrl, '_blank', 'noopener'))}>
                    <FileText size={16} /> Résumé
                  </Command.Item>
                  <Command.Item
                    value="toggle sound audio mute"
                    className={itemCls}
                    onSelect={() =>
                      run(() => {
                        useStore.getState().setMuted(!muted);
                        if (muted) sfx.unmute();
                      })
                    }
                  >
                    {muted ? <Volume2 size={16} /> : <VolumeX size={16} />} {muted ? 'Turn sound on' : 'Turn sound off'}
                  </Command.Item>
                  <Command.Item value="terminal shell console hacker" className={itemCls} onSelect={() => run(() => useStore.setState({ terminalOpen: true }))}>
                    <SquareTerminal size={16} className="text-accent" /> Open the terminal
                    <kbd className="hud ml-auto rounded border border-line px-1.5 py-0.5 text-[10px]">`</kbd>
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
