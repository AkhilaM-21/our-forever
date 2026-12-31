import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import Dialogue from '../components/Dialogue.jsx';
import { danceChoreography } from '../components/CoupleDance.jsx';
import { useSceneTime } from '../clock.js';
import { DANCE_BPM } from '../config.js';
import { Candle, FairyLights, Stars } from './sky.jsx';

export function DanceWorld() {
  const glow = useRef();
  useFrame(({ clock }) => {
    glow.current.intensity = 2 + Math.max(0, Math.sin((clock.elapsedTime * DANCE_BPM * Math.PI) / 30)) * 0.8;
  });
  return (
    <group>
      <Stars count={350} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}><circleGeometry args={[14, 48]} /><meshStandardMaterial color="#1c1030" /></mesh>
      {Array.from({ length: 17 }, (_, i) => (
        <mesh key={i} position={[(i - 8) * 0.34, -0.02, 0]}><boxGeometry args={[0.32, 0.02, 5 - Math.abs(i - 8) * 0.25]} /><meshStandardMaterial color={i % 2 ? '#8a5a33' : '#7a4d2b'} roughness={0.35} metalness={0.15} /></mesh>
      ))}
      {[-3.2, 3.2].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.6, -2.4]}><cylinderGeometry args={[0.05, 0.06, 3.2, 10]} /><meshStandardMaterial color="#e8d9c0" /></mesh>
          <Candle position={[x * 0.75, 0, -1.4]} />
          <Candle position={[x * 0.85, 0, 0.3]} />
        </group>
      ))}
      <FairyLights from={[-3.2, 3.2, -2.4]} to={[3.2, 3.2, -2.4]} n={30} sag={0.6} />
      <FairyLights from={[-3.2, 3.2, -2.4]} to={[-4, 2.6, 2]} n={18} />
      <FairyLights from={[3.2, 3.2, -2.4]} to={[4, 2.6, 2]} n={18} />
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={i} position={[Math.sin(i * 7.3) * 7, 0.6 + ((i * 53) % 37) / 10, -5 - (i % 6)]}>
          <sphereGeometry args={[0.1 + (i % 4) * 0.04, 10, 10]} />
          <meshBasicMaterial color={i % 2 ? '#c79bff' : '#ffd58a'} transparent opacity={0.35} />
        </mesh>
      ))}
      <pointLight ref={glow} position={[-2, 2.6, 1]} color="#b57bff" distance={8} />
      <pointLight position={[2, 2.4, 1]} color="#ffc46b" intensity={2.4} distance={8} />
    </group>
  );
}

export const dance = {
  env: 'dance',
  outfit: 'dinner',
  mood: 'dance',
  duration: 50,
  light: { sky: '#cdb4ff', ground: '#4a2a20', amb: 1.1, key: '#ffd9a8', keyI: 1.3 },
  start: { girl: { x: -0.42, z: 0, ry: Math.PI / 2 }, boy: { x: 0.42, z: 0, ry: -Math.PI / 2 } },
  direct: danceChoreography,
  camera(t) {
    const a = Math.sin(t * 0.09) * 0.7;
    const d = 3.5 - Math.sin(t * 0.13) * 0.5;
    return { pos: [Math.sin(a) * d, 1.6, Math.cos(a) * d], look: [0, 1.05, 0] };
  },
  Overlay() {
    const t = useSceneTime();
    return <Dialogue id="d">{t > 2 && t < 10 && 'Our first dance.'}</Dialogue>;
  },
};
