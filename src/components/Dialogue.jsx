import { AnimatePresence, motion } from 'framer-motion';

export default function Dialogue({ id, children, className = 'caption', speaker }) {
  return (
    <AnimatePresence mode="wait">
      {children && (
        <motion.div
          key={id}
          className={className}
          initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
          transition={{ duration: 1.1 }}
        >
          {speaker && <span className="speaker">{speaker}</span>}
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
