import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  REDUCED_CROSSFADE,
  TOAST_ENTER_SPRING,
  TOAST_EXIT_TRANSITION,
  isReducedMotionPreferred,
} from '../utils/motionTokens';

export interface ToastData {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

/**
 * Toast baru di bagian ATAS (poin 2.6):
 * - Di bawah safe-area atas, lebar maks 92%, tidak pernah menutup tombol utama atau bottom nav
 * - Masuk: turun + fade + skala dari 0.96 dengan spring; keluar: 180 ms
 * - Bisa di-swipe ke atas untuk menutup, role="status", maksimal 1 toast aktif
 */
export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  const reduced = isReducedMotionPreferred();

  return (
    <div
      className="pointer-events-none absolute top-[calc(10px+env(safe-area-inset-top))] inset-x-0 z-50 flex justify-center px-3"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -18, scale: 0.96 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={
              reduced
                ? { opacity: 0, transition: REDUCED_CROSSFADE }
                : { opacity: 0, y: -14, scale: 0.96, transition: TOAST_EXIT_TRANSITION }
            }
            transition={reduced ? REDUCED_CROSSFADE : TOAST_ENTER_SPRING}
            drag={reduced ? false : 'y'}
            dragConstraints={{ top: -80, bottom: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.y < -28 || info.velocity.y < -250) {
                onDismiss();
              }
            }}
            className="pointer-events-auto max-w-[92%] rounded-2xl bg-[#1C2333]/94 text-white px-4 py-2.5 text-[13.5px] font-medium leading-snug shadow-[0_14px_30px_-10px_rgba(28,35,51,0.38)] backdrop-blur-md flex items-center gap-3 select-none cursor-grab active:cursor-grabbing"
          >
            <span className="truncate">{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  onDismiss();
                }}
                className="shrink-0 text-[13px] font-bold text-[#B7F06A] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F06A] rounded px-1 py-0.5 cursor-pointer"
              >
                {toast.actionLabel}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
