import React, { useState } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import {
  BUTTON_SPRING,
  REDUCED_CROSSFADE,
  isReducedMotionPreferred,
  triggerHaptic,
} from '../utils/motionTokens';
import { Icon } from './Icon';

interface PrimaryButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: React.ReactNode;
  labelKey?: string;
  showArrow?: boolean;
  loading?: boolean;
  stateVariant?: 'default' | 'success';
}

/**
 * Tombol utama pil Gestus (poin 3.5 & 3.8):
 * - whileTap scale 0.94 dengan spring tombol (stiffness 500, damping 28)
 * - Bayangan mengecil saat ditekan, pantulan balik 1.03 -> 1.0 & kilau tipis menyapu saat lepas
 * - Ikon panah bergeser +4px saat ditekan
 * - Label dapat berganti dengan cross-fade + translateY 8px saat labelKey berubah
 * - stateVariant="success" menampilkan warna lime + ikon centang (izin kamera berhasil)
 */
export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  labelKey,
  showArrow = false,
  loading = false,
  stateVariant = 'default',
  disabled,
  className = '',
  type = 'button',
  onClick,
  ...props
}) => {
  const [pressed, setPressed] = useState(false);
  const [sheenCount, setSheenCount] = useState(0);
  const [bouncing, setBouncing] = useState(false);

  const isDisabled = Boolean(disabled || loading);
  const isSuccess = stateVariant === 'success';
  const reduced = isReducedMotionPreferred();

  const handlePointerDown = () => {
    if (isDisabled) return;
    setPressed(true);
    triggerHaptic('tap');
  };

  const handleRelease = (triggerEffects: boolean) => {
    if (!pressed) return;
    setPressed(false);
    if (triggerEffects && !isDisabled) {
      setSheenCount((c) => c + 1);
      if (!reduced) {
        setBouncing(true);
        window.setTimeout(() => setBouncing(false), 160);
      }
    }
  };

  const surfaceClass = isSuccess
    ? 'bg-[#B7F06A] text-[#1F3A12] cursor-default'
    : isDisabled
    ? 'bg-[#D6D5D0] text-[#666A73] cursor-not-allowed'
    : 'bg-[#0A0A0A] text-white cursor-pointer hover:bg-[#1A1C22]';

  const shadowStyle =
    isDisabled || isSuccess
      ? isSuccess
        ? '0 10px 24px -8px rgba(143, 218, 62, 0.55)'
        : 'none'
      : pressed
      ? '0 3px 8px -2px rgba(10, 10, 10, 0.36)'
      : '0 10px 24px -6px rgba(10, 10, 10, 0.38)';

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      animate={{ scale: bouncing ? 1.03 : 1 }}
      whileTap={isDisabled ? undefined : { scale: 0.94 }}
      transition={BUTTON_SPRING}
      onPointerDown={handlePointerDown}
      onPointerUp={() => handleRelease(true)}
      onPointerLeave={() => handleRelease(false)}
      onPointerCancel={() => handleRelease(false)}
      onClick={onClick}
      style={{ boxShadow: shadowStyle }}
      className={`relative overflow-hidden w-full h-[56px] min-h-[48px] rounded-full px-6 flex items-center justify-center font-semibold text-[17px] leading-none tracking-[-0.01em] transition-colors duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F1] ${surfaceClass} ${className}`}
      {...props}
    >
      {/* Release surface sheen sweep */}
      {sheenCount > 0 && !reduced && (
        <span
          key={sheenCount}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent anim-sheen-sweep"
        />
      )}

      {/* Label with snappy cross-fade + translateY 6px swap when labelKey is provided */}
      <span className="relative flex items-center justify-center gap-2 whitespace-nowrap">
        {isSuccess && <Icon name="check" size={20} color="#1F3A12" />}
        {labelKey ? (
          <motion.span
            key={labelKey}
            initial={reduced ? { opacity: 0.7 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduced ? REDUCED_CROSSFADE : { duration: 0.16, ease: 'easeOut' }}
            className="inline-block whitespace-nowrap"
          >
            {children}
          </motion.span>
        ) : (
          <span>{children}</span>
        )}
      </span>

      {/* Right arrow shifts +4px when pressed */}
      {showArrow && !isSuccess && (
        <motion.span
          aria-hidden="true"
          animate={{ x: pressed ? 4 : 0 }}
          transition={BUTTON_SPRING}
          className="absolute right-6 flex items-center justify-center"
        >
          <Icon name="arrow-right" size={19} />
        </motion.span>
      )}
    </motion.button>
  );
};
