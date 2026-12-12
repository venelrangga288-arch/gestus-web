import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { COPY } from '../data/copy';
import type { CameraErrorInfo } from '../utils/cameraPermission';
import {
  BUTTON_SPRING,
  PAGE_SPRING,
  REDUCED_CROSSFADE,
  isReducedMotionPreferred,
  triggerHaptic,
} from '../utils/motionTokens';
import { Mascot } from './Mascot';
import { PrimaryButton } from './PrimaryButton';
import { Icon } from './Icon';

interface CameraPermissionSheetProps {
  open: boolean;
  errorInfo: CameraErrorInfo | null;
  retrying?: boolean;
  onRetry: () => void;
  onContinueWithout: () => void;
  onClose: () => void;
}

/**
 * Bottom sheet ramah saat izin kamera ditolak / gagal (poin 2.3):
 * Menampilkan Gesta (mood sad/sleep), judul singkat, satu kalimat penyebab,
 * serta tombol "Coba lagi" dan "Lanjut tanpa kamera".
 */
export const CameraPermissionSheet: React.FC<CameraPermissionSheetProps> = ({
  open,
  errorInfo,
  retrying = false,
  onRetry,
  onContinueWithout,
  onClose,
}) => {
  const reduced = isReducedMotionPreferred();
  const mood = errorInfo?.code === 'NotFoundError' ? 'sleep' : 'sad';

  return (
    <AnimatePresence>
      {open && errorInfo && (
        <motion.div
          key="camera-sheet-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={REDUCED_CROSSFADE}
          role="dialog"
          aria-modal="true"
          aria-labelledby="camera-sheet-title"
          className="absolute inset-0 z-50 flex items-end justify-center bg-[#1C2333]/42 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={reduced ? { opacity: 0 } : { y: '100%' }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: '100%' }}
            transition={reduced ? REDUCED_CROSSFADE : PAGE_SPRING}
            className="w-full rounded-t-[28px] bg-[#F7F6F1] px-6 pt-3 pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[0_-16px_40px_rgba(28,35,51,0.18)]"
          >
            {/* Grab handle */}
            <div className="w-10 h-1 rounded-full bg-[#D2D0C9] mx-auto mb-3" aria-hidden="true" />

            <div className="flex justify-end -mt-2 -mr-2">
              <button
                type="button"
                onClick={onClose}
                aria-label={COPY.cameraPermission.closeAria}
                className="w-11 h-11 rounded-full flex items-center justify-center text-[#666A73] hover:text-[#1C2333] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <div className="flex flex-col items-center text-center -mt-3">
              <div className="mb-2">
                <Mascot
                  variant="orange"
                  size={84}
                  mood={mood}
                  interactive={false}
                  seedOffset={88}
                  ariaLabel="Gesta menunggu akses kamera"
                />
              </div>

              <h2
                id="camera-sheet-title"
                className="text-[20px] font-bold tracking-[-0.02em] text-[#1C2333]"
              >
                {errorInfo.title}
              </h2>
              <p className="mt-1.5 text-[14.5px] text-[#4A4F5C] leading-snug max-w-[300px]">
                {errorInfo.message}
              </p>

              <div className="mt-5 w-full flex flex-col gap-2.5">
                <PrimaryButton loading={retrying} onClick={onRetry}>
                  {COPY.cameraPermission.sheetRetry}
                </PrimaryButton>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={BUTTON_SPRING}
                  onClick={() => {
                    triggerHaptic('tap');
                    onContinueWithout();
                  }}
                  className="w-full h-[50px] min-h-[44px] rounded-full bg-white border border-[#E7E5DE] text-[#1C2333] font-semibold text-[15.5px] hover:border-[#CFCBC1] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
                >
                  {COPY.cameraPermission.sheetContinueWithout}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
