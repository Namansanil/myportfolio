import { useEffect, useState } from 'react';
import { ArrowUpRight, GitFork, Star } from 'lucide-react';
import type { GithubStats } from '../../api/github';
import { profile } from '../data/profile';
import { CountUp, GithubIcon, SectionLabel } from '../components/ui';
import { useStore } from '../lib/store';

const LANG_COLORS = ['#3D35F5', '#0F766E', '#6D28D9', '#0284C7', '#DB2777', '#D97706'];

function ago(iso: string): string {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)}d ago`;
  if (s < 86400 * 365) return `${Math.round(s / (86400 * 30))}mo ago`;
  return `${Math.round(s / (86400 * 365))}y ago`;
}

type State = { status: 'loading' } | { status: 'error' } | { status: 'ok'; data: GithubStats };

export default function GitHubStats() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let alive = true;
    fetch('/api/github')
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const data = (await r.json()) as GithubStats;
        if (!alive) return;
        setState({ status: 'ok', data });
        useStore.setState({ githubSeries: data.activityByDay });
      })
      .catch(() => alive && setState({ status: 'error' }));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section id="github" className="relative py-28 md:py-44">
      <div className="section-shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel index="05" label="Open source" />
            <h2 className="mt-6 text-[clamp(2.4rem,5.6vw,4.6rem)] font-bold leading-[0.95]" data-reveal>
              Live from
              <br />
              <span className="text-accent">GitHub.</span>
            </h2>
          </div>
          <a
            href={profile.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
            data-magnetic
            data-reveal
          >
            <GithubIcon size={16} /> @{profile.githubUsername} <ArrowUpRight size={16} />
          </a>
        </div>

        {state.status === 'loading' && (
          <div className="mt-14 grid gap-4 md:grid-cols-3" aria-busy="true" aria-label="Loading GitHub stats">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="panel h-36 animate-pulse rounded-2xl" />
            ))}
          </div>
        )}

        {state.status === 'error' && (
          <div className="panel mt-14 rounded-2xl p-8" data-reveal>
            <p className="font-display text-xl">The live feed is resting.</p>
            <p className="mt-2 text-dim">
              GitHub stats couldn't load right now — the full profile is one click away.
            </p>
          </div>
        )}

        {state.status === 'ok' && <Stats data={state.data} />}
      </div>
    </section>
  );
}

function Stats({ data }: { data: GithubStats }) {
  const peak = Math.max(1, ...data.activityByDay);
  return (
    <div className="mt-14 grid gap-4 lg:grid-cols-12">
      <div className="panel rounded-3xl p-6 lg:col-span-4" data-reveal>
        <div className="flex items-center gap-4">
          {data.user.avatarUrl && (
            <img
              src={data.user.avatarUrl}
              alt=""
              width={56}
              height={56}
              loading="lazy"
              className="size-14 rounded-2xl border border-line"
            />
          )}
          <div>
            <p className="font-display text-lg">{data.user.name ?? data.user.login}</p>
            <p className="hud">@{data.user.login}</p>
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
          {[
            { label: 'Repos', value: data.user.publicRepos },
            { label: 'Stars', value: data.totals.stars },
            { label: 'Followers', value: data.user.followers },
          ].map((s) => (
            <div key={s.label} className="bg-card/90 p-4">
              <dt className="hud text-[10px]">{s.label}</dt>
              <dd>
                <CountUp metric={{ value: s.value, label: s.label, detail: '' }} className="mt-1 block font-display text-2xl font-bold" />
              </dd>
            </div>
          ))}
        </dl>

        {data.languages.length > 0 && (
          <div className="mt-6">
            <p className="hud">Languages by repo</p>
            <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-line" role="img" aria-label={data.languages.map((l) => `${l.name} ${l.pct}%`).join(', ')}>
              {data.languages.map((l, i) => (
                <span key={l.name} style={{ width: `${l.pct}%`, background: LANG_COLORS[i % LANG_COLORS.length] }} />
              ))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
              {data.languages.map((l, i) => (
                <li key={l.name} className="flex items-center gap-1.5 text-xs text-dim">
                  <span className="size-2 rounded-full" style={{ background: LANG_COLORS[i % LANG_COLORS.length] }} aria-hidden />
                  {l.name} <span className="text-faint">{l.pct}%</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6">
          <p className="hud">Public activity · 30 days</p>
          <div className="mt-3 flex h-14 items-end gap-[3px]" role="img" aria-label={`${data.activityByDay.reduce((a, b) => a + b, 0)} public events in the last 30 days`}>
            {data.activityByDay.map((v, i) => (
              <span
                key={i}
                className="flex-1 rounded-sm"
                style={{
                  height: `${Math.max(6, (v / peak) * 100)}%`,
                  background: v ? 'var(--color-accent)' : 'var(--color-line)',
                  opacity: v ? 0.35 + (v / peak) * 0.65 : 1,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
        {data.repos.map((r) => (
          <a
            key={r.name}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="panel group flex flex-col rounded-2xl p-5 transition-colors hover:border-cyan/50"
            data-reveal
            data-cursor="View"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[0.92rem] text-fg group-hover:text-cyan">{r.name}</p>
              <ArrowUpRight size={16} className="shrink-0 text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan" />
            </div>
            <p className="mt-2 line-clamp-2 flex-1 text-sm text-dim">{r.description ?? 'No description yet.'}</p>
            <div className="hud mt-4 flex items-center gap-4 normal-case tracking-normal">
              {r.language && <span>{r.language}</span>}
              <span className="flex items-center gap-1">
                <Star size={12} /> {r.stars}
              </span>
              <span className="flex items-center gap-1">
                <GitFork size={12} /> {r.forks}
              </span>
              <span className="ml-auto">{ago(r.pushedAt)}</span>
            </div>
          </a>
        ))}

        {data.activity.length > 0 && (
          <div className="panel rounded-2xl p-5 sm:col-span-2" data-reveal>
            <p className="hud">Recent activity</p>
            <ul className="mt-3 divide-y divide-line">
              {data.activity.slice(0, 5).map((a, i) => (
                <li key={i} className="flex flex-wrap items-baseline gap-x-2 py-2.5 text-sm">
                  <span className="text-dim">{a.verb}</span>
                  <span className="font-mono text-[0.82rem]">{a.repo.split('/')[1] ?? a.repo}</span>
                  {a.detail && <span className="hud normal-case tracking-normal text-faint">{a.detail}</span>}
                  <span className="hud ml-auto">{ago(a.at)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
