import { forwardRef } from 'react';
import * as THREE from 'three';

const BLOOMS = Array.from({ length: 17 }, (_, i) => {
  const r = Math.sqrt(i / 17) * 0.17;
  const a = i * 2.4;
  return { p: [Math.cos(a) * r, 0.2 - r * r * 2.2, Math.sin(a) * r], lily: i % 4 === 2 };
});

const Bouquet = forwardRef(function Bouquet(_, ref) {
  return (
    <group ref={ref} visible={false}>
      <mesh position={[0, 0, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.18, 0.36, 24, 1, true]} />
        <meshStandardMaterial color="#f6f1e8" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.07, 0.014, 8, 24]} /><meshStandardMaterial color="#e9b9c6" /></mesh>
      {BLOOMS.map(({ p, lily }, i) => (
        <group key={i} position={p}>
          {lily ? (
            [0, 1, 2, 3, 4, 5].map((j) => (
              <mesh key={j} rotation={[0, (j * Math.PI) / 3, 0.9]} scale={[0.35, 1, 0.6]}>
                <coneGeometry args={[0.055, 0.11, 8]} /><meshStandardMaterial color="#fffdf5" emissive="#444035" />
              </mesh>
            ))
          ) : (
            <>
              <mesh><sphereGeometry args={[0.042, 12, 10]} /><meshStandardMaterial color="#fffaf2" emissive="#3a3530" /></mesh>
              <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.024, 0.01, 8, 14]} /><meshStandardMaterial color="#f3ead9" /></mesh>
            </>
          )}
          <mesh position={[0.045, -0.02, 0.02]}><sphereGeometry args={[0.012, 6, 6]} /><meshStandardMaterial color="#7fae6a" /></mesh>
        </group>
      ))}
    </group>
  );
});

export default Bouquet;
