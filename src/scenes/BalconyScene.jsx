import Proposal from '../components/Proposal.jsx';
import Dialogue from '../components/Dialogue.jsx';
import { restingPose } from '../components/SleepAnimation.jsx';
import { useSceneTime } from '../clock.js';
import { FairyLights, Moon, Ocean, Stars } from './sky.jsx';

const WOOD = <meshStandardMaterial color="#8a5c3a" roughness={0.7} />;

export function BalconyWorld({ swing }) {
  return (
    <group>
      <Stars />
      <Moon position={[-7, 8, -36]} />
      <Ocean z={-7} y={-3} moonX={-6} />
      <mesh position={[0, -0.12, 0.6]}><boxGeometry args={[7, 0.2, 5]} /><meshStandardMaterial color="#5a4034" /></mesh>
      {Array.from({ length: 29 }, (_, i) => (
        <mesh key={i} position={[(i - 14) * 0.25, 0.38, -1.8]}><cylinderGeometry args={[0.022, 0.022, 0.76, 8]} /><meshStandardMaterial color="#d8cdbb" /></mesh>
      ))}
      <mesh position={[0, 0.79, -1.8]}><boxGeometry args={[7.1, 0.08, 0.12]} />{WOOD}</mesh>
      {[-1.35, 1.35].map((x) => (
        <mesh key={x} position={[x, 1.5, -0.15]}><cylinderGeometry args={[0.06, 0.07, 3, 12]} />{WOOD}</mesh>
      ))}
      <mesh position={[0, 2.98, -0.15]}><boxGeometry args={[2.9, 0.12, 0.14]} />{WOOD}</mesh>
      <FairyLights from={[-1.35, 2.85, -0.1]} to={[1.35, 2.85, -0.1]} />
      <FairyLights from={[-3.4, 2.4, -1.7]} to={[-1.35, 2.9, -0.15]} n={12} sag={0.25} />
      <FairyLights from={[1.35, 2.9, -0.15]} to={[3.4, 2.4, -1.7]} n={12} sag={0.25} />
      <group ref={swing}>
        <mesh position={[0, 0.44, -0.08]}><boxGeometry args={[1.4, 0.07, 0.5]} />{WOOD}</mesh>
        <mesh position={[0, 0.76, -0.36]}><boxGeometry args={[1.4, 0.5, 0.06]} />{WOOD}</mesh>
        {[[-0.55, '#e88fa6'], [0.55, '#8fb6e8']].map(([x, c]) => (
          <mesh key={x} position={[x, 0.66, -0.25]} rotation={[0, 0, x * 0.4]} scale={[1, 1, 0.45]}><sphereGeometry args={[0.18, 16, 16]} /><meshStandardMaterial color={c} /></mesh>
        ))}
        {[-0.69, 0.69].map((x) => (
          <mesh key={x} position={[x, 1.7, -0.1]}><cylinderGeometry args={[0.012, 0.012, 2.5, 6]} /><meshStandardMaterial color="#cbb894" /></mesh>
        ))}
      </group>
      {[-2.4, -1.85, 1.9, 2.5].map((x, i) => (
        <group key={x} position={[x, 0, -1.35 + (i % 2) * 0.3]}>
          <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.16, 0.11, 0.32, 14]} /><meshStandardMaterial color="#b5653c" /></mesh>
          {[0, 1, 2, 3, 4].map((j) => (
            <mesh key={j} position={[Math.sin(j * 2.5) * 0.09, 0.42 + j * 0.05, Math.cos(j * 2.5) * 0.09]}><sphereGeometry args={[0.1, 10, 10]} /><meshStandardMaterial color="#3f7a4c" /></mesh>
          ))}
        </group>
      ))}
      <pointLight position={[0, 2.5, 0.8]} color="#ffcf8f" intensity={1.4} distance={6} />
    </group>
  );
}

export const balconyLight = { sky: '#93abff', ground: '#33293d', amb: 1.25, key: '#dbe6ff', keyI: 1.5 };
export const restingStart = { girl: { x: -0.19, sit: 1 }, boy: { x: 0.19, sit: 1 } };

export const balcony = {
  env: 'balcony',
  outfit: 'casual',
  mood: 'balcony',
  duration: 34,
  light: balconyLight,
  start: { girl: { x: -2.6, z: 0.9, ry: Math.PI / 2 }, boy: { x: -3.2, z: 0.9, ry: Math.PI / 2 } },
  direct(t, girl, boy) {
    if (t < 7) {
      const k = t / 7;
      Object.assign(girl, { x: -2.6 + 2.35 * k, z: 0.8, ry: Math.PI / 2, walk: 1, sit: 0 });
      Object.assign(boy, { x: -3.2 + 3.45 * k, z: 0.8, ry: Math.PI / 2, walk: 1, sit: 0 });
      return 0;
    }
    const swing = restingPose(t, girl, boy);
    if (t < 13) {
      girl.lean = 0.02; girl.headZ = 0; boy.headZ = 0;
      girl.headY = 0.25; boy.headY = -0.25;
      boy.armN = [-0.5, 0.05, 0.8];
    } else if (t > 20) {
      girl.headX = boy.headX = -0.14;
      girl.headY = boy.headY = -0.2;
    }
    return swing;
  },
  camera(t) {
    if (t < 8) return { pos: [0.4, 2.2, 6.2], look: [0, 1.1, -1] };
    if (t < 26) return { pos: [0.5, 1.5, 3.2], look: [0, 0.9, 0] };
    return { pos: [1.4, 2.7, 4.6], look: [-1.2, 1.3, -6] };
  },
  Overlay() {
    const t = useSceneTime();
    return <Dialogue id="bal">{t > 16 && t < 26 && 'This is my favourite place. Right next to you.'}</Dialogue>;
  },
};

export const proposal = {
  env: 'balcony',
  outfit: 'casual',
  mood: 'balcony',
  duration: null, // waits for an answer
  light: balconyLight,
  start: restingStart,
  direct(t, girl, boy, answer) {
    const swing = restingPose(t, girl, boy);
    if (answer !== 'yes') {
      girl.lean = -0.02; girl.headZ = answer ? 0.2 : -0.05; girl.headY = 0.4;
      boy.headY = -0.4; boy.headZ = answer ? -0.15 : 0;
    } else {
      girl.smile = boy.smile = 1.4;
      girl.eyes = boy.eyes = 0;
    }
    return swing;
  },
  camera(t, answer) {
    if (answer) return { pos: [0, 1.5, 3.4], look: [0, 1, 0] };
    return { pos: [-0.35, 1.45, 3.1], look: [0, 0.88, 0] };
  },
  fireworks: (t, answer) => answer === 'yes',
  Overlay: Proposal,
};
