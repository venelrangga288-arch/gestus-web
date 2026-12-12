import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { WavingGestaMascot } from './WavingGestaMascot';
import { isReducedMotionPreferred, triggerHaptic } from '../utils/motionTokens';

interface UsernameStepProps {
  initialName?: string;
  onComplete: (username: string) => void;
}

/**
 * Layar onboarding input nama panggilan pertama kali ("Halo! Siapa namamu?"):
 * - Tanpa daftar, tanpa email/password, tanpa tombol login sosial
 * - Maskot Gesta melambai hidup dan melirik lembut ke bawah saat pengguna mengetik
 * - Keyboard-safe mobile-first layout pada kanvas alabaster #F8F7F4
 */
export const UsernameStep: React.FC<UsernameStepProps> = ({
  initialName = '',
  onComplete,
}) => {
  const [name, setName] = useState(() =>
    initialName && initialName !== 'Teman Gestus' && initialName !== 'Teman' ? initialName : ''
  );
  const [isFocused, setIsFocused] = useState(false);
  const [showEmptyHint, setShowEmptyHint] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const trimmed = name.trim();
  const reduced = isReducedMotionPreferred();

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const triggerShake = () => {
    if (shakeTimerRef.current) {
      window.clearTimeout(shakeTimerRef.current);
    }
    setIsShaking(false);
    requestAnimationFrame(() => {
      setIsShaking(true);
      shakeTimerRef.current = window.setTimeout(() => {
        setIsShaking(false);
        shakeTimerRef.current = null;
      }, 380);
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!trimmed) {
      triggerHaptic('wrong');
      setShowEmptyHint(true);
      triggerShake();
      inputRef.current?.focus();
      return;
    }
    triggerHaptic('tap');
    onComplete(trimmed.slice(0, 24));
  };

  return (
    <div
      data-testid="username-step-screen"
      className="h-full w-full bg-[#F8F7F4] font-sans overflow-y-auto no-scrollbar"
    >
      <div className="min-h-full flex flex-col justify-between px-6 pt-10 pb-7">
        {/* Top / Center Hero Stack — lifted gently for balanced mobile proportion */}
        <div className="flex-1 flex flex-col items-center justify-start pt-4 pb-4 w-full">
          <WavingGestaMascot
            isTyping={isFocused || name.length > 0}
            className="w-52 h-52 shrink-0"
          />

          {/* Brand Eyebrow: GESTUS + crisp coral-orange 4-point sparkle */}
          <div className="mt-2 inline-flex items-center justify-center gap-1.5">
            <span className="font-sans text-[13px] font-extrabold tracking-[0.06em] text-[#17171A] leading-none">
              GESTUS
            </span>
            <svg
              viewBox="0 0 16 16"
              className="w-3.5 h-3.5 shrink-0"
              aria-hidden="true"
            >
              <path
                d="M8 0.8L9.75 6.25L15.2 8L9.75 9.75L8 15.2L6.25 9.75L0.8 8L6.25 6.25L8 0.8Z"
                fill="#FB714E"
              />
            </svg>
          </div>

          <h1 className="font-sans text-[28px] font-extrabold tracking-[-0.03em] text-[#17171A] mt-2 text-center leading-[1.15]">
            Halo! Siapa namamu?
          </h1>

          <p className="font-sans text-[15px] font-normal text-[#716E68] mt-1.5 text-center leading-snug">
            Biar Gesta bisa menyapamu saat belajar.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-7 w-full max-w-[340px] flex flex-col items-center"
            noValidate
          >
            <label htmlFor="username-onboarding-input" className="sr-only">
              Nama panggilan
            </label>

            <motion.div
              animate={
                isShaking && !reduced
                  ? { x: [0, -7, 7, -5, 5, -2, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.36, ease: 'easeInOut' }}
              className="w-full"
            >
              <input
                ref={inputRef}
                id="username-onboarding-input"
                data-testid="username-input"
                type="text"
                value={name}
                maxLength={24}
                autoComplete="given-name"
                enterKeyHint="go"
                placeholder="Masukkan nama panggilanmu..."
                aria-invalid={showEmptyHint}
                aria-describedby={showEmptyHint ? 'username-empty-hint' : undefined}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onChange={(e) => {
                  setName(e.target.value);
                  if (showEmptyHint && e.target.value.trim().length > 0) {
                    setShowEmptyHint(false);
                  }
                }}
                className={`w-full rounded-[14px] bg-white px-4 py-3.5 font-sans text-[15px] font-medium text-[#17171A] placeholder:text-[#9E9A92] border shadow-[0_1px_4px_rgba(0,0,0,0.03)] outline-none transition-all ${
                  showEmptyHint
                    ? 'border-[#E86C52]/70 ring-4 ring-[#E86C52]/12'
                    : 'border-black/[0.12] focus:border-[#FE9D61]/75 focus:ring-4 focus:ring-[#FE9D61]/15'
                }`}
              />
            </motion.div>

            {showEmptyHint && (
              <p
                id="username-empty-hint"
                data-testid="username-empty-hint"
                role="alert"
                className="w-full text-left pl-1 mt-1.5 font-sans text-[12px] font-medium text-[#C84B31]"
              >
                Tulis namamu dulu ya
              </p>
            )}

            <button
              type="submit"
              data-testid="username-submit-btn"
              className="mt-3.5 w-full rounded-full bg-[#18181B] py-4 font-sans text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(24,24,27,0.16)] transition-all duration-200 hover:bg-[#232327] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-2"
            >
              <span>Mulai Belajar</span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="w-4 h-4 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M3.25 8H12.75M12.75 8L8.75 4M12.75 8L8.75 12"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              type="button"
              data-testid="username-skip-btn"
              onClick={() => {
                triggerHaptic('tap');
                onComplete('Teman');
              }}
              className="mt-2 min-h-[44px] px-5 rounded-full font-sans text-[14px] font-medium text-[#716E68] hover:text-[#17171A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B]"
            >
              Lewati
            </button>
          </form>
        </div>

        {/* Bottom Footer Micro-Caption */}
        <p className="shrink-0 font-sans text-[11px] text-[#8C877E] text-center pb-1 leading-relaxed">
          Tanpa daftar • Progres tersimpan otomatis di perangkat ini
        </p>
      </div>
    </div>
  );
};
