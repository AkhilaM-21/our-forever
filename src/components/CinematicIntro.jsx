import { motion } from 'framer-motion';

export default function CinematicIntro({ onStart }) {
  return (
    <motion.div className="intro" exit={{ opacity: 0 }} transition={{ duration: 1.6 }}>
      <div className="stars" />
      <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 1.6 }}>
        Hey, Kannalu...
      </motion.h1>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8, duration: 1.6 }}>
        I planned a little surprise for you.
      </motion.p>
      <motion.button type="button" onClick={onStart} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3, duration: 1 }}>
        Start Our Journey ❤️
      </motion.button>
    </motion.div>
  );
}
