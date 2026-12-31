import { motion } from 'framer-motion';
import Dialogue from './Dialogue.jsx';
import { useSceneTime } from '../clock.js';

const RESULT = {
  yes: 'You just made my year beautiful! ❤️',
  no: "I'll still keep dreaming about our forever. ❤️",
};

export default function Proposal({ answer, onAnswer }) {
  const t = useSceneTime();
  if (answer) {
    return (
      <>
        <div className="hearts" aria-hidden="true">
          {Array.from({ length: answer === 'yes' ? 36 : 10 }, (_, i) => (
            <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 12) * 0.35}s`, fontSize: `${14 + (i % 5) * 7}px` }}>
              {answer === 'yes' ? '❤' : i % 2 ? '🙈' : '♡'}
            </span>
          ))}
        </div>
        <Dialogue id={answer} className="caption big">{RESULT[answer]}</Dialogue>
      </>
    );
  }
  const asked = t > 7;
  return (
    <>
      <Dialogue id={asked ? 'q' : 'ask'} speaker="Her" className="caption">
        {asked ? 'Shall we get married this year?' : t > 1.5 && 'Kannalu, can I ask you something?'}
      </Dialogue>
      {t > 9 && (
        <motion.div className="choices" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <button type="button" className="choice yes" onClick={() => onAnswer('yes')}>YES ❤️</button>
          <button type="button" className="choice no" onClick={() => onAnswer('no')}>NO 🙈</button>
        </motion.div>
      )}
    </>
  );
}
