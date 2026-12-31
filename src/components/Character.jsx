import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PEOPLE } from '../config.js';

// A scene "directs" a character by writing target values into `act`.
// The character eases towards them every frame, so poses never jump.
export const newAct = () => ({
  x: 0, y: 0, z: 0, ry: 0,
  walk: 0, sit: 0, lean: 0, bow: 0,
  headX: 0, headY: 0, headZ: 0,
  armP: [0, 0.08, 0], armN: [0, 0.08, 0], // [swing, outward, elbow]
  eyes: 1, smile: 1,
});

const OUTFITS = {
  girl: {
    beach: { top: '#8fcdee', bottom: '#8fcdee', shoes: '#d8c3a5', kind: 'saree' },
    dinner: { top: '#c8102e', bottom: '#c8102e', shoes: '#8c1020', kind: 'dress' },
    casual: { top: '#f4a9c0', bottom: '#5b6c9e', shoes: null, kind: 'shorts' },
  },
  boy: {
    beach: { top: '#f7f4ee', bottom: '#eeeae2', shoes: '#ffffff', kind: 'shirt' },
    dinner: { top: '#17171b', bottom: '#8d9096', shoes: '#2b2b30', kind: 'hoodie' },
    casual: { top: '#5f8f86', bottom: '#3d4252', shoes: null, kind: 'shorts' },
  },
};

function Mat({ c, rough = 0.75, ...rest }) {
  return <meshStandardMaterial color={c} roughness={rough} {...rest} />;
}

function Limb({ len, r1, r2, color }) {
  return (
    <group>
      <mesh position={[0, -len / 2, 0]}>
        <cylinderGeometry args={[r1, r2, len, 12]} />
        <Mat c={color} />
      </mesh>
      <mesh><sphereGeometry args={[r1, 12, 12]} /><Mat c={color} /></mesh>
      <mesh position={[0, -len, 0]}><sphereGeometry args={[r2, 12, 12]} /><Mat c={color} /></mesh>
    </group>
  );
}

