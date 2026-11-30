/**
 * Point-cloud generators for every section's shape. Each returns exactly
 * `n` xyz triplets so the field can morph between any two of them. All are
 * deterministic (seeded) so the scene looks identical on every visit.
 */
import type { ShapeId } from '../data/profile';

export const CLUSTER_COUNT = 7;
const TAU = Math.PI * 2;

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(r: () => number) {
  // Box–Muller
  const u = Math.max(1e-9, r());
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
}

function unitSphere(r: () => number): [number, number, number] {
  const z = r() * 2 - 1;
  const t = r() * TAU;
  const s = Math.sqrt(1 - z * z);
  return [s * Math.cos(t), z, s * Math.sin(t)];
}

/** Two folded hemispheres + a cerebellum. ~2.2 units wide. */
export function brain(n: number): Float32Array {
  const r = rng(11);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x: number, y: number, z: number;
    if (r() < 0.1) {
      // cerebellum: small ridged ellipsoid at the back-bottom
      const [ux, uy, uz] = unitSphere(r);
      const ridge = 1 + 0.08 * Math.sin(uy * 22);
      x = ux * 0.62 * ridge;
      y = uy * 0.3 * ridge - 0.5;
      z = uz * 0.38 * ridge - 0.82;
    } else {
      const hemi = i % 2 === 0 ? 1 : -1;
      const [ux0, uy, uz] = unitSphere(r);
      const ux = Math.abs(ux0) * hemi;
      // gyri: layered folds on the cortex
      const fold =
        Math.sin(ux * 9 + uy * 6) * Math.cos(uz * 8 - uy * 3) * 0.6 + Math.sin(uz * 15 + ux * 4) * Math.sin(uy * 13) * 0.4;
      const shell = 1 + 0.075 * fold - Math.pow(r(), 3) * 0.22;
      // anatomical proportions: long front-to-back, narrower, shortest top-to-bottom
      x = (ux * 0.62 + hemi * 0.09) * shell;
      y = uy * 0.72 * shell;
      z = uz * 1.08 * shell;
      if (y < -0.2) y = -0.2 + (y + 0.2) * 0.6; // flatten the base
      if (z > 0.55) y -= (z - 0.55) * 0.25; // frontal lobe slopes down
    }
    out[i * 3] = x * 1.75;
    out[i * 3 + 1] = y * 1.75 + 0.1;
    out[i * 3 + 2] = z * 1.75;
  }
  return out;
}

/** A wireframe data cube: points sampled along a 6×6×6 cell lattice. */
export function lattice(n: number): Float32Array {
  const r = rng(23);
  const out = new Float32Array(n * 3);
  const cells = 6;
  const half = 1.9;
  const step = (half * 2) / cells;
  for (let i = 0; i < n; i++) {
    const axis = i % 3;
    const a = Math.floor(r() * (cells + 1));
    const b = Math.floor(r() * (cells + 1));
    const t = r() * half * 2 - half;
    const pa = -half + a * step;
    const pb = -half + b * step;
    const j = () => gauss(r) * 0.012;
    let x = 0,
      y = 0,
      z = 0;
    if (axis === 0) [x, y, z] = [t, pa, pb];
    else if (axis === 1) [x, y, z] = [pa, t, pb];
    else [x, y, z] = [pa, pb, t];
    // brighten nodes: snap some points to intersections
    if (r() < 0.18) {
      const s = -half + Math.round((t + half) / step) * step;
      if (axis === 0) x = s;
      else if (axis === 1) y = s;
      else z = s;
    }
    out[i * 3] = x + j();
    out[i * 3 + 1] = y + j();
    out[i * 3 + 2] = z + j();
  }
  return out;
}

/** Cluster centers for the skills constellation (shared with the labels). */
export function clusterCenters(): [number, number, number][] {
  const centers: [number, number, number][] = [];
  for (let k = 0; k < CLUSTER_COUNT; k++) {
    const a = (k / CLUSTER_COUNT) * TAU + 0.35;
    const radius = 2.55 + (k % 2) * 0.45;
    centers.push([Math.cos(a) * radius * 1.25, Math.sin(a) * radius * 0.82, Math.sin(a * 2.3) * 0.9]);
  }
  return centers;
}

/**
 * Which cluster each particle belongs to in the constellation (−1 = background star).
 * Static per index, so it can live in a vertex attribute.
 */
