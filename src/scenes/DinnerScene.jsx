import Dialogue from '../components/Dialogue.jsx';
import { useSceneTime } from '../clock.js';
import { Candle, FairyLights, Moon, Ocean, Stars } from './sky.jsx';

const ROSES = [[-0.07, 0, '#c4122f'], [0.05, 0.03, '#fff6ee'], [0, -0.06, '#c4122f'], [0.08, -0.04, '#fff6ee'], [-0.03, 0.06, '#c4122f']];

function Chair({ x, facing }) {
  return (
    <group position={[x, 0, 0]} rotation={[0, facing, 0]}>
      <mesh position={[0, 0.46, -0.04]}><boxGeometry args={[0.46, 0.06, 0.44]} /><meshStandardMaterial color="#6b3f27" /></mesh>
      <mesh position={[0, 0.8, -0.28]}><boxGeometry args={[0.46, 0.66, 0.05]} /><meshStandardMaterial color="#6b3f27" /></mesh>
      {[[-0.2, -0.23], [0.2, -0.23], [-0.2, 0.15], [0.2, 0.15]].map(([a, b]) => (
        <mesh key={`${a}${b}`} position={[a, 0.22, b]}><cylinderGeometry args={[0.022, 0.022, 0.44, 8]} /><meshStandardMaterial color="#4c2c1b" /></mesh>
      ))}
    </group>
  );
}

function Food({ x }) {
  return (
    <group position={[x, 0.79, 0]}>
      <mesh><cylinderGeometry args={[0.14, 0.11, 0.022, 28]} /><meshStandardMaterial color="#fbf7ef" /></mesh>
      <mesh position={[0, 0.03, 0]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.072, 16, 12]} /><meshStandardMaterial color="#e2a548" /></mesh>
      <mesh position={[0.05, 0.035, 0.04]}><sphereGeometry args={[0.025, 8, 8]} /><meshStandardMaterial color="#b9331f" /></mesh>
      <mesh position={[-0.05, 0.03, -0.045]}><sphereGeometry args={[0.022, 8, 8]} /><meshStandardMaterial color="#4f8a3a" /></mesh>
      <mesh position={[0, 0.07, 0.17]}><cylinderGeometry args={[0.028, 0.012, 0.12, 12]} /><meshStandardMaterial color="#ffd9e0" transparent opacity={0.6} /></mesh>
    </group>
  );
}

