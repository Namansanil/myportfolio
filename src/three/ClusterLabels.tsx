import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { sections, skillCategories } from '../data/profile';
import { useStore } from '../lib/store';
import { clusterCenters } from './shapes';
import { presence } from './keyframes';

const SKILLS_INDEX = sections.findIndex((s) => s.id === 'skills');
const centers = clusterCenters();

/** DOM nodes for the labels live outside the Canvas (see LabelLayer); the scene just positions them. */
export const labelEls: (HTMLDivElement | null)[] = [];

export function LabelLayer() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {skillCategories.map((c, i) => (
        <div
          key={c.id}
          ref={(el) => {
            labelEls[i] = el;
          }}
          className="hud absolute left-0 top-0 whitespace-nowrap text-[10px] text-fg transition-colors data-[hot=1]:text-accent"
          style={{ opacity: 0, visibility: 'hidden', willChange: 'transform' }}
        >
          <span className="mr-1.5 inline-block size-1 rounded-full bg-current align-middle" />
          {String(i + 1).padStart(2, '0')} {c.label}
        </div>
      ))}
    </div>
  );
}

/** Projects each constellation cluster's position to the screen and moves its label there. */
export default function ClusterLabels() {
  const anchor = useRef<THREE.Group>(null);
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const g = anchor.current;
    if (!g) return;
    const s = useStore.getState();
    const vis = presence(s.floatIndex, SKILLS_INDEX, 0.4);
    for (let i = 0; i < skillCategories.length; i++) {
      const el = labelEls[i];
      if (!el) continue;
      if (vis < 0.02) {
        if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden';
        continue;
      }
      v.set(centers[i][0], centers[i][1] + 0.62, centers[i][2]);
      g.localToWorld(v);
      v.project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      const hot = s.hoveredCategory === skillCategories[i].id;
      el.style.visibility = 'visible';
      el.style.opacity = String(vis * (hot ? 1 : 0.38));
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.dataset.hot = hot ? '1' : '0';
    }
  });

  return <group ref={anchor} />;
}
