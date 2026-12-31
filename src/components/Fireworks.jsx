import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audio } from '../audio.js';

const COLORS = ['#ff6b8b', '#ffd166', '#7ae7ff', '#c792ff', '#9dff8a', '#ffffff'];
const COUNT = 140;

function Burst({ index, delay, gate }) {
  const points = useRef();
  const state = useRef({ age: -delay, fired: false });
  const { dirs, positions } = useMemo(() => {
    const dirs = Array.from({ length: COUNT }, () => new THREE.Vector3().randomDirection().multiplyScalar(1.4 + Math.random() * 1.4));
    return { dirs, positions: new Float32Array(COUNT * 3) };
  }, []);

  useFrame((_, dt) => {
    const s = state.current;
    const p = points.current;
    if (!gate.current) { s.age = -delay; s.fired = false; p.visible = false; return; }
    s.age += Math.min(dt, 0.05);
    if (s.age > 3.2) {
      s.age = -Math.random() * 1.2;
      s.fired = false;
    }
    p.visible = s.age > 0;
    if (!p.visible) return;
    if (!s.fired) {
      s.fired = true;
      p.position.set((Math.random() - 0.5) * 14, 4.2 + Math.random() * 3, -10 - Math.random() * 4);
      p.material.color.set(COLORS[(index + Math.floor(Math.random() * 3)) % COLORS.length]);
      audio.boom();
    }
    const spread = 1 - Math.exp(-s.age * 2.2);
    dirs.forEach((d, i) => {
      positions[i * 3] = d.x * spread;
      positions[i * 3 + 1] = d.y * spread - s.age * s.age * 0.12;
      positions[i * 3 + 2] = d.z * spread;
    });
    p.geometry.attributes.position.needsUpdate = true;
    p.material.opacity = Math.max(0, 1 - s.age / 2.8);
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={0.11} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </points>
  );
}

export default function Fireworks({ gate }) {
  return [0, 0.5, 1.1, 1.7, 2.4].map((delay, i) => <Burst key={i} index={i} delay={delay} gate={gate} />);
}
