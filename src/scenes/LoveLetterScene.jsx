import Dialogue from '../components/Dialogue.jsx';
import { restingPose } from '../components/SleepAnimation.jsx';
import { useSceneTime } from '../clock.js';
import { balconyLight, restingStart } from './BalconyScene.jsx';

const LINES = [
  'My love, there are a few things I want to tell you...',
  'I am waiting to meet you.',
  'I am waiting to hug you.',
  'You know, my hands are craving to hold your hands and cross roads together, just like we used to do.',
  'I honestly cannot wait anymore.',
  'Please come to India as soon as possible.',
  'I just want you beside me.',
  'And one more thing, kannalu...',
  'I want to be with you until my last breath.',
  'Whatever happens in between, I want us to hold on to each other.',
  "Even when life gets difficult, please don't give up on us.",
  'I am choosing you, and I want us to keep choosing each other.',
  'You are my today and all my tomorrows. ❤️',
];

// Longer lines stay longer: reading time grows with length.
const ENDS = LINES.reduce((ends, line) => [...ends, (ends.at(-1) ?? 2) + 4.5 + line.length * 0.055], []);

export const letter = {
  env: 'balcony',
  outfit: 'casual',
  mood: 'balcony',
  duration: ENDS.at(-1) + 3,
  light: balconyLight,
  start: restingStart,
  direct: (t, girl, boy) => restingPose(t, girl, boy),
  camera(t) {
    const k = Math.min(1, t / ENDS.at(-1));
    return { pos: [0.9 - k * 1.3, 1.55, 3.4 - k * 0.8], look: [0, 1.2, 0] };
  },
  Overlay() {
    const t = useSceneTime();
    const i = t < 2 ? -1 : ENDS.findIndex((end) => t < end);
    const index = t >= ENDS.at(-1) ? LINES.length - 1 : i;
    return (
      <Dialogue id={index} className={index === LINES.length - 1 ? 'letter final' : 'letter'}>
        {index >= 0 && LINES[index]}
      </Dialogue>
    );
  },
};
