import React from 'react';
import { motion } from 'motion/react';
import {
  BUTTON_SPRING,
  REDUCED_CROSSFADE,
  STAGGER_S,
  isReducedMotionPreferred,
  triggerHaptic,
} from '../utils/motionTokens';
import { Icon } from './Icon';

export type AnswerOptionState = 'default' | 'selected' | 'correct' | 'wrong';

interface AnswerOptionProps {
  label: string;
  state: AnswerOptionState;
  disabled?: boolean;
  index: number;
  onSelect: () => void;
}

/**
 * Pilihan jawaban Latihan (tinggi 52px, radius 14px):
 * - Efek tekan spring scale 0.94 + haptic tap
 * - Hasil jawaban tidak hanya dibedakan warna: ada ikon centang / silang & label status (poin 8.5)
 */
export const AnswerOption: React.FC<AnswerOptionProps> = ({
  label,
  state,
  disabled = false,
  index,
  onSelect,
}) => {
  const reduced = isReducedMotionPreferred();

  const styles = {
    default: 'bg-[#FBFBF8] border-[#E7E5DE] text-[#1C2333] hover:border-[#CFCBC1]',
    selected:
      'bg-[#E3F6E9] border-[#8EDBA8] text-[#1C2333] shadow-[0_6px_16px_-8px_rgba(52,194,107,0.45)]',
    correct:
      'bg-[#E3F6E9] border-[#8EDBA8] text-[#153B24] shadow-[0_6px_16px_-8px_rgba(52,194,107,0.45)]',
    wrong: 'bg-[#FDE9E7] border-[#F2A59D] text-[#5C1A15]',
  }[state];

  return (
    <motion.button
      type="button"
      disabled={disabled}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      whileTap={disabled ? undefined : { scale: 0.94 }}
      transition={
        reduced
          ? REDUCED_CROSSFADE
          : { ...BUTTON_SPRING, delay: index * STAGGER_S }
      }
      onClick={() => {
        if (!disabled) {
          triggerHaptic('tap');
          onSelect();
        }
      }}
      aria-pressed={state === 'selected'}
      className={`w-full h-[52px] min-h-[48px] rounded-[14px] border-[1.5px] px-4 flex items-center justify-between text-left text-[15.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] ${
        disabled ? 'cursor-default' : 'cursor-pointer'
      } ${styles}`}
    >
      <span className="truncate pr-3">{label}</span>

      {(state === 'selected' || state === 'correct') && (
        <motion.span
          initial={reduced ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={BUTTON_SPRING}
          aria-label={state === 'correct' ? 'Benar' : 'Dipilih'}
          className="w-6 h-6 rounded-full bg-[#34C26B] flex items-center justify-center shrink-0"
        >
          <Icon name="check" size={14} color="#FFFFFF" />
        </motion.span>
      )}

      {state === 'wrong' && (
        <motion.span
          initial={reduced ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={BUTTON_SPRING}
          aria-label="Salah"
          className="w-6 h-6 rounded-full bg-[#E5584B] flex items-center justify-center shrink-0"
        >
          <Icon name="close" size={14} color="#FFFFFF" />
        </motion.span>
      )}
    </motion.button>
  );
};
