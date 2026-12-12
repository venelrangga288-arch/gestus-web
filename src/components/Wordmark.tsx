import React from 'react';
import type { SignSystem } from '../data/copy';

interface WordmarkProps {
  size?: 'hero' | 'header';
  systemAccent?: SignSystem | null;
  showSparkle?: boolean;
  className?: string;
}

/**
 * Wordmark GESTUS berkarakter ramah (poin 6.7):
 * - Menggunakan tipografi Inter ExtraBold tajam dengan lengkung senyum halus di bawah huruf U
 * - Aksen sparkle 4 sudut mengikuti sistem isyarat aktif (oranye BISINDO, biru SIBI)
 */
export const Wordmark: React.FC<WordmarkProps> = ({
  size = 'header',
  systemAccent = null,
  showSparkle = false,
  className = '',
}) => {
  const sparkleFill =
    systemAccent === 'bisindo'
      ? '#FF7A2F'
      : systemAccent === 'sibi'
      ? '#2F9BFF'
      : '#1C2333';

  const isHero = size === 'hero';

  return (
    <span
      className={`inline-flex items-start gap-1 select-none ${className}`}
      aria-label="GESTUS"
    >
      <span
        className={`relative inline-flex items-baseline font-extrabold leading-none tracking-[-0.02em] text-[#1C2333] uppercase ${
          isHero ? 'text-[clamp(36px,5.2dvh,44px)]' : 'text-[20px] min-[390px]:text-[25px]'
        }`}
      >
        <span>GEST</span>
        <span className="relative inline-block">
          <span>U</span>
          {/* Subtle mascot smile arc hugging the bottom of U on header wordmark */}
          {!isHero && (
            <svg
              viewBox="0 0 24 8"
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-[3px] w-[72%] h-[6px]"
              aria-hidden="true"
            >
              <path
                d="M 3,2 Q 12,8 21,2"
                stroke={sparkleFill}
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
                opacity={systemAccent ? 0.95 : 0.72}
              />
            </svg>
          )}
        </span>
        <span>S</span>
      </span>

      {showSparkle && (
        <svg
          viewBox="0 0 20 20"
          className={`${isHero ? 'w-5 h-5' : 'w-[13px] h-[13px] min-[390px]:w-[15px] min-[390px]:h-[15px]'} -mt-1 shrink-0`}
          aria-hidden="true"
        >
          <path
            d="M 10,1 L 12.2,7.8 L 19,10 L 12.2,12.2 L 10,19 L 7.8,12.2 L 1,10 L 7.8,7.8 Z"
            fill={sparkleFill}
          />
        </svg>
      )}
    </span>
  );
};
