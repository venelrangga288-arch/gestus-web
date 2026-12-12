import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { COPY } from '../data/copy';
import {
  PAGE_SPRING,
  REDUCED_CROSSFADE,
  isReducedMotionPreferred,
} from '../utils/motionTokens';
import { PrimaryButton } from './PrimaryButton';
import { Mascot } from './Mascot';
import { Icon } from './Icon';

interface LoginBottomSheetProps {
  open: boolean;
  initialNickname: string;
  onClose: () => void;
  onSubmit: (nickname: string) => void;
}

/**
 * Bottom sheet kecil untuk "Masuk" di Onboarding 1:
 * kolom nama panggilan maks 20 karakter (tanpa password) + tombol hitam "Masuk".
 */
export const LoginBottomSheet: React.FC<LoginBottomSheetProps> = ({
  open,
  initialNickname,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(
    initialNickname === COPY.brand.defaultNickname ? '' : initialNickname
  );
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const reduced = isReducedMotionPreferred();

  useEffect(() => {
    if (open) {
      setError(null);
      window.setTimeout(() => inputRef.current?.focus(), 140);
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim().slice(0, 20);
    if (!cleaned) {
      setError(COPY.loginSheet.emptyError);
      inputRef.current?.focus();
      return;
    }
    onSubmit(cleaned);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="login-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={REDUCED_CROSSFADE}
          className="absolute inset-0 z-50 flex items-end justify-center bg-[#1C2333]/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-sheet-title"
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
            <div className="w-10 h-1 rounded-full bg-[#D2D0C9] mx-auto mb-4" aria-hidden="true" />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <Mascot variant="orange" size={40} mood="idle" interactive={false} seed={7} />
                <div>
                  <h2
                    id="login-sheet-title"
                    className="text-[20px] font-bold tracking-[-0.02em] text-[#1C2333]"
                  >
                    {COPY.loginSheet.title}
                  </h2>
                  <p className="text-[13px] text-[#666A73]">{COPY.loginSheet.subtitle}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={COPY.loginSheet.closeAria}
                className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-[#666A73] hover:text-[#1C2333] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <label
                htmlFor="gestus-nickname-input"
                className="block text-[13px] font-semibold text-[#4A4F5C] mb-1.5"
              >
                {COPY.loginSheet.fieldLabel}
              </label>
              <input
                ref={inputRef}
                id="gestus-nickname-input"
                type="text"
                maxLength={20}
                placeholder={COPY.loginSheet.placeholder}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={Boolean(error)}
                className="w-full h-[52px] rounded-[14px] bg-white border-[1.5px] border-[#E7E5DE] px-4 text-[16px] text-[#1C2333] placeholder:text-[#666A73] focus:outline-none focus:border-[#1C2333] transition-colors"
              />
              {error && (
                <p className="mt-1.5 text-[13px] font-medium text-[#C93B2F]" role="alert">
                  {error}
                </p>
              )}

              <div className="mt-5">
                <PrimaryButton type="submit">{COPY.loginSheet.submitCta}</PrimaryButton>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
