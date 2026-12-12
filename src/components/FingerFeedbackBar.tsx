import React from 'react';
import { COPY } from '../data/copy';
import { FINGER_ORDER, type FingerName } from '../data/gestures';
import { Icon } from './Icon';

interface FingerFeedbackBarProps {
  fingerMatch: Record<FingerName, boolean> | null;
  active: boolean;
}

/**
 * Umpan balik per jari di bawah kartu kamera Praktik AI (poin 7.2):
 * Lima indikator jari (Jempol, Telunjuk, Tengah, Manis, Kelingking) menyala hijau
 * bila posisinya sesuai target dan oranye bila perlu disesuaikan.
 */
export const FingerFeedbackBar: React.FC<FingerFeedbackBarProps> = ({
  fingerMatch,
  active,
}) => {
  return (
    <div
      data-testid="finger-feedback-bar"
      aria-label="Status posisi lima jari"
      className="mt-2 w-full grid grid-cols-5 gap-1.5 shrink-0"
    >
      {FINGER_ORDER.map((finger) => {
        const matched = Boolean(fingerMatch?.[finger]);
        const stateClasses = !active || !fingerMatch
          ? 'bg-white border-[#E7E5DE] text-[#666A73]'
          : matched
          ? 'bg-[#E3F6E9] border-[#8EDBA8] text-[#153B24]'
          : 'bg-[#FFF3E5] border-[#FFBD80] text-[#7A350C]';

        return (
          <div
            key={finger}
            className={`rounded-[12px] border px-1 py-1.5 flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 ${stateClasses}`}
          >
            <span
              aria-hidden="true"
              className={`w-4 h-4 rounded-full flex items-center justify-center ${
                !active || !fingerMatch
                  ? 'bg-[#ECEBE6]'
                  : matched
                  ? 'bg-[#34C26B]'
                  : 'bg-[#FF8A4C]'
              }`}
            >
              {active && fingerMatch ? (
                matched ? (
                  <Icon name="check" size={10} color="#FFFFFF" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                )
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-[#9A9CA3]" />
              )}
            </span>
            <span className="text-[11px] font-bold leading-none tracking-[-0.01em] truncate max-w-full">
              {COPY.aiPractice.fingerLabels[finger]}
            </span>
          </div>
        );
      })}
    </div>
  );
};
