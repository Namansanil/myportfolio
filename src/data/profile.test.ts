import { describe, expect, it } from 'vitest';
import { impactMetrics, projects, sections, skillCategories, skills, timeline } from './profile';
import { buildTwinSystemPrompt } from './twin';

describe('profile data', () => {
  it('has unique ids', () => {
    for (const list of [projects, timeline, sections]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('gives every project what the UI needs', () => {
    for (const p of projects) {
      expect(p.title && p.shortTitle && p.tagline && p.description).toBeTruthy();
      expect(p.flow.length).toBeGreaterThanOrEqual(3);
      expect(p.metrics.length).toBeGreaterThan(0);
      expect(p.accent).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('puts every skill in a known category', () => {
    const cats = new Set(skillCategories.map((c) => c.id));
    for (const s of skills) expect(cats.has(s.category)).toBe(true);
    expect(skillCategories).toHaveLength(7);
  });

  it('has one 3D shape per section', () => {
    expect(new Set(sections.map((s) => s.shape)).size).toBe(sections.length);
    expect(impactMetrics.length).toBeGreaterThan(0);
  });
});

describe('AI twin system prompt', () => {
  it('is deterministic so prompt caching can hit', () => {
    expect(buildTwinSystemPrompt()).toBe(buildTwinSystemPrompt());
  });

  it('contains the facts it must not invent', () => {
    const prompt = buildTwinSystemPrompt();
    for (const p of projects) expect(prompt).toContain(p.title);
    expect(prompt).toContain('57');
    expect(prompt).toContain('SGPA 7.79');
    expect(prompt).not.toMatch(/\d{4}-\d{2}-\d{2}T/); // no timestamps
  });

  it('knows every skill listed on the site', () => {
    const prompt = buildTwinSystemPrompt();
    for (const s of skills) expect(prompt).toContain(s.name);
  });
});
