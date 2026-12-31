import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Stars({ count = 700 }) {
  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(60);
      p.set([v.x, Math.abs(v.y) * 0.8 + 1, v.z], i * 3);
    }
    return p;
  }, [count]);
  return (
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={0.17} color="#dfe8ff" fog={false} />
    </points>
  );
}

export function Moon({ position = [-9, 10, -40] }) {
  return (
    <group position={position}>
      <mesh><sphereGeometry args={[2.1, 32, 32]} /><meshBasicMaterial color="#fdf6dc" fog={false} /></mesh>
      {[2.7, 3.6].map((r) => (
        <mesh key={r}><sphereGeometry args={[r, 32, 32]} /><meshBasicMaterial color="#bcd0ff" transparent opacity={0.07} depthWrite={false} fog={false} /></mesh>
      ))}
    </group>
  );
}

export function Ocean({ z = -5, y = -0.04, moonX = -5 }) {
  const water = useRef();
  const glints = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const pos = water.current.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), v = pos.getY(i);
      pos.setZ(i, Math.sin(x * 0.55 + t * 0.9) * 0.07 + Math.sin(v * 0.9 + t * 1.4) * 0.06);
    }
    pos.needsUpdate = true;
    glints.current.children.forEach((g, i) => {
      g.scale.x = 0.6 + Math.sin(t * 1.7 + i * 1.9) * 0.4;
      g.position.x = moonX * (i / 22) + Math.sin(t * 0.6 + i) * 0.25;
    });
  });
  return (
    <group position={[0, y, z]}>
      <mesh ref={water} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}>
        <planeGeometry args={[120, 60, 80, 60]} />
        <meshStandardMaterial color="#10345c" roughness={0.25} metalness={0.5} emissive="#061a33" />
      </mesh>
      <group ref={glints}>
        {Array.from({ length: 22 }, (_, i) => (
          <mesh key={i} position={[0, 0.16, -i * 1.5 - 1]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.5 + i * 0.09, 0.07]} />
            <meshBasicMaterial color="#fff1c4" transparent opacity={0.55} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// A string of warm glowing bulbs that sags between two points.
export function FairyLights({ from, to, n = 16, sag = 0.35, color = '#ffd58a' }) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return (
      <mesh key={i} position={[from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * sag, from[2] + (to[2] - from[2]) * k]}>
        <sphereGeometry args={[0.035, 8, 8]} /><meshBasicMaterial color={color} />
      </mesh>
    );
  });
}

export function Candle({ position }) {
  const flame = useRef();
  useFrame(({ clock }) => {
    flame.current.scale.y = 1.6 + Math.sin(clock.elapsedTime * 9 + position[0] * 20) * 0.25;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.022, 0.022, 0.14, 10]} /><meshStandardMaterial color="#fff2da" /></mesh>
      <mesh ref={flame} position={[0, 0.17, 0]}><sphereGeometry args={[0.018, 8, 8]} /><meshBasicMaterial color="#ffb347" /></mesh>
    </group>
  );
}
