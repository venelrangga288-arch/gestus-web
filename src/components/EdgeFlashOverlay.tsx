import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

export type EdgeFlashKind = 'correct' | 'wrong' | 'streak' | null;

interface EdgeFlashOverlayProps {
  flash: { id: number; kind: Exclude<EdgeFlashKind, null> } | null;
}

const FLASH_STYLES: Record<Exclude<EdgeFlashKind, null>, string> = {
  correct: 'inset 0 0 0 4px rgba(52, 194, 107, 0.72), inset 0 0 36px rgba(183, 240, 106, 0.35)',
  wrong: 'inset 0 0 0 4px rgba(229, 88, 75, 0.7), inset 0 0 32px rgba(242, 165, 157, 0.35)',
  streak: 'inset 0 0 0 4px rgba(255, 154, 77, 0.75), inset 0 0 42px rgba(255, 200, 61, 0.38)',
};

/**
 * Kilau visual tepi layar ramah Tuli (poin 7.3):
 * Memberi umpan balik non-audio yang jelas saat jawaban benar, salah, atau streak naik.
 */
export const EdgeFlashOverlay: React.FC<EdgeFlashOverlayProps> = ({ flash }) => {
  return (
    <AnimatePresence>
      {flash && (
        <motion.div
          key={flash.id}
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.52, times: [0, 0.25, 1], ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 z-40 rounded-[inherit]"
          style={{ boxShadow: FLASH_STYLES[flash.kind] }}
        />
      )}
    </AnimatePresence>
  );
};
