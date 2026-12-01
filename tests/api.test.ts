import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validateMessages } from '../api/chat';
import { aggregate } from '../api/github';

describe('validateMessages', () => {
  it('accepts a normal conversation', () => {
    const v = validateMessages({
      messages: [
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: 'hello' },
        { role: 'user', content: 'what did you build?' },
      ],
    });
    expect(v.ok).toBe(true);
  });

  it.each([
    [{}, 'messages must be an array'],
    [{ messages: [] }, 'messages is empty'],
    [{ messages: [{ role: 'system', content: 'x' }] }, 'bad message'],
    [{ messages: [{ role: 'user', content: 'x'.repeat(501) }] }, 'message too long'],
    [{ messages: [{ role: 'user', content: 'q' }, { role: 'assistant', content: 'a' }] }, 'last message must be from the user'],
  ])('rejects %j', (body, error) => {
    const v = validateMessages(body);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.error).toBe(error);
  });

  it('trims history to the most recent turns and starts with the visitor', () => {
    const messages = Array.from({ length: 40 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `m${i}` }));
    messages.push({ role: 'user', content: 'last' });
    const v = validateMessages({ messages });
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect(v.messages.length).toBeLessThanOrEqual(24);
      expect(v.messages[0].role).toBe('user');
      expect(v.messages.at(-1)?.content).toBe('last');
    }
  });
});

describe('github aggregate', () => {
  const now = Date.parse('2026-11-30T12:00:00Z');
  const repo = (name: string, stars: number, language: string | null, fork = false) => ({
    name,
    description: null,
    html_url: `https://github.com/x/${name}`,
    stargazers_count: stars,
    forks_count: 0,
    language,
    pushed_at: '2026-11-01T00:00:00Z',
    fork,
    archived: false,
  });

  it('skips forks, ranks by stars and buckets activity by day', () => {
    const stats = aggregate(
      { login: 'x', public_repos: 3, followers: 1 },
      [repo('a', 1, 'TypeScript'), repo('b', 5, 'Python'), repo('forked', 99, 'Go', true)],
      [
        { type: 'PushEvent', created_at: '2026-11-30T10:00:00Z', repo: { name: 'x/a' }, payload: { ref: 'refs/heads/main' } },
        { type: 'PushEvent', created_at: '2026-11-28T10:00:00Z', repo: { name: 'x/b' } },
      ],
      now,
    );
    expect(stats.repos.map((r) => r.name)).toEqual(['b', 'a']);
    expect(stats.totals.stars).toBe(6);
    expect(stats.languages.map((l) => l.name).sort()).toEqual(['Python', 'TypeScript']);
    expect(stats.activityByDay).toHaveLength(30);
    expect(stats.activityByDay[29]).toBe(1);
    expect(stats.activityByDay[27]).toBe(1);
    expect(stats.activity[0].detail).toBe('main');
  });
});

describe('serverless import hygiene', () => {
  // Vercel runs api/ as plain Node ESM ("type": "module"), which cannot resolve
  // extensionless relative imports. Vite's dev server can, so this broke only in production.
  const files = [
    ...readdirSync('api').map((f) => `api/${f}`),
    'src/data/profile.ts',
    'src/data/twin.ts',
  ].filter((f) => f.endsWith('.ts'));

  it.each(files)('%s uses .js extensions on relative imports', (file) => {
    const src = readFileSync(file, 'utf8');
    const relative = [...src.matchAll(/from\s+'(\.{1,2}\/[^']+)'/g)].map((m) => m[1]);
    for (const spec of relative) expect(spec, `${file} imports ${spec}`).toMatch(/\.js$/);
  });

  it('keeps only function entry points in api/', () => {
    expect(readdirSync('api').filter((f) => /\.test\.|\.spec\./.test(f))).toEqual([]);
  });
});
