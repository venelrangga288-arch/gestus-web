import React from 'react';

interface SpeechBubbleProps {
  children: React.ReactNode;
  tail?: 'bottom' | 'left';
  variant?: 'accent' | 'soft';
  showSparkles?: boolean;
  className?: string;
}

/**
 * Gelembung bicara lime (#B7F06A / #D4F6A8) dengan ekor segitiga:
 * - tail="bottom" untuk Beranda ("Lanjut!")
 * - tail="left" untuk Praktik AI ("Tepat! +25 XP" / petunjuk)
 */
export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
  children,
  tail = 'bottom',
  variant = 'accent',
  showSparkles = false,
  className = '',
}) => {
  const bg = variant === 'accent' ? '#B7F06A' : '#D4F6A8';

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-[16px] text-[#1F3A12] shadow-[0_8px_20px_-6px_rgba(143,218,62,0.55)] anim-bubble-pop ${className}`}
      style={{ backgroundColor: bg }}
    >
      {children}

      {/* Pointer triangle */}
      {tail === 'bottom' && (
        <span
          aria-hidden="true"
          className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 rounded-[2px]"
          style={{ backgroundColor: bg }}
        />
      )}
      {tail === 'left' && (
        <span
          aria-hidden="true"
          className="absolute -left-[6px] top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 rounded-[2px]"
          style={{ backgroundColor: bg }}
        />
      )}

      {/* Twin lime 4-point sparkles top-right matching Gambar B */}
      {showSparkles && (
        <svg
          viewBox="0 0 36 32"
          className="pointer-events-none absolute -top-3.5 -right-7 w-7 h-7 overflow-visible"
          aria-hidden="true"
        >
          <path
            d="M 14,2 L 16.5,9.5 L 24,12 L 16.5,14.5 L 14,22 L 11.5,14.5 L 4,12 L 11.5,9.5 Z"
            fill="#B7F06A"
            className="anim-twinkle"
          />
          <path
            d="M 27,18 L 28.4,21.6 L 32,23 L 28.4,24.4 L 27,28 L 25.6,24.4 L 22,23 L 25.6,21.6 Z"
            fill="#8BE05A"
            className="anim-twinkle"
            style={{ animationDelay: '0.6s' }}
          />
        </svg>
      )}
    </div>
  );
};
