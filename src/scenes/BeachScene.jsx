import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import Dialogue from '../components/Dialogue.jsx';
import { useSceneTime } from '../clock.js';
import { Moon, Ocean, Stars } from './sky.jsx';

function Palm({ position, lean = 0.2 }) {
  const crown = useRef();
  useFrame(({ clock }) => {
    crown.current.rotation.z = Math.sin(clock.elapsedTime * 0.8 + position[0]) * 0.07;
  });
  return (
    <group position={position} rotation={[0, 0, lean]}>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[0, i * 0.42 + 0.2, 0]}><cylinderGeometry args={[0.11 - i * 0.006, 0.13 - i * 0.006, 0.45, 10]} /><meshStandardMaterial color="#5c432f" /></mesh>
      ))}
      <group ref={crown} position={[0, 3.9, 0]}>
        {Array.from({ length: 8 }, (_, i) => (
          <group key={i} rotation={[0, (i * Math.PI) / 4, 0]}>
            <mesh position={[0.65, 0.05, 0]} rotation={[0, 0, -0.35]} scale={[1, 0.06, 0.24]}><sphereGeometry args={[0.75, 14, 8]} /><meshStandardMaterial color="#1f5c3d" /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function BeachWorld() {
  return (
    <group>
      <Stars />
      <Moon />
      <Ocean />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 9]}><planeGeometry args={[80, 28]} /><meshStandardMaterial color="#8d7352" roughness={1} /></mesh>
      <Palm position={[-4.6, 0, -1.5]} lean={0.18} />
      <Palm position={[-6.5, 0, 1]} lean={0.3} />
      <Palm position={[4.9, 0, -2]} lean={-0.22} />
    </group>
  );
}

export const beach = {
  env: 'beach',
  outfit: 'beach',
  mood: 'beach',
  duration: 26,
  light: { sky: '#8fb0ff', ground: '#4a3a30', amb: 1.1, key: '#cfdcff', keyI: 1.5 },
  direct(t, girl, boy) {
    const z = Math.max(-2.6, 3 - t * 0.3);
    const walking = z > -2.6 ? 1 : 0;
    // Facing the ocean, his local +x side is to her: the inner hands meet.
    Object.assign(girl, { x: -0.25, z, ry: Math.PI, walk: walking });
    Object.assign(boy, { x: 0.25, z, ry: Math.PI, walk: walking });
    girl.armN = [0, 0.2, 0.1]; boy.armP = [0, 0.14, 0.1];
    girl.headY = walking ? 0 : 0.35; boy.headY = walking ? 0 : -0.35;
  },
  camera(t) {
    const k = Math.min(1, t / 24);
    const e = k * k * (3 - 2 * k);
    return { pos: [e * 2.4, 3.2 - e * 1.7, 11.5 - e * 7.6], look: [0, 1.5 - e * 0.35, -5] };
  },
  Overlay() {
    const t = useSceneTime();
    return <Dialogue id="beach">{t > 3 && t < 14 && 'Just you, me and the sea...'}</Dialogue>;
  },
};
