import Dialogue from '../components/Dialogue.jsx';
import { useSceneTime } from '../clock.js';

export const bouquet = {
  env: 'beach',
  outfit: 'beach',
  mood: 'bouquet',
  duration: 22,
  light: { sky: '#a8bcff', ground: '#5a4238', amb: 1.35, key: '#ffe9cf', keyI: 1.8 },
  direct(t, girl, boy) {
    Object.assign(girl, { x: -0.42, z: -2.4, ry: Math.PI * 0.4, walk: 0 });
    Object.assign(boy, { x: 0.42, z: -2.4, ry: -Math.PI * 0.4, walk: 0 });
    const offer = t > 4;
    const taken = t > 10;
    girl.armP = girl.armN = taken ? [0, 0.12, 0] : offer ? [-1.25, -0.08, 0.35] : [-0.5, -0.1, 1.5];
    boy.armP = boy.armN = taken ? [-0.55, -0.12, 1.45] : t > 7 ? [-1.25, -0.08, 0.35] : [0, 0.1, 0];
    girl.headZ = taken ? 0.14 : 0; boy.headZ = taken ? -0.1 : 0;
    girl.headX = boy.headX = girl.headY = boy.headY = 0;
    boy.eyes = t > 13 && t < 17 ? 0 : 1;
  },
  // Where the flowers are: behind her back → offered → in his hands.
  bouquet(t) {
    if (t < 4) return [-0.3, 1.02, -2.33];
    if (t < 10) return [-0.04, 1.16, -2.25];
    return [0.22, 1.2, -2.18];
  },
  camera(t) {
    const k = Math.min(1, t / 20);
    return { pos: [0.5 - k, 1.5, 0.9 - k * 0.5], look: [0, 1.22, -2.4] };
  },
  Overlay() {
    const t = useSceneTime();
    return <Dialogue id="b">{t > 6 && 'A little surprise for the person who makes my world beautiful.'}</Dialogue>;
  },
};