export function clusterIds(n: number): Float32Array {
  const r = rng(37);
  const ids = new Float32Array(n);
  for (let i = 0; i < n; i++) ids[i] = r() < 0.12 ? -1 : i % CLUSTER_COUNT;
  return ids;
}

export function constellation(n: number, ids = clusterIds(n)): Float32Array {
  const r = rng(41);
  const out = new Float32Array(n * 3);
  const centers = clusterCenters();
  for (let i = 0; i < n; i++) {
    const id = ids[i];
    if (id < 0) {
      const [ux, uy, uz] = unitSphere(r);
      const d = 3 + r() * 4;
      out[i * 3] = ux * d * 1.4;
      out[i * 3 + 1] = uy * d * 0.8;
      out[i * 3 + 2] = uz * d * 0.6 - 1.5;
      continue;
    }
    const [cx, cy, cz] = centers[id];
    const core = r() < 0.35;
    const s = core ? 0.12 : 0.42;
    out[i * 3] = cx + gauss(r) * s;
    out[i * 3 + 1] = cy + gauss(r) * s;
    out[i * 3 + 2] = cz + gauss(r) * s;
  }
  return out;
}

/** A two-armed galaxy disk in the XZ plane — the projects orbit around it. */
export function ring(n: number): Float32Array {
  const r = rng(53);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const roll = r();
    let x: number, y: number, z: number;
    if (roll < 0.14) {
      // bulge
      const [ux, uy, uz] = unitSphere(r);
      const d = Math.pow(r(), 1.8) * 0.85;
      x = ux * d;
      y = uy * d * 0.55;
      z = uz * d;
    } else if (roll < 0.3) {
      // thin orbit line the panels ride on
      const a = r() * TAU;
      const rad = 2.9 + gauss(r) * 0.025;
      x = Math.cos(a) * rad;
      y = gauss(r) * 0.02;
      z = Math.sin(a) * rad;
    } else {
      const arm = i % 2;
      const t = Math.pow(r(), 0.75);
      const rad = 0.6 + t * 3.3;
      const a = arm * Math.PI + t * 4.2 + gauss(r) * 0.22;
      x = Math.cos(a) * rad + gauss(r) * 0.08;
      y = gauss(r) * 0.06 * (1.2 - t);
      z = Math.sin(a) * rad + gauss(r) * 0.08;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

/** A double helix with base-pair rungs, along Y. */
export function helix(n: number): Float32Array {
  const r = rng(67);
  const out = new Float32Array(n * 3);
  const height = 7.2;
  const turns = 3.25;
  const radius = 1.05;
  for (let i = 0; i < n; i++) {
    const roll = r();
    let x: number, y: number, z: number;
    if (roll < 0.78) {
      const strand = i % 2;
      const t = r();
      const a = t * turns * TAU + strand * Math.PI;
      const rr = radius + gauss(r) * 0.05;
      x = Math.cos(a) * rr;
      z = Math.sin(a) * rr;
      y = (t - 0.5) * height + gauss(r) * 0.03;
    } else {
      const rungs = 36;
      const k = Math.floor(r() * rungs);
      const t = (k + 0.5) / rungs;
      const a = t * turns * TAU;
      const u = r() * 2 - 1;
      x = Math.cos(a) * radius * u;
      z = Math.sin(a) * radius * u;
      y = (t - 0.5) * height + gauss(r) * 0.015;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

/**
 * A rolling heightfield. When a 30-day activity series is supplied, each day
 * raises a ridge across its column — the GitHub section literally shapes it.
 */
export function terrain(n: number, series?: number[] | null): Float32Array {
  const r = rng(79);
  const out = new Float32Array(n * 3);
  const w = 8;
  const d = 4.6;
  const peak = series && series.length ? Math.max(1, ...series) : 1;
  for (let i = 0; i < n; i++) {
    const u = r();
    const v = r();
    const x = (u - 0.5) * w;
    const z = (v - 0.5) * d;
    let y =
      Math.sin(x * 1.1 + z * 0.6) * 0.18 + Math.sin(x * 2.3 - z * 1.7) * 0.08 + Math.cos(z * 2.9 + x * 0.4) * 0.06;
    if (series && series.length) {
      const day = Math.min(series.length - 1, Math.floor(u * series.length));
      const val = series[day] / peak;
      const falloff = Math.exp(-Math.pow((v - 0.5) * 2.2, 2));
      y += val * 1.15 * falloff;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

type Seg = [number, number, number, number];

/** "NS" built from thick strokes (no font needed, works off-DOM). */
export function monogram(n: number): Float32Array {
  const r = rng(97);
  const out = new Float32Array(n * 3);
  const segs: Seg[] = [
    [-2.25, -1, -2.25, 1],
    [-2.25, 1, -0.75, -1],
    [-0.75, -1, -0.75, 1],
  ];
  // S: two arcs, sampled into segments
  const arc = (cx: number, cy: number, rad: number, a0: number, a1: number, steps: number) => {
    for (let k = 0; k < steps; k++) {
      const t0 = a0 + ((a1 - a0) * k) / steps;
      const t1 = a0 + ((a1 - a0) * (k + 1)) / steps;
      segs.push([cx + Math.cos(t0) * rad, cy + Math.sin(t0) * rad, cx + Math.cos(t1) * rad, cy + Math.sin(t1) * rad]);
    }
  };
  arc(1.25, 0.5, 0.5, 0.15 * Math.PI, 1.5 * Math.PI, 18);
  arc(1.25, -0.5, 0.5, 0.5 * Math.PI, -0.85 * Math.PI, 18);

  const lengths = segs.map(([x0, y0, x1, y1]) => Math.hypot(x1 - x0, y1 - y0));
  const total = lengths.reduce((a, b) => a + b, 0);
  const stroke = 0.17;

  for (let i = 0; i < n; i++) {
    if (r() < 0.07) {
      const [ux, uy, uz] = unitSphere(r);
      const dd = 2.6 + r() * 2.5;
      out[i * 3] = ux * dd * 1.3;
      out[i * 3 + 1] = uy * dd * 0.7;
      out[i * 3 + 2] = uz * dd * 0.5 - 1;
      continue;
    }
    let pick = r() * total;
    let s = 0;
    while (s < segs.length - 1 && pick > lengths[s]) pick -= lengths[s++];
    const [x0, y0, x1, y1] = segs[s];
    const t = r();
    const nx = -(y1 - y0) / (lengths[s] || 1);
    const ny = (x1 - x0) / (lengths[s] || 1);
    const off = (r() - 0.5) * stroke * 2;
    const scale = 1.35;
    out[i * 3] = (x0 + (x1 - x0) * t + nx * off + 0.5) * scale;
    out[i * 3 + 1] = (y0 + (y1 - y0) * t + ny * off) * scale;
    out[i * 3 + 2] = gauss(r) * 0.09;
  }
  return out;
}

export function buildShape(id: ShapeId, n: number, ids: Float32Array, series?: number[] | null): Float32Array {
  switch (id) {
    case 'brain':
      return brain(n);
    case 'lattice':
      return lattice(n);
    case 'constellation':
      return constellation(n, ids);
    case 'ring':
      return ring(n);
    case 'helix':
      return helix(n);
    case 'terrain':
      return terrain(n, series);
    case 'monogram':
      return monogram(n);
  }
}

/** Synapse graph for the brain: ~`nodes` points, each linked to its nearest neighbours. */
export function synapses(brainPts: Float32Array, nodes: number, maxDist = 0.42): { positions: Float32Array; t: Float32Array; phase: Float32Array } {
  const r = rng(113);
  const total = brainPts.length / 3;
  const picks: number[] = [];
  for (let i = 0; i < nodes; i++) picks.push(Math.floor(r() * total));
  const pos: number[] = [];
  const t: number[] = [];
  const phase: number[] = [];
  for (let a = 0; a < picks.length; a++) {
    const ia = picks[a] * 3;
    let links = 0;
    for (let b = a + 1; b < picks.length && links < 3; b++) {
      const ib = picks[b] * 3;
      const dx = brainPts[ia] - brainPts[ib];
      const dy = brainPts[ia + 1] - brainPts[ib + 1];
      const dz = brainPts[ia + 2] - brainPts[ib + 2];
      if (dx * dx + dy * dy + dz * dz < maxDist * maxDist) {
        pos.push(brainPts[ia], brainPts[ia + 1], brainPts[ia + 2], brainPts[ib], brainPts[ib + 1], brainPts[ib + 2]);
        t.push(0, 1);
        const ph = r();
        phase.push(ph, ph);
        links++;
      }
    }
  }
  return { positions: new Float32Array(pos), t: new Float32Array(t), phase: new Float32Array(phase) };
}