export function DinnerWorld({ served }) {
  return (
    <group>
      <Stars count={300} />
      <Moon position={[6, 9, -40]} />
      <Ocean z={-6} y={-0.5} moonX={4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 2]}><planeGeometry args={[14, 12]} /><meshStandardMaterial color="#4a2a1c" roughness={0.6} /></mesh>
      {/* window wall: only the frame, so the sea shows through */}
      {[-6, -3, 0, 3, 6].map((x) => (
        <mesh key={x} position={[x, 2, -4]}><boxGeometry args={[0.14, 4, 0.14]} /><meshStandardMaterial color="#3a2116" /></mesh>
      ))}
      <mesh position={[0, 3.6, -4]}><boxGeometry args={[12.2, 0.3, 0.2]} /><meshStandardMaterial color="#3a2116" /></mesh>
      <mesh position={[0, 0.2, -4]}><boxGeometry args={[12.2, 0.4, 0.2]} /><meshStandardMaterial color="#3a2116" /></mesh>
      <FairyLights from={[-6, 3.4, -3.8]} to={[0, 3.4, -3.8]} n={22} />
      <FairyLights from={[0, 3.4, -3.8]} to={[6, 3.4, -3.8]} n={22} />

      <mesh position={[0, 0.75, 0]}><cylinderGeometry args={[0.52, 0.52, 0.05, 36]} /><meshStandardMaterial color="#f5ece0" /></mesh>
      <mesh position={[0, 0.56, 0]}><cylinderGeometry args={[0.53, 0.6, 0.34, 36, 1, true]} /><meshStandardMaterial color="#efe3d2" side={2} /></mesh>
      <mesh position={[0, 0.38, 0]}><cylinderGeometry args={[0.05, 0.14, 0.72, 12]} /><meshStandardMaterial color="#3a2116" /></mesh>
      <Chair x={-0.66} facing={Math.PI / 2} />
      <Chair x={0.66} facing={-Math.PI / 2} />

      <Candle position={[-0.06, 0.78, -0.24]} />
      <Candle position={[0.14, 0.78, -0.18]} />
      <pointLight position={[0, 1.25, 0.1]} color="#ffb060" intensity={2.2} distance={5} />
      <group position={[-0.1, 0.84, -0.02]}>
        {ROSES.map(([x, z, c]) => (
          <mesh key={`${x}${z}`} position={[x, 0.06, z]}><sphereGeometry args={[0.035, 10, 10]} /><meshStandardMaterial color={c} /></mesh>
        ))}
        <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.04, 0.03, 0.12, 12]} /><meshStandardMaterial color="#9fc7d8" transparent opacity={0.6} /></mesh>
      </group>
      <group ref={served} visible={false}>
        <Food x={-0.3} />
        <Food x={0.3} />
      </group>
      {[-3.6, 3.6].map((x) => (
        <group key={x} position={[x, 0, -3]}>
          <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.25, 0.18, 0.7, 16]} /><meshStandardMaterial color="#b98a4a" /></mesh>
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={i} position={[Math.cos(i * 2.4) * 0.25 * ((i % 3) / 2), 0.8 + (i % 4) * 0.09, Math.sin(i * 2.4) * 0.22]}>
              <sphereGeometry args={[0.09, 10, 10]} /><meshStandardMaterial color={i % 2 ? '#c4122f' : '#fff3ea'} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

const SIT = 14;

export const dinner = {
  env: 'dinner',
  outfit: 'dinner',
  mood: 'dinner',
  duration: 44,
  light: { sky: '#ffd2a1', ground: '#4a2418', amb: 1.15, key: '#ffca85', keyI: 1.5 },
  start: { girl: { x: -1.5, z: 2.6, ry: Math.PI }, boy: { x: -0.7, z: 2.9, ry: Math.PI } },
  served: (t) => t > SIT + 4,
  direct(t, girl, boy) {
    const walking = t < 6 ? 1 : 0;
    // 0-6 walk in, 6-11 he stays by her chair while she sits, 11+ he takes his seat.
    if (t < 6) {
      const k = t / 6;
      Object.assign(girl, { x: -1.5 + 0.45 * k, z: 2.6 - 2.15 * k, ry: Math.PI });
      Object.assign(boy, { x: -0.7 - 0.55 * k, z: 2.9 - 2.9 * k, ry: Math.PI });
    } else if (t < SIT) {
      const seated = t > 8;
      Object.assign(girl, { x: seated ? -0.66 : -0.9, z: seated ? 0 : 0.35, ry: Math.PI / 2 });
      const leaving = t > 11;
      Object.assign(boy, leaving ? { x: 0.66, z: 0.35, ry: Math.PI / 2 } : { x: -1.15, z: -0.1, ry: Math.PI / 2 });
    } else {
      Object.assign(girl, { x: -0.66, z: 0, ry: Math.PI / 2 });
      Object.assign(boy, { x: 0.66, z: 0, ry: -Math.PI / 2 });
    }
    girl.walk = walking;
    boy.walk = walking || (t > 11 && t < 13.5) ? 1 : 0;
    girl.sit = t > 8 ? 1 : 0;
    boy.sit = t > SIT ? 1 : 0;
    boy.bow = t > 7 && t < 11 ? 0.18 : 0;
    boy.armP = boy.armN = t > 7 && t < 11 ? [-1.1, 0.05, 0.5] : [0, 0.08, 0];

    if (t > SIT) {
      // Taking turns: one lifts a bite while the other talks with a hand.
      const bite = (offset) => Math.max(0, Math.sin((t + offset) * 1.1)) ** 3;
      const g = t > SIT + 6 ? bite(0) : 0;
      const b = t > SIT + 6 ? bite(2.8) : 0;
      girl.armN = [-0.45 - g * 0.55, 0.05, 1.15 + g * 1.0];
      girl.armP = [-0.45, 0.1 + Math.sin(t * 2.1) * 0.06, 1.15 + b * 0.25];
      boy.armP = [-0.45 - b * 0.55, 0.05, 1.15 + b * 1.0];
      boy.armN = [-0.45, 0.1 + Math.sin(t * 1.8) * 0.06, 1.15 + g * 0.25];
      girl.headX = g * 0.14 - 0.02; boy.headX = b * 0.14 + 0.08;
      girl.headZ = Math.sin(t * 0.5) * 0.09; boy.headZ = Math.sin(t * 0.4 + 1) * 0.07;
      girl.headY = -0.18; boy.headY = 0.18;
      girl.smile = 1.1 + Math.sin(t * 1.4) * 0.2; boy.smile = 1.1 + Math.cos(t * 1.2) * 0.2;
    } else {
      girl.armP = girl.armN = [0, 0.1, 0];
      girl.headX = boy.headX = girl.headY = boy.headY = girl.headZ = boy.headZ = 0;
    }
  },
  camera(t) {
    if (t < SIT) return { pos: [0.6, 1.9, 4.6], look: [-0.4, 1, 0] };
    const a = Math.sin((t - SIT) * 0.12) * 0.55;
    return { pos: [Math.sin(a) * 2.9, 1.65, Math.cos(a) * 2.9], look: [0, 1.02, 0] };
  },
  Overlay() {
    const t = useSceneTime();
    const line = t > 2 && t < 10 ? 'A table by the sea, just for us.' : t > 24 && t < 36 ? 'I could talk to you all night...' : null;
    return <Dialogue id={line}>{line}</Dialogue>;
  },
};
