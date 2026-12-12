import React from 'react';
import { motion } from 'motion/react';
import { BUTTON_SPRING, triggerHaptic } from '../utils/motionTokens';
import { COPY } from '../data/copy';

interface DotsIndicatorProps {
  total: number;
  activeIndex: number;
  onSelect?: (index: number) => void;
}

/**
 * Titik indikator onboarding (poin 3.5):
 * Titik aktif memanjang mulus menjadi pil lewat layout animation.
 */
export const DotsIndicator: React.FC<DotsIndicatorProps> = ({
  total,
  activeIndex,
  onSelect,
}) => {
  return (
    <div
      className="flex items-center justify-center gap-2"
      role="tablist"
      aria-label={COPY.onboarding.dotsLabel}
    >
      {Array.from({ length: total }).map((_, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`Layar ${idx + 1} dari ${total}`}
            onClick={() => {
              triggerHaptic('tap');
              onSelect?.(idx);
            }}
            className="min-w-[32px] min-h-[32px] -mx-1.5 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] rounded-full cursor-pointer"
          >
            <motion.span
              animate={{ scale: isActive ? 1.08 : 1 }}
              transition={BUTTON_SPRING}
              className={`block w-[7.5px] h-[7.5px] rounded-full transition-colors duration-200 ${
                isActive
                  ? 'bg-[#1C2333]'
                  : 'bg-transparent border-[1.4px] border-[#8E939E]'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
