import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MAX_DT } from './pointer';
import { sections } from '../data/profile';
import { skillCategories } from '../data/profile';
import { useStore } from '../lib/store';
import { buildShape, clusterIds, rng, synapses, terrain } from './shapes';
import { fieldFragment, fieldVertex, lineFragment, lineVertex } from './shaders';
import { poseAt, presence } from './keyframes';
import { pointer } from './pointer';
import ProjectOrbit from './ProjectOrbit';
import ClusterLabels from './ClusterLabels';

const TERRAIN_INDEX = sections.findIndex((s) => s.shape === 'terrain');
const SKILLS_INDEX = sections.findIndex((s) => s.id === 'skills');
const EXPERIENCE_INDEX = sections.findIndex((s) => s.id === 'experience');
const CONTACT_INDEX = sections.findIndex((s) => s.id === 'contact');

const damp = THREE.MathUtils.damp;

export default function NeuralField({ count, quality }: { count: number; quality: number }) {
  const group = useRef<THREE.Group>(null);
  const pair = useRef(-1);
  const smoothPointer = useRef(new THREE.Vector3());
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), dir: new THREE.Vector3() }), []);
  const { camera, gl, size } = useThree();

  const data = useMemo(() => {
    const ids = clusterIds(count);
    const shapes = sections.map((s) => buildShape(s.shape, count, ids));
    const seeds = new Float32Array(count);
    const r = rng(5);
    for (let i = 0; i < count; i++) seeds[i] = r();

    const geo = new THREE.BufferGeometry();
    const from = new THREE.BufferAttribute(new Float32Array(shapes[0]), 3);
    const to = new THREE.BufferAttribute(new Float32Array(shapes[1]), 3);
    from.setUsage(THREE.DynamicDrawUsage);
    to.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(shapes[0]), 3));
    geo.setAttribute('aFrom', from);
    geo.setAttribute('aTo', to);
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aCluster', new THREE.BufferAttribute(ids, 1));

    const syn = synapses(shapes[0], count > 8000 ? 520 : 300);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(syn.positions, 3));
    lineGeo.setAttribute('aT', new THREE.BufferAttribute(syn.t, 1));
    lineGeo.setAttribute('aPhase', new THREE.BufferAttribute(syn.phase, 1));

    return { shapes, geo, from, to, lineGeo };
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: fieldVertex,
        fragmentShader: fieldFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        uniforms: {
          uTime: { value: 0 },
          uMorph: { value: 0 },
          uTurb: { value: 0.85 },
          uSize: { value: count > 8000 ? 3.3 : 4.2 },
          uPixelRatio: { value: 1 },
          uScatter: { value: 0 },
          uCluster: { value: -1 },
          uClusterMix: { value: 0 },
          uHelix: { value: 0 },
          uHelixMix: { value: 0 },
          uPointer: { value: new THREE.Vector3(99, 99, 0) },
          uPointerStrength: { value: 0 },
        },
      }),
    [count],
  );

  const lineMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: lineVertex,
        fragmentShader: lineFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 } },
      }),
    [],
  );

  // GitHub activity reshapes the terrain once it arrives.
  useEffect(() => {
    const apply = (series: number[] | null) => {
      if (!series || TERRAIN_INDEX < 0) return;
      data.shapes[TERRAIN_INDEX] = terrain(count, series);
      pair.current = -1; // force a re-upload of the current pair
    };
    apply(useStore.getState().githubSeries);
    return useStore.subscribe((s, prev) => {
      if (s.githubSeries !== prev.githubSeries) apply(s.githubSeries);
    });
  }, [data, count]);

  // Draw fewer points when the performance monitor asks us to.
  useEffect(() => {
    data.geo.setDrawRange(0, Math.floor(count * quality));
  }, [data, count, quality]);

  useEffect(
    () => () => {
      data.geo.dispose();
      data.lineGeo.dispose();
      material.dispose();
      lineMaterial.dispose();
    },
    [data, material, lineMaterial],
  );

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const s = useStore.getState();
    const dt = Math.min(delta, MAX_DT);
    const t = state.clock.elapsedTime;
    const last = sections.length - 1;
    const f = Math.min(last, Math.max(0, s.floatIndex));
    const i = Math.min(last - 1, Math.floor(f));
    const m = f >= last ? 1 : f - i;

    if (pair.current !== i) {
      (data.from.array as Float32Array).set(data.shapes[i]);
      (data.to.array as Float32Array).set(data.shapes[i + 1]);
      data.from.needsUpdate = true;
      data.to.needsUpdate = true;
      pair.current = i;
    }

    const u = material.uniforms;
    u.uTime.value = t;
    u.uMorph.value = m;
    u.uPixelRatio.value = gl.getPixelRatio();

    // Skills hover → cluster highlight
    const catIndex = s.hoveredCategory ? skillCategories.findIndex((c) => c.id === s.hoveredCategory) : -1;
    if (catIndex >= 0) u.uCluster.value = catIndex;
    u.uClusterMix.value = damp(u.uClusterMix.value, catIndex >= 0 ? presence(f, SKILLS_INDEX, 0.5) : 0, 6, dt);

    // Experience → light band climbs the helix
    const inExp = s.activeIndex === EXPERIENCE_INDEX ? s.sectionLocal : u.uHelix.value;
    u.uHelix.value = damp(u.uHelix.value, inExp, 5, dt);
    u.uHelixMix.value = damp(u.uHelixMix.value, presence(f, EXPERIENCE_INDEX, 0.5), 5, dt);

    // Contact → scatter while the email CTA is hovered
    u.uScatter.value = damp(u.uScatter.value, s.scatter * presence(f, CONTACT_INDEX, 0.6), s.scatter ? 3.5 : 2.2, dt);

    // Pointer onto the z=0 plane in world space
    const idle = performance.now() - pointer.lastMove > 2500;
    tmp.v.set(pointer.x, pointer.y, 0.5).unproject(camera);
    tmp.dir.copy(tmp.v).sub(camera.position).normalize();
    const dist = -camera.position.z / tmp.dir.z;
    tmp.v.copy(camera.position).addScaledVector(tmp.dir, dist);
    smoothPointer.current.lerp(tmp.v, 1 - Math.exp(-8 * dt));
    u.uPointer.value.copy(smoothPointer.current);
    u.uPointerStrength.value = damp(u.uPointerStrength.value, pointer.active && !idle ? 1 : 0, 3, dt);

    lineMaterial.uniforms.uTime.value = t;
    lineMaterial.uniforms.uOpacity.value = Math.max(0, 1 - f / 0.35);

    // Pose: blended keyframes + living idle motion + pointer parallax
    const mobile = size.width / size.height < 0.9;
    const pose = poseAt(f, s.focusedProject, mobile);
    const yawIdle = Math.sin(t * 0.13) * 0.22 + pointer.x * 0.22;
    const pitchIdle = Math.sin(t * 0.1) * 0.05 - pointer.y * 0.1;
    const k = 3.2;
    g.position.x = damp(g.position.x, pose.p[0], k, dt);
    g.position.y = damp(g.position.y, pose.p[1], k, dt);
    g.position.z = damp(g.position.z, pose.p[2], k, dt);
    g.rotation.x = damp(g.rotation.x, pose.r[0] + pitchIdle, k, dt);
    g.rotation.y = damp(g.rotation.y, pose.r[1] + yawIdle, 2.4, dt);
    g.rotation.z = damp(g.rotation.z, pose.r[2], k, dt);
    g.scale.setScalar(damp(g.scale.x, pose.s, k, dt));
  });

  return (
    <group ref={group}>
      <points geometry={data.geo} material={material} frustumCulled={false} />
      <lineSegments geometry={data.lineGeo} material={lineMaterial} frustumCulled={false} />
      <ProjectOrbit />
      <ClusterLabels />
    </group>
  );
}
