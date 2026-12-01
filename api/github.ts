import { profile } from '../src/data/profile.js';

/**
 * GET /api/github — public GitHub profile stats, aggregated server-side and
 * cached at Vercel's edge for an hour, so visitors never hit GitHub's rate limit.
 * Set GITHUB_TOKEN in the environment to raise the upstream limit (optional).
 */

export interface GithubStats {
  user: {
    login: string;
    name: string | null;
    avatarUrl: string;
    url: string;
    publicRepos: number;
    followers: number;
    createdAt: string;
  };
  totals: { stars: number; forks: number; repos: number };
  languages: { name: string; count: number; pct: number }[];
  repos: {
    name: string;
    description: string | null;
    url: string;
    stars: number;
    forks: number;
    language: string | null;
    pushedAt: string;
  }[];
  activity: { type: string; verb: string; repo: string; at: string; detail?: string }[];
  /** Public events per day for the last 30 days, oldest first. */
  activityByDay: number[];
  generatedAt: string;
}

interface GhRepo {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
}

interface GhEvent {
  type: string;
  created_at: string;
  repo: { name: string };
  payload?: { ref?: string | null; ref_type?: string; action?: string };
}

const VERBS: Record<string, string> = {
  PushEvent: 'Pushed to',
  CreateEvent: 'Created',
  PullRequestEvent: 'Pull request in',
  IssuesEvent: 'Issue in',
  WatchEvent: 'Starred',
  ForkEvent: 'Forked',
  ReleaseEvent: 'Released',
  PublicEvent: 'Open-sourced',
  IssueCommentEvent: 'Commented on',
  PullRequestReviewEvent: 'Reviewed',
};

function json(body: unknown, status: number, cache: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache },
  });
}

export function aggregate(user: Record<string, unknown>, repos: GhRepo[], events: GhEvent[], now = Date.now()): GithubStats {
  const own = repos.filter((r) => !r.fork);
  const stars = own.reduce((n, r) => n + r.stargazers_count, 0);
  const forks = own.reduce((n, r) => n + r.forks_count, 0);

  const langCounts = new Map<string, number>();
  for (const r of own) if (r.language) langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
  const langTotal = [...langCounts.values()].reduce((a, b) => a + b, 0) || 1;
  const languages = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count, pct: Math.round((count / langTotal) * 1000) / 10 }));

  const top = own
    .filter((r) => !r.archived)
    .sort((a, b) => b.stargazers_count - a.stargazers_count || Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .slice(0, 6)
    .map((r) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      stars: r.stargazers_count,
      forks: r.forks_count,
      language: r.language,
      pushedAt: r.pushed_at,
    }));

  const DAY = 86_400_000;
  const activityByDay = new Array<number>(30).fill(0);
  for (const e of events) {
    const ago = Math.floor((now - Date.parse(e.created_at)) / DAY);
    if (ago >= 0 && ago < 30) activityByDay[29 - ago] += 1;
  }

  const activity = events
    .filter((e) => VERBS[e.type])
    .slice(0, 8)
    .map((e) => ({
      type: e.type,
      verb: e.type === 'CreateEvent' && e.payload?.ref_type ? `Created ${e.payload.ref_type} in` : VERBS[e.type],
      repo: e.repo.name,
      at: e.created_at,
      detail: e.type === 'PushEvent' && e.payload?.ref ? e.payload.ref.replace('refs/heads/', '') : e.payload?.action,
    }));

  return {
    user: {
      login: String(user.login ?? ''),
      name: (user.name as string | null) ?? null,
      avatarUrl: String(user.avatar_url ?? ''),
      url: String(user.html_url ?? ''),
      publicRepos: Number(user.public_repos ?? 0),
      followers: Number(user.followers ?? 0),
      createdAt: String(user.created_at ?? ''),
    },
    totals: { stars, forks, repos: own.length },
    languages,
    repos: top,
    activity,
    activityByDay,
    generatedAt: new Date(now).toISOString(),
  };
}

export async function GET(): Promise<Response> {
  const login = process.env.GITHUB_USERNAME || profile.githubUsername;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-github-stats',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const base = `https://api.github.com/users/${encodeURIComponent(login)}`;
  try {
    const [userRes, reposRes, eventsRes] = await Promise.all([
      fetch(base, { headers }),
      fetch(`${base}/repos?per_page=100&sort=pushed&type=owner`, { headers }),
      fetch(`${base}/events/public?per_page=100`, { headers }),
    ]);
    if (!userRes.ok || !reposRes.ok) {
      return json({ error: 'github_unavailable', status: userRes.status }, 502, 'public, s-maxage=120');
    }
    const user = (await userRes.json()) as Record<string, unknown>;
    const repos = (await reposRes.json()) as GhRepo[];
    const events = eventsRes.ok ? ((await eventsRes.json()) as GhEvent[]) : [];
    return json(aggregate(user, repos, events), 200, 'public, s-maxage=3600, stale-while-revalidate=86400');
  } catch {
    return json({ error: 'github_unreachable' }, 502, 'public, s-maxage=60');
  }
}
