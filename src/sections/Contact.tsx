import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, Phone, Send, Sparkles } from 'lucide-react';
import { profile } from '../data/profile';
import { GithubIcon, LinkedinIcon, SectionLabel, copyText } from '../components/ui';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';

export default function Contact() {
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);
  const [draft, setDraft] = useState({ name: '', subject: '', message: '' });

  const copy = async (what: 'email' | 'phone') => {
    const ok = await copyText(what === 'email' ? profile.email : profile.phone);
    if (ok) {
      sfx.click();
      setCopied(what);
      window.setTimeout(() => setCopied(null), 1800);
    }
  };

  const mailto = (() => {
    const subject = draft.subject || (draft.name ? `Hello from ${draft.name}` : 'Hello Naman');
    const body = [draft.message, draft.name ? `\n— ${draft.name}` : ''].join('');
    return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  })();

  return (
    <section id="contact" className="relative flex min-h-[100svh] flex-col justify-center py-28 md:py-40">
      <div className="section-shell">
        <SectionLabel index="06" label="Contact" />
        <h2 className="mt-6 text-[clamp(2.8rem,8.5vw,8rem)] font-bold leading-[0.88] tracking-[-0.03em]" data-reveal>
          Let&apos;s build
          <br />
          <span className="text-outline">something</span>
          <br />
          <span className="text-accent">that thinks.</span>
        </h2>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <button
              type="button"
              data-magnetic
              data-cursor="Copy"
              onMouseEnter={() => {
                useStore.setState({ scatter: 1 });
                sfx.hover();
              }}
              onMouseLeave={() => useStore.setState({ scatter: 0 })}
              onFocus={() => useStore.setState({ scatter: 1 })}
              onBlur={() => useStore.setState({ scatter: 0 })}
              onClick={() => copy('email')}
              className="group flex w-full items-center justify-between gap-4 rounded-3xl border border-line-strong p-6 text-left transition-colors hover:border-accent md:p-8"
              data-reveal
            >
              <span>
                <span className="hud flex items-center gap-2">
                  <Mail size={12} /> Email — click to copy
                </span>
                <span className="mt-3 block font-display text-[clamp(1rem,1.7vw,1.6rem)] [overflow-wrap:break-word] group-hover:text-accent">
                  {profile.email.split('@')[0]}@<wbr />
                  {profile.email.split('@')[1]}
                </span>
              </span>
              <span className="grid size-12 shrink-0 place-items-center rounded-full border border-line-strong group-hover:border-accent group-hover:bg-accent group-hover:text-paper">
                {copied === 'email' ? <Check size={18} /> : <Copy size={18} />}
              </span>
            </button>
            <p className="sr-only" aria-live="polite">
              {copied ? `${copied} copied to clipboard` : ''}
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2" data-reveal>
              <button
                type="button"
                onClick={() => copy('phone')}
                className="panel flex items-center justify-between rounded-2xl p-5 text-left"
              >
                <span>
                  <span className="hud flex items-center gap-2">
                    <Phone size={12} /> Phone
                  </span>
                  <span className="mt-2 block font-mono text-sm">{profile.phone}</span>
                </span>
                {copied === 'phone' ? <Check size={16} className="text-accent" /> : <Copy size={16} className="text-dim" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.open();
                  useStore.getState().openChat();
                }}
                className="panel flex items-center justify-between rounded-2xl p-5 text-left transition-colors hover:border-cyan/60"
              >
                <span>
                  <span className="hud flex items-center gap-2 text-cyan">
                    <Sparkles size={12} /> AI twin
                  </span>
                  <span className="mt-2 block text-sm">Ask me anything, instantly</span>
                </span>
                <ArrowUpRight size={16} className="text-cyan" />
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3" data-reveal>
              <a href={profile.socials.github} target="_blank" rel="noopener noreferrer" className="btn-ghost" data-magnetic>
                <GithubIcon size={16} /> GitHub
              </a>
              {profile.socials.linkedin && (
                <a href={profile.socials.linkedin} target="_blank" rel="noopener noreferrer" className="btn-ghost" data-magnetic>
                  <LinkedinIcon size={16} /> LinkedIn
                </a>
              )}
              <span className="hud ml-1">
                {profile.location} · {profile.timezone}
              </span>
            </div>
          </div>

          <form
            className="panel rounded-3xl p-6 md:p-8 lg:col-span-6"
            data-reveal
            onSubmit={(e) => {
              e.preventDefault();
              sfx.click();
              window.location.href = mailto;
            }}
          >
            <p className="hud">Draft an email</p>
            <p className="mt-2 text-sm text-dim">Opens in your mail app, pre-filled. Nothing is sent from this page.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="hud">Your name</span>
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="mt-2 w-full rounded-xl border border-line bg-fg/[0.03] px-4 py-3 outline-none transition-colors focus:border-accent"
                  autoComplete="name"
                />
              </label>
              <label className="block">
                <span className="hud">Subject</span>
                <input
                  value={draft.subject}
                  onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                  className="mt-2 w-full rounded-xl border border-line bg-fg/[0.03] px-4 py-3 outline-none transition-colors focus:border-accent"
                  placeholder="Project, role, idea…"
                />
              </label>
            </div>
            <label className="mt-4 block">
              <span className="hud">Message</span>
              <textarea
                value={draft.message}
                onChange={(e) => setDraft({ ...draft, message: e.target.value })}
                rows={5}
                required
                className="mt-2 w-full resize-none rounded-xl border border-line bg-fg/[0.03] px-4 py-3 outline-none transition-colors focus:border-accent"
                placeholder="What are we building?"
              />
            </label>
            <button type="submit" className="btn-primary mt-6 w-full sm:w-auto" data-magnetic>
              Open in mail app <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
