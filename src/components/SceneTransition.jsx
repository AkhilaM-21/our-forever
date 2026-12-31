import { AnimatePresence, motion } from 'framer-motion';

export default function SceneTransition({ covering }) {
  return (
    <AnimatePresence>
      {covering && (
        <motion.div className="veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.3 }}>
          <div className="stars" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
