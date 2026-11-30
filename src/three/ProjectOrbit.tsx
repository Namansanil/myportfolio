import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MAX_DT } from './pointer';
import { projects, sections } from '../data/profile';
import { useStore } from '../lib/store';
import { panelFragment, panelVertex } from './shaders';
import { presence } from './keyframes';
import { makePanelTexture } from './panelTexture';

const RING_INDEX = sections.findIndex((s) => s.shape === 'ring');
const RADIUS = 2.9;
const TAU = Math.PI * 2;

function Panel({ index }: { index: number }) {
  const project = projects[index];
  const angle = index * (TAU / 3);
  const mat = useMemo(() => {
    const map = makePanelTexture(project);
    return new THREE.ShaderMaterial({
      vertexShader: panelVertex,
      fragmentShader: panelFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.NormalBlending,
      uniforms: {
        uColor: { value: new THREE.Color(project.accent) },
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uFocus: { value: 0 },
        uMap: { value: map },
        uHasMap: { value: 1 },
      },
    });
  }, [project]);

  useEffect(
    () => () => {
      (mat.uniforms.uMap.value as THREE.Texture).dispose();
      mat.dispose();
    },
    [mat],
  );

  useFrame((state, delta) => {
    const s = useStore.getState();
    const dt = Math.min(delta, MAX_DT);
    const vis = presence(s.floatIndex, RING_INDEX, 0.42);
    const focused = s.focusedProject === index || s.hoveredProject === project.id;
    const u = mat.uniforms;
    u.uTime.value = state.clock.elapsedTime + index;
    u.uOpacity.value = THREE.MathUtils.damp(u.uOpacity.value, vis * (focused ? 1 : 0.35), 5, dt);
    u.uFocus.value = THREE.MathUtils.damp(u.uFocus.value, focused ? 1 : 0, 4, dt);
  });

  return (
    <mesh
      material={mat}
      position={[Math.sin(angle) * RADIUS, 0.62, Math.cos(angle) * RADIUS]}
      rotation={[0, angle, 0]}
      frustumCulled={false}
    >
      <planeGeometry args={[1.9, 1.2, 1, 1]} />
    </mesh>
  );
}

export default function ProjectOrbit() {
  return (
    <group>
      {projects.slice(0, 3).map((p, i) => (
        <Panel key={p.id} index={i} />
      ))}
    </group>
  );
}
