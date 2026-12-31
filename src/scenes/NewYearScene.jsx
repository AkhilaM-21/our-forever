import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Dialogue from '../components/Dialogue.jsx';
import { useSceneTime } from '../clock.js';
import { audio } from '../audio.js';

export const MIDNIGHT = 7;

export const newyear = {
  env: 'beach',
  outfit: 'beach',
  mood: 'newyear',
  duration: 30,
  light: { sky: '#9db4ff', ground: '#5a3d45', amb: 1.2, key: '#ffd9e6', keyI: 1.6 },
  fireworks: (t) => t > MIDNIGHT,
  direct(t, girl, boy) {
    const hug = t > 17;
    Object.assign(girl, { x: hug ? -0.17 : -0.25, z: -2.6, ry: hug ? Math.PI * 0.62 : Math.PI, walk: 0 });
    Object.assign(boy, { x: hug ? 0.17 : 0.25, z: -2.6, ry: hug ? -Math.PI * 0.62 : Math.PI, walk: 0 });
    girl.headX = boy.headX = t > MIDNIGHT && !hug ? -0.3 : 0;
    girl.headY = boy.headY = 0;
    girl.headZ = hug ? 0.22 : 0;
    boy.headZ = hug ? -0.1 : 0;
    girl.armP = hug ? [-1.25, -0.15, 0.9] : [0, 0.1, 0];
    girl.armN = hug ? [-1.25, -0.15, 0.9] : [0, 0.2, 0.1];
    boy.armP = hug ? [-1.2, -0.15, 0.9] : [0, 0.14, 0.1];
    boy.armN = hug ? [-1.2, -0.15, 0.9] : [0, 0.1, 0];
  },
  camera(t) {
    if (t < 17) return { pos: [1.6, 1.3, 2.4], look: [0, 2.6 + (t > MIDNIGHT ? 0.6 : 0), -8] };
    return { pos: [1.3, 1.75, 0.6], look: [0, 1.9, -5] };
  },
  Overlay() {
    const t = useSceneTime(100);
    const count = t >= 4 && t < MIDNIGHT ? 3 - Math.floor(t - 4) : null;
    useEffect(() => { if (count) audio.tick(72 + (3 - count) * 4); }, [count]);
    return (
      <>
        {count && <motion.div key={count} className="countdown" initial={{ opacity: 0, scale: 1.8 }} animate={{ opacity: 1, scale: 1 }}>{count}</motion.div>}
        <Dialogue id="pre">{t < 3.8 && t > 1 && 'Almost midnight...'}</Dialogue>
        {t > MIDNIGHT + 1 && (
          <h2 className="newyear" aria-label="HAPPY NEW YEAR KANNALU ❤️">
            {['HAPPY', 'NEW', 'YEAR', 'KANNALU', '❤️'].map((w, i) => (
              <motion.span key={w} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.7, duration: 1.2 }}>{w}</motion.span>
            ))}
          </h2>
        )}
      </>
    );
  },
};