const Character = forwardRef(function Character({ who, outfit }, ref) {
  const isGirl = who === 'girl';
  const { height, skin, hair } = PEOPLE[who];
  const o = OUTFITS[who][outfit];
  const bare = o.kind === 'shorts';
  const longSleeve = o.kind === 'hoodie' || o.kind === 'shirt';

  const act = useRef(newAct());
  const now = useRef(null);
  const root = useRef(), hips = useRef(), torso = useRef(), head = useRef();
  const armP = useRef(), armN = useRef(), foreP = useRef(), foreN = useRef();
  const legP = useRef(), legN = useRef(), shinP = useRef(), shinN = useRef();
  const eyeP = useRef(), eyeN = useRef(), mouth = useRef(), locks = useRef(), skirt = useRef(), pallu = useRef();
  const phase = useRef(0);

  useImperativeHandle(ref, () => ({ act: act.current, snap: () => { now.current = null; } }), []);

  useFrame(({ clock }, dt) => {
    const a = act.current;
    if (!now.current) now.current = structuredClone(a);
    const n = now.current;
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 5);
    for (const key in a) {
      if (Array.isArray(a[key])) a[key].forEach((v, i) => { n[key][i] += (v - n[key][i]) * k; });
      else n[key] += (a[key] - n[key]) * k;
    }
    const t = clock.elapsedTime + (isGirl ? 1.3 : 0);
    const breathe = Math.sin(t * 1.6) * 0.008;
    phase.current += Math.min(dt, 0.05) * 5.2 * n.walk;
    const s = Math.sin(phase.current) * 0.45 * n.walk;

    root.current.position.set(n.x, n.y, n.z);
    root.current.rotation.y = n.ry;
    hips.current.position.y = 0.92 - n.sit * 0.36 + Math.abs(Math.cos(phase.current)) * 0.025 * n.walk;
    torso.current.rotation.set(n.bow, 0, n.lean);
    torso.current.scale.set(1, 1 + breathe, 1 + breathe);
    head.current.rotation.set(n.headX, n.headY, n.headZ);

    const thigh = -1.5 * n.sit;
    legP.current.rotation.x = thigh + s;
    legN.current.rotation.x = thigh - s;
    shinP.current.rotation.x = 1.5 * n.sit + Math.max(0, -s) * 1.1;
    shinN.current.rotation.x = 1.5 * n.sit + Math.max(0, s) * 1.1;

    armP.current.rotation.set(n.armP[0] - s * 0.5, 0, n.armP[1]);
    armN.current.rotation.set(n.armN[0] + s * 0.5, 0, -n.armN[1]);
    foreP.current.rotation.x = -n.armP[2];
    foreN.current.rotation.x = -n.armN[2];

    const blink = t % 4.3 < 0.12 ? 0.1 : 1;
    const open = Math.max(0.08, Math.min(n.eyes, blink));
    eyeP.current.scale.y = eyeN.current.scale.y = open;
    mouth.current.scale.setScalar(0.7 + n.smile * 0.3);
    if (locks.current) locks.current.rotation.x = 0.06 + Math.sin(t * 1.3) * 0.035 + n.walk * 0.1;
    if (pallu.current) pallu.current.rotation.set(0.1 + Math.sin(t * 1.5) * 0.06 + n.walk * 0.15, 0, 0.05 + Math.sin(t * 1.1) * 0.05);
    if (skirt.current) {
      skirt.current.rotation.z = Math.sin(t * 1.2) * 0.025;
      skirt.current.scale.setScalar(1 - n.sit * 0.25);
      skirt.current.visible = n.sit < 0.5;
    }
  });

  const arm = (side, shoulder, fore) => (
    <group ref={shoulder} position={[side * (isGirl ? 0.19 : 0.245), 0.5, 0]}>
      <Limb len={0.3} r1={isGirl ? 0.043 : 0.062} r2={isGirl ? 0.037 : 0.05} color={longSleeve ? o.top : skin} />
      {!longSleeve && (
        <mesh position={[0, -0.04, 0]} scale={isGirl && o.kind === 'dress' ? [1.5, 1.15, 1.5] : [1.15, 1.3, 1.15]}>
          <sphereGeometry args={[0.065, 14, 14]} /><Mat c={o.top} />
        </mesh>
      )}
      <group ref={fore} position={[0, -0.3, 0]}>
        <Limb len={0.27} r1={isGirl ? 0.037 : 0.05} r2={isGirl ? 0.027 : 0.036} color={longSleeve ? o.top : skin} />
        {o.kind === 'shirt' && (
          <>
            <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.047, 0.043, 0.15, 14]} /><Mat c={skin} /></mesh>
            <mesh position={[0, -0.13, 0]}><cylinderGeometry args={[0.052, 0.051, 0.045, 14]} /><Mat c={o.top} /></mesh>
          </>
        )}
        <mesh position={[0, -0.31, 0]} scale={[1, 1.25, 0.7]}><sphereGeometry args={[0.042, 12, 12]} /><Mat c={skin} /></mesh>
      </group>
    </group>
  );

  const leg = (side, hip, knee) => (
    <group ref={hip} position={[side * 0.095, 0, 0]}>
      <Limb len={0.43} r1={isGirl ? 0.075 : 0.085} r2={0.062} color={o.bottom} />
      <group ref={knee} position={[0, -0.43, 0]}>
        <Limb len={0.42} r1={0.06} r2={0.042} color={o.kind === 'shorts' || isGirl ? skin : o.bottom} />
        <mesh position={[0, -0.455, 0.045]} scale={[1, 0.6, 1.8]}>
          <sphereGeometry args={[0.065, 14, 12]} /><Mat c={o.shoes || skin} />
        </mesh>
      </group>
    </group>
  );

  return (
    <group ref={root} scale={height}>
      <group ref={hips} position={[0, 0.92, 0]}>
        <mesh scale={[1, 0.75, 0.75]}><sphereGeometry args={[isGirl ? 0.16 : 0.17, 16, 16]} /><Mat c={o.bottom} /></mesh>
        {leg(1, legP, shinP)}
        {leg(-1, legN, shinN)}
        {(o.kind === 'dress' || o.kind === 'saree') && (
          <group ref={skirt}>
            <mesh position={[0, o.kind === 'saree' ? -0.4 : -0.25, 0]}>
              <cylinderGeometry args={[0.14, o.kind === 'saree' ? 0.27 : 0.36, o.kind === 'saree' ? 0.9 : 0.58, 28, 1, true]} />
              <Mat c={o.bottom} side={THREE.DoubleSide} />
            </mesh>
            {o.kind === 'saree' && (
              <mesh position={[0, -0.83, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.265, 0.012, 8, 40]} /><Mat c="#e8d5a0" rough={0.35} metalness={0.5} /></mesh>
            )}
          </group>
        )}

        <group ref={torso}>
          <mesh position={[0, 0.27, 0]} scale={[1, 1, 0.68]}>
            <cylinderGeometry args={[isGirl ? 0.165 : 0.23, isGirl ? 0.13 : 0.165, 0.46, 20]} />
            <Mat c={o.top} />
          </mesh>
          <mesh position={[0, 0.49, 0]} scale={[1, 0.5, 0.68]}>
            <sphereGeometry args={[isGirl ? 0.167 : 0.233, 20, 16]} /><Mat c={o.top} />
          </mesh>
          {isGirl && (
            <mesh position={[0, 0.04, 0]} scale={[1, 1, 0.72]}>
              <cylinderGeometry args={[0.132, 0.15, 0.07, 20]} /><Mat c={o.kind === 'saree' ? '#c7e8f8' : o.top} />
            </mesh>
          )}
          {o.kind === 'saree' && (
            <mesh position={[0, 0.3, 0.015]} rotation={[0, 0, -0.62]} scale={[1, 1, 0.75]}>
              <cylinderGeometry args={[0.17, 0.155, 0.13, 24, 1, true]} />
              <Mat c="#bfe6fa" side={THREE.DoubleSide} />
            </mesh>
          )}
          {o.kind === 'saree' && (
            <group ref={pallu} position={[0.085, 0.49, -0.112]}>
              <mesh position={[0, -0.35, 0]}><boxGeometry args={[0.13, 0.7, 0.012]} /><Mat c="#bfe6fa" /></mesh>
              <mesh position={[0, -0.7, 0]}><boxGeometry args={[0.132, 0.035, 0.016]} /><Mat c="#e8d5a0" rough={0.35} metalness={0.5} /></mesh>
            </group>
          )}
          {o.kind === 'dress' && (
            <mesh position={[0, 0.5, 0.114]}><boxGeometry args={[0.17, 0.09, 0.012]} /><Mat c={skin} /></mesh>
          )}
          {o.kind === 'hoodie' && (
            <mesh position={[0, 0.5, -0.13]} scale={[1.2, 0.8, 0.8]}><sphereGeometry args={[0.12, 16, 16]} /><Mat c={o.top} /></mesh>
          )}
          {arm(1, armP, foreP)}
          {arm(-1, armN, foreN)}

          <mesh position={[0, 0.57, 0]}><cylinderGeometry args={[0.052, 0.058, 0.11, 14]} /><Mat c={skin} /></mesh>
          <group ref={head} position={[0, 0.6, 0]}>
            <group position={[0, 0.16, 0]}>
              <mesh scale={isGirl ? [0.92, 1.1, 0.95] : [1, 1.06, 0.95]}><sphereGeometry args={[0.17, 32, 32]} /><Mat c={skin} /></mesh>
              {!isGirl && <mesh position={[0, -0.075, 0.02]} scale={[1.14, 0.72, 1]}><sphereGeometry args={[0.13, 24, 20]} /><Mat c={skin} /></mesh>}
              {[[eyeP, 1], [eyeN, -1]].map(([r, side]) => (
                <group key={side} position={[side * 0.062, 0.01, 0.144]}>
                  <group ref={r}>
                    <mesh scale={[1, 1.15, 0.45]}><sphereGeometry args={[0.025, 14, 14]} /><Mat c="#fff" /></mesh>
                    <mesh position={[0, 0, 0.009]}><sphereGeometry args={[0.016, 12, 12]} /><Mat c="#2a160d" rough={0.2} /></mesh>
                    <mesh position={[0.005, 0.007, 0.025]}><sphereGeometry args={[0.005, 8, 8]} /><meshBasicMaterial color="#fff" /></mesh>
                  </group>
                  <mesh position={[0, 0.047, 0.004]} rotation={[0, 0, -side * 0.08]}><boxGeometry args={[0.055, isGirl ? 0.009 : 0.019, 0.01]} /><Mat c={hair} /></mesh>
                  {isGirl && <mesh position={[side * 0.02, -0.052, -0.006]} scale={[1, 0.6, 0.2]}><sphereGeometry args={[0.022, 10, 10]} /><meshStandardMaterial color="#e06a6a" transparent opacity={0.45} /></mesh>}
                </group>
              ))}
              <mesh position={[0, -0.03, 0.165]}><sphereGeometry args={[0.019, 10, 10]} /><Mat c={skin} /></mesh>
              <group ref={mouth} position={[0, -0.07, 0.163]}>
                <mesh rotation={[0, 0, Math.PI * 1.15]}><torusGeometry args={[0.035, isGirl ? 0.008 : 0.006, 8, 18, Math.PI * 0.7]} /><Mat c={isGirl ? '#c2414f' : '#8d4038'} /></mesh>
              </group>

              {isGirl ? (
                <>
                  <mesh position={[0, 0.02, -0.012]} rotation={[-0.55, 0, 0]} scale={[1.02, 1.1, 1.04]}>
                    <sphereGeometry args={[0.178, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.53]} /><Mat c={hair} rough={0.45} side={THREE.DoubleSide} />
                  </mesh>
                  <group ref={locks} position={[0, 0.02, -0.08]}>
                    <mesh position={[0, -0.24, -0.02]} scale={[1.5, 1, 0.55]}><capsuleGeometry args={[0.105, 0.34, 8, 20]} /><Mat c={hair} rough={0.45} /></mesh>
                    {[-1, 1].map((side) => (
                      <mesh key={side} position={[side * 0.158, -0.17, 0.075]} rotation={[0, 0, side * 0.05]}><capsuleGeometry args={[0.036, 0.27, 6, 12]} /><Mat c={hair} rough={0.45} /></mesh>
                    ))}
                  </group>
                </>
              ) : (
                <>
                  <mesh position={[0, 0.035, -0.012]} rotation={[-0.45, 0, 0]} scale={[1.02, 1.08, 1.04]}>
                    <sphereGeometry args={[0.176, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><Mat c={hair} side={THREE.DoubleSide} />
                  </mesh>
                  {[[-0.085, 0.16, 0.055, 0.07], [0, 0.183, 0.065, 0.085], [0.085, 0.165, 0.05, 0.07], [-0.05, 0.17, -0.05, 0.08], [0.06, 0.17, -0.045, 0.08]].map(([x, y, z, r], i) => (
                    <mesh key={i} position={[x, y, z]} scale={[1.15, 0.72, 1.05]}><sphereGeometry args={[r, 16, 14]} /><Mat c={hair} /></mesh>
                  ))}
                  {/* beard */}
                  <mesh position={[0, -0.006, 0.006]} scale={[1.05, 1.125, 1.02]}>
                    <sphereGeometry args={[0.17, 32, 20, 0, Math.PI, Math.PI * 0.66, Math.PI * 0.34]} />
                    <meshStandardMaterial color={hair} roughness={1} />
                  </mesh>
                  <mesh position={[0, -0.052, 0.168]} rotation={[0, 0, 0.25]} scale={[1, 0.55, 1]}><torusGeometry args={[0.042, 0.012, 8, 16, Math.PI - 0.5]} /><Mat c={hair} /></mesh>
                </>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
});

export default Character;
