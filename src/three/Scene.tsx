import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { MAX_DT } from './pointer';
import { caps } from '../lib/capabilities';
import { useStore } from '../lib/store';
import NeuralField from './NeuralField';
import { LabelLayer } from './ClusterLabels';
import { backdropFragment, backdropVertex } from './shaders';
import { pointer } from './pointer';

const COUNT = caps.lite ? 5000 : 14000;

function Backdrop() {
  const { size } = useThree();
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: backdropVertex,
        fragmentShader: backdropFragment,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uTime: { value: 0 },
          uAspect: { value: 1 },
          // Soft mint and lavender pools on the paper
          uTintA: { value: new THREE.Vector3(0.84, 0.94, 0.91) },
          uTintB: { value: new THREE.Vector3(0.9, 0.88, 0.98) },
        },
      }),
    [],
  );
  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uAspect.value = size.width / size.height;
  });
  return (
    <mesh material={mat} renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

function CameraRig() {
  const { camera } = useThree();
  useFrame((_, delta) => {
    const dt = Math.min(delta, MAX_DT);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.35, 2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * 0.22, 2, dt);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    frames.current++;
    if (frames.current === 3) useStore.setState({ sceneReady: true });
  });
  return null;
}

export default function Scene() {
  const ready = useStore((s) => s.sceneReady);
  const [dpr, setDpr] = useState(() => Math.min(caps.lite ? 1.5 : 1.75, window.devicePixelRatio || 1));
  const [quality, setQuality] = useState(1);
  const [visible, setVisible] = useState(true);

  // Pause rendering when the tab is hidden.
  useEffect(() => {
    const onVis = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-[1600ms]"
      style={{ opacity: ready ? 1 : 0 }}
      aria-hidden
    >
      <Canvas
        dpr={dpr}
        frameloop={visible ? 'always' : 'never'}
        gl={{ antialias: !caps.lite, powerPreference: 'high-performance', alpha: false, stencil: false }}
        camera={{ position: [0, 0, 8.5], fov: 42, near: 0.1, far: 80 }}
        onCreated={({ gl }) => {
          gl.setClearColor('#f4f2ec');
          gl.toneMapping = THREE.NoToneMapping;
        }}
        events={undefined}
      >
        <PerformanceMonitor
          flipflops={4}
          onDecline={() => {
            setDpr((d) => Math.max(1, d - 0.35));
            setQuality((q) => Math.max(0.5, q - 0.2));
          }}
          onIncline={() => setQuality((q) => Math.min(1, q + 0.1))}
          onFallback={() => {
            setDpr(1);
            setQuality(0.55);
          }}
        />
        <Backdrop />
        <CameraRig />
        <NeuralField count={COUNT} quality={quality} />
        <ReadySignal />
      </Canvas>
      {!caps.lite && <LabelLayer />}
    </div>
  );
}
