import { useState } from 'react';
import { motion } from 'framer-motion';
import { restingPose } from '../components/SleepAnimation.jsx';
import { useSceneTime } from '../clock.js';
import { SLEEP_SECONDS, FINAL_PHOTO } from '../config.js';
import { balconyLight, restingStart } from './BalconyScene.jsx';

export const goodnight = {
  env: 'balcony',
  outfit: 'casual',
  mood: 'sleep',
  duration: null,
  light: balconyLight,
  start: restingStart,
  dim: (t) => 1 - Math.min(1, t / SLEEP_SECONDS) * 0.65,
  direct: (t, girl, boy) => restingPose(t, girl, boy, Math.min(1, t / 14)),
  camera(t) {
    const k = Math.min(1, t / SLEEP_SECONDS);
    return { pos: [-0.4 + k * 0.8, 1.5 + k * 0.5, 3.2 + k * 1.4], look: [0, 0.9 + k * 0.2, -k] };
  },
  Overlay({ onReplay }) {
    const t = useSceneTime(500);
    const [photo, setPhoto] = useState(true);
    if (t < SLEEP_SECONDS) return null;
    const line = (delay) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 2 } });
    return (
      <motion.div className="night" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 6 }}>
        <div className="stars" />
        {photo && <motion.img {...line(4)} src={FINAL_PHOTO} alt="Us" onError={() => setPhoto(false)} />}
        <motion.h2 {...line(5)}>Goodnight, my love. ❤️</motion.h2>
        <motion.p {...line(8)}>Until we meet in real life...</motion.p>
        <motion.p {...line(11)}>One day, this won't be just a dream.</motion.p>
        <motion.div className="glow-heart" {...line(14)}>❤</motion.div>
        <motion.button type="button" onClick={onReplay} {...line(18)}>Replay our night</motion.button>
      </motion.div>
    );
  },
};
