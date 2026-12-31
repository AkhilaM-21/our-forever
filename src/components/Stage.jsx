import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Character, { newAct } from './Character.jsx';
import Bouquet from './Bouquet.jsx';
import Fireworks from './Fireworks.jsx';
import { sceneTime } from '../clock.js';
import { BeachWorld } from '../scenes/BeachScene.jsx';
import { DinnerWorld } from '../scenes/DinnerScene.jsx';
import { DanceWorld } from '../scenes/DanceScene.jsx';
import { BalconyWorld } from '../scenes/BalconyScene.jsx';

const SKY = { beach: '#0a1435', dinner: '#160d22', dance: '#140a2a', balcony: '#0a1030' };

function Director({ scene, answer }) {
  const girl = useRef(), boy = useRef(), flowers = useRef(), served = useRef(), swing = useRef();
  const amb = useRef(), key = useRef();
  const gate = useRef(false);
  const fresh = useRef(true);
  const look = useRef(new THREE.Vector3());
  const goal = useRef(new THREE.Vector3());
  const { camera, size } = useThree();

  // A new scene resets poses; a new place also cuts the camera and positions (hidden by the veil).
  const lastEnv = useRef(scene.env);
  useEffect(() => {
    const moved = lastEnv.current !== scene.env;
    lastEnv.current = scene.env;
    for (const [who, ref] of [['girl', girl], ['boy', boy]]) {
      Object.assign(ref.current.act, newAct(), scene.start?.[who] ?? (moved ? {} : pick(ref.current.act)));
      if (moved) ref.current.snap();
    }
    if (moved) fresh.current = true;
  }, [scene]);

  useFrame((_, dt) => {
    const t = sceneTime();
    const sway = scene.direct(t, girl.current.act, boy.current.act, answer) || 0;
    gate.current = !!scene.fireworks?.(t, answer);

    const shot = scene.camera(t, answer);
    goal.current.fromArray(shot.pos);
    const aim = new THREE.Vector3().fromArray(shot.look);
    // Narrow (phone) screens: step back so both of them stay in frame.
    const aspect = size.width / size.height;
    if (aspect < 1) goal.current.sub(aim).multiplyScalar(1 + (1 - aspect) * 0.8).add(aim);
    const k = fresh.current ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 1.4);
    fresh.current = false;
    camera.position.lerp(goal.current, k);
    look.current.lerp(aim, k);
    camera.lookAt(look.current);

    const dim = scene.dim?.(t) ?? 1;
    amb.current.intensity = scene.light.amb * dim;
    key.current.intensity = scene.light.keyI * dim;

    if (flowers.current) {
      const spot = scene.bouquet?.(t);
      flowers.current.visible = !!spot;
      if (spot) flowers.current.position.lerp(aim.fromArray(spot), flowers.current.position.lengthSq() ? 0.06 : 1);
    }
    if (served.current) served.current.visible = !!scene.served?.(t);
    if (swing.current) swing.current.position.z = sway;
  });

  return (
    <>
      <color attach="background" args={[SKY[scene.env]]} />
      <fog attach="fog" args={[SKY[scene.env], 16, 70]} />
      <hemisphereLight ref={amb} args={[scene.light.sky, scene.light.ground, scene.light.amb]} />
      <directionalLight ref={key} position={[2, 5, 4]} color={scene.light.key} intensity={scene.light.keyI} />
      {scene.env === 'beach' && <BeachWorld />}
      {scene.env === 'dinner' && <DinnerWorld served={served} />}
      {scene.env === 'dance' && <DanceWorld />}
      {scene.env === 'balcony' && <BalconyWorld swing={swing} />}
      <Character ref={girl} who="girl" outfit={scene.outfit} />
      <Character ref={boy} who="boy" outfit={scene.outfit} />
      <Bouquet ref={flowers} />
      <Fireworks gate={gate} />
    </>
  );
}

// Carry position across scenes that share a place, so nobody teleports.
const pick = ({ x, y, z, ry, sit }) => ({ x, y, z, ry, sit });

export default function Stage(props) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ fov: 45, position: [0, 3.2, 11.5] }}>
      <Director {...props} />
    </Canvas>
  );
}
