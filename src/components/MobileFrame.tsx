import React from 'react';
import { SnowfallOverlay } from './SnowfallOverlay';
import { ChristmasLights } from './ChristmasLights';

interface MobileFrameProps {
  children: React.ReactNode;
  hideFestiveOverlay?: boolean;
}

/**
 * Bingkai responsif mobile-first:
 * - Di mobile (<768px): layar penuh 100dvh, latar #F7F6F1, tanpa scroll horizontal.
 * - Di desktop (>=768px): kolom tengah maks 430px bersudut membulat di atas kanvas #F1F1EF
 *   dengan glow peach #FDE7D6 di sudut (sesuai Gambar A).
 */
export const MobileFrame: React.FC<MobileFrameProps> = ({
  children,
  hideFestiveOverlay = false,
}) => {
  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#F7F6F1] sm:bg-[#F1F1EF] sm:flex sm:items-center sm:justify-center sm:py-3 sm:px-4">
      {/* Desktop/preview ambient peach corner glows matching Gambar A */}
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none fixed -top-24 -right-24 w-[420px] h-[420px] rounded-full opacity-85 blur-3xl"
        style={{ background: 'radial-gradient(circle, #FDE7D6 0%, rgba(253,231,214,0) 70%)' }}
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none fixed -bottom-28 -left-24 w-[440px] h-[440px] rounded-full opacity-90 blur-3xl"
        style={{ background: 'radial-gradient(circle, #FDE7D6 0%, rgba(253,231,214,0) 70%)' }}
      />

      {/* Mobile app viewport column (390px reference width, never taller than viewport) */}
      <div
        data-testid="mobile-viewport"
        className="relative w-full h-full sm:h-[min(844px,calc(100dvh-1.5rem))] sm:max-w-[390px] bg-[#F7F6F1] sm:rounded-[34px] sm:shadow-[0_24px_70px_-18px_rgba(28,35,51,0.16),0_2px_12px_rgba(28,35,51,0.06)] sm:border sm:border-white/80 overflow-hidden flex flex-col"
      >
        {children}
        {!hideFestiveOverlay && <ChristmasLights />}
        {!hideFestiveOverlay && <SnowfallOverlay />}
      </div>
    </div>
  );
};
