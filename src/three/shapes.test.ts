import { describe, expect, it } from 'vitest';
import { sections } from '../data/profile';
import { CLUSTER_COUNT, buildShape, clusterCenters, clusterIds, synapses, terrain } from './shapes';

const N = 3000;

describe('shape generators', () => {
  const ids = clusterIds(N);

  it.each(sections.map((s) => s.shape))('%s returns N finite, bounded points', (shape) => {
    const pts = buildShape(shape, N, ids);
    expect(pts).toHaveLength(N * 3);
    for (const v of pts) {
      expect(Number.isFinite(v)).toBe(true);
      expect(Math.abs(v)).toBeLessThan(12);
    }
  });

  it('is deterministic', () => {
    expect(buildShape('brain', N, ids)).toEqual(buildShape('brain', N, ids));
  });

  it('assigns every constellation particle to a cluster or the background', () => {
    for (const id of ids) expect(id === -1 || (id >= 0 && id < CLUSTER_COUNT)).toBe(true);
    expect(clusterCenters()).toHaveLength(CLUSTER_COUNT);
  });

  it('lets GitHub activity raise the terrain', () => {
    const flat = terrain(N, null);
    const busy = terrain(N, Array.from({ length: 30 }, () => 5));
    const maxY = (a: Float32Array) => Math.max(...Array.from({ length: N }, (_, i) => a[i * 3 + 1]));
    expect(maxY(busy)).toBeGreaterThan(maxY(flat) + 0.5);
  });

  it('builds synapse segments as vertex pairs', () => {
    const syn = synapses(buildShape('brain', N, ids), 200);
    expect(syn.positions.length % 6).toBe(0);
    expect(syn.t.length).toBe(syn.positions.length / 3);
    expect(syn.phase.length).toBe(syn.t.length);
  });
});
