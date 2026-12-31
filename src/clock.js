import { useEffect, useState } from 'react';

// One shared scene clock, read by both the 3D stage and the text overlays.
export const clock = { start: performance.now() };
export const resetClock = () => { clock.start = performance.now(); };
export const sceneTime = () => (performance.now() - clock.start) / 1000;

export function useSceneTime(step = 200) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT(sceneTime()), step);
    return () => clearInterval(id);
  }, [step]);
  return t;
}
