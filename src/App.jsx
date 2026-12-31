import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import CinematicIntro from './components/CinematicIntro.jsx';
import SceneTransition from './components/SceneTransition.jsx';
import MusicController from './components/MusicController.jsx';
import { SCENES } from './scenes/index.js';
import { audio } from './audio.js';
import { resetClock } from './clock.js';

const loadStage = () => import('./components/Stage.jsx');
const Stage = lazy(loadStage);

// ?scene=5 jumps straight to a scene, handy for previewing.
const FIRST = Math.min(SCENES.length, Math.max(1, Number(new URLSearchParams(location.search).get('scene')) || 1)) - 1;

export default function App() {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(FIRST);
  const [covering, setCovering] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [run, setRun] = useState(0);
  const scene = SCENES[index];

  useEffect(() => { loadStage(); }, []);

  const goTo = useCallback((next) => {
    const change = () => {
      resetClock();
      setIndex(next);
    };
    if (SCENES[next].env === SCENES[index].env) return change();
    setCovering(true);
    setTimeout(() => {
      change();
      setTimeout(() => setCovering(false), 500);
    }, 1400);
  }, [index]);

  // Auto-advance; the proposal waits for an answer, then lingers a moment.
  useEffect(() => {
    if (!started) return undefined;
    const wait = scene.duration ?? (answer && index === SCENES.length - 3 ? 11 : null);
    if (wait == null) return undefined;
    const id = setTimeout(() => goTo(index + 1), wait * 1000);
    return () => clearTimeout(id);
  }, [started, index, answer, run, goTo, scene]);

  useEffect(() => { if (started) audio.setMood(scene.mood); }, [started, scene]);

  const start = () => {
    audio.start();
    resetClock();
    setStarted(true);
  };

  const replay = () => {
    setAnswer(null);
    setRun((n) => n + 1);
    goTo(0);
  };

  const { Overlay } = scene;

  return (
    <main>
      {started && (
        <>
          <Suspense fallback={<div className="loading">Setting the scene...</div>}>
            <Stage scene={scene} answer={answer} />
          </Suspense>
          <div className="overlay">
            <Overlay key={`${run}-${index}`} answer={answer} onAnswer={setAnswer} onReplay={replay} />
          </div>
          <div className="progress" aria-label={`Scene ${index + 1} of ${SCENES.length}`}>
            {SCENES.map((_, i) => <span key={i} className={i === index ? 'now' : i < index ? 'done' : ''}>{i <= index ? '♥' : '·'}</span>)}
          </div>
          <MusicController />
        </>
      )}
      <AnimatePresence>{!started && <CinematicIntro onStart={start} />}</AnimatePresence>
      <SceneTransition covering={covering} />
    </main>
  );
}
