import { sections, type ShapeId } from '../data/profile';

export interface Pose {
  p: [number, number, number];
  r: [number, number, number];
  s: number;
}

const TAU = Math.PI * 2;

/** Where each shape sits on screen. Desktop leaves room for the copy; mobile tucks shapes behind it. */
const DESKTOP: Record<ShapeId, Pose> = {
  brain: { p: [2.25, 0.6, 0], r: [0.42, -0.95, 0.08], s: 1.12 },
  lattice: { p: [2.3, -0.15, -0.6], r: [0.62, 0.78, 0], s: 1.0 },
  constellation: { p: [0, -0.1, -2.4], r: [0, 0, 0], s: 1.0 },
  ring: { p: [1.95, 0.25, -0.4], r: [0.36, 0, 0], s: 0.82 },
  helix: { p: [3.9, 0, -1.2], r: [0.05, 0, -0.2], s: 0.95 },
  terrain: { p: [0, -2.15, -0.6], r: [0.42, 0, 0], s: 1.05 },
  monogram: { p: [3.05, 1.05, -0.6], r: [0, -0.22, 0], s: 0.44 },
};

const MOBILE: Record<ShapeId, Pose> = {
  brain: { p: [0, 1.3, -1.4], r: [0.42, -0.95, 0.08], s: 0.78 },
  lattice: { p: [0, 0.6, -3.4], r: [0.62, 0.78, 0], s: 0.75 },
  constellation: { p: [0, 0, -4.2], r: [0, 0, 0], s: 0.72 },
  ring: { p: [0, 0.4, -2.6], r: [0.5, 0, 0], s: 0.6 },
  helix: { p: [1.1, 0, -3.2], r: [0.05, 0, -0.2], s: 0.8 },
  terrain: { p: [0, -2.4, -1.6], r: [0.5, 0, 0], s: 0.8 },
  monogram: { p: [0, 1.5, -1.2], r: [0, 0, 0], s: 0.42 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/** Yaw that turns project `k`'s panel to face the camera. */
export function orbitYaw(k: number) {
  return -k * (TAU / 3);
}

export function poseAt(floatIndex: number, focusedProject: number, mobile: boolean): Pose {
  const table = mobile ? MOBILE : DESKTOP;
  const last = sections.length - 1;
  const f = Math.min(last, Math.max(0, floatIndex));
  const i = Math.min(last - 1, Math.floor(f));
  const t = ease(f - i);

  const pose = (k: number): Pose => {
    const base = table[sections[k].shape];
    if (sections[k].shape !== 'ring') return base;
    const side = focusedProject % 2 === 0 ? 1 : -1;
    return {
      p: [mobile ? 0 : base.p[0] * side, base.p[1], base.p[2]],
      r: [base.r[0], orbitYaw(focusedProject), base.r[2]],
      s: base.s,
    };
  };

  const a = pose(i);
  const b = pose(i + 1);
  return {
    p: [lerp(a.p[0], b.p[0], t), lerp(a.p[1], b.p[1], t), lerp(a.p[2], b.p[2], t)],
    r: [lerp(a.r[0], b.r[0], t), lerp(a.r[1], b.r[1], t), lerp(a.r[2], b.r[2], t)],
    s: lerp(a.s, b.s, t),
  };
}

/** 0..1 bump that peaks while the given section index holds the screen. */
export function presence(floatIndex: number, index: number, width = 0.38) {
  return Math.max(0, 1 - Math.abs(floatIndex - index) / width);
}
