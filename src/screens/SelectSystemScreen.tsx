import React, { useState } from 'react';
import { motion } from 'motion/react';
import { COPY, SYSTEM_META, type SignSystem } from '../data/copy';
import {
  BUTTON_SPRING,
  ELASTIC_SPRING,
  REDUCED_CROSSFADE,
  isReducedMotionPreferred,
  triggerHaptic,
} from '../utils/motionTokens';
import { Mascot } from '../components/Mascot';
import { PrimaryButton } from '../components/PrimaryButton';
import { Icon } from '../components/Icon';

interface SelectSystemScreenProps {
  selectedSystem: SignSystem;
  onSelectSystem: (system: SignSystem) => void;
  onBack: () => void;
  onContinue: () => void;
}

/**
 * Langkah 2 dari 3: "Pilih Sistem Isyarat" (mengikuti Gambar D & E kiri):
 * - Dua kartu radio: BISINDO (oranye-peach, default) & SIBI (biru-lavender)
 * - Crossfade border/latar 250 ms, kartu terpilih naik 2px, maskot melompat kecil & berkedip
 */
export const SelectSystemScreen: React.FC<SelectSystemScreenProps> = ({
  selectedSystem,
  onSelectSystem,
  onBack,
  onContinue,
}) => {
  const [hopSystem, setHopSystem] = useState<SignSystem | null>(null);
  const reduced = isReducedMotionPreferred();

  const handleChoose = (system: SignSystem) => {
    triggerHaptic('tap');
    if (system !== selectedSystem) {
      onSelectSystem(system);
      setHopSystem(system);
      window.setTimeout(() => setHopSystem(null), 520);
    }
  };

  const options: Array<{
    id: SignSystem;
    mascotVariant: 'orange' | 'sibi-star';
    borderGradient: string;
    selectedBg: string;
    glowShadow: string;
    badgeBg: string;
    badgeText: string;
    showSparkle: boolean;
  }> = [
    {
      id: 'bisindo',
      mascotVariant: 'orange',
      borderGradient: 'linear-gradient(135deg, #FF7A45 0%, #FFB067 52%, #FF9B6A 100%)',
      selectedBg: 'linear-gradient(155deg, #FFFDF9 0%, #FFF3E5 100%)',
      glowShadow: '0 16px 34px -14px rgba(255, 138, 76, 0.36)',
      badgeBg: '#FFE7D3',
      badgeText: '#9C4212',
      showSparkle: true,
    },
    {
      id: 'sibi',
      mascotVariant: 'sibi-star',
      borderGradient: 'linear-gradient(135deg, #3B98FF 0%, #6FB9FF 52%, #9D8DF8 100%)',
      selectedBg: 'linear-gradient(155deg, #FAFDFE 0%, #EAF4FF 100%)',
      glowShadow: '0 16px 34px -14px rgba(47, 155, 255, 0.34)',
      badgeBg: '#E1F0FF',
      badgeText: '#1A5499',
      showSparkle: false,
    },
  ];

  return (
    <div className="relative w-full h-full flex flex-col bg-[#F7F6F1] overflow-hidden select-none">
      {/* Top Bar: Back arrow + "Langkah 2 dari 3" pill */}
      <header className="shrink-0 px-5 pt-3 pb-1 flex items-center justify-between relative">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={BUTTON_SPRING}
          onClick={() => {
            triggerHaptic('tap');
            onBack();
          }}
          aria-label={COPY.selectSystem.backAria}
          className="w-12 h-12 -ml-2.5 rounded-full flex items-center justify-center text-[#1C2333] hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
        >
          <Icon name="back" size={22} />
        </motion.button>

        <span className="absolute left-1/2 -translate-x-1/2 inline-flex items-center rounded-full bg-white border border-[#E7E5DE] px-3.5 py-1.5 text-[12px] font-bold text-[#4A4F5C] shadow-[0_2px_8px_rgba(28,35,51,0.04)] whitespace-nowrap">
          {COPY.selectSystem.stepPill}
        </span>

        <span className="w-12" aria-hidden="true" />
      </header>

      {/* Independent Scrollable Card Area (bottom padding clears sticky CTA + footnote + 16px) */}
      <main
        data-testid="select-system-scroll"
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-5 pt-2 pb-[calc(134px+env(safe-area-inset-bottom))] flex flex-col"
      >
        <div className="text-center select-system-heading">
          <h1 className="text-[26px] font-extrabold leading-[1.16] tracking-[-0.024em] text-[#1C2333]">
            {COPY.selectSystem.title}
          </h1>
          <p className="mt-1.5 text-[14px] text-[#4A4F5C] leading-[1.45] max-w-[312px] mx-auto">
            {COPY.selectSystem.subtitle}
          </p>
        </div>

        {/* Two Radio Cards */}
        <div
          role="radiogroup"
          aria-label={COPY.selectSystem.title}
          data-testid="select-system-cards"
          className="flex flex-col select-system-cards"
        >
          {options.map((opt, idx) => {
            const meta = SYSTEM_META[opt.id];
            const isSelected = selectedSystem === opt.id;
            const isHopping = hopSystem === opt.id;

            return (
              <motion.button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                data-testid={`system-card-${opt.id}`}
                animate={{
                  y: isSelected && !reduced ? -2 : 0,
                  opacity: isSelected ? 1 : 0.92,
                }}
                whileTap={{ scale: 0.97 }}
                transition={reduced ? REDUCED_CROSSFADE : { duration: 0.25, ease: 'easeOut' }}
                onClick={() => handleChoose(opt.id)}
                style={{
                  background: isSelected ? opt.borderGradient : '#E7E5DE',
                  boxShadow: isSelected ? opt.glowShadow : '0 4px 14px -8px rgba(28,35,51,0.06)',
                }}
                className="relative w-full text-left rounded-[24px] p-[2px] transition-shadow duration-250 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F1]"
              >
                <div
                  className="relative w-full rounded-[22px] select-system-card-inner transition-all duration-250 overflow-hidden"
                  style={{
                    background: isSelected ? opt.selectedBg : '#FFFFFF',
                  }}
                >
                  {/* Top-right green checkmark badge when selected */}
                  {isSelected && (
                    <motion.span
                      initial={reduced ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={BUTTON_SPRING}
                      aria-hidden="true"
                      className="absolute top-3.5 right-3.5 z-20"
                    >
                      <Icon name="success-badge" size={24} />
                    </motion.span>
                  )}

                  {/* Category pill label (>=11px bold) */}
                  <div className="pr-7">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 min-[390px]:px-2.5 py-1 text-[11px] font-bold tracking-normal leading-[1.2] max-w-full"
                      style={{ backgroundColor: opt.badgeBg, color: opt.badgeText }}
                    >
                      {opt.showSparkle && (
                        <Icon name="sparkle" size={12} color={opt.badgeText} className="shrink-0" />
                      )}
                      <span>{meta.badge}</span>
                    </span>
                  </div>

                  {/* Content + Right 100px Mascot */}
                  <div className="mt-2.5 flex items-center justify-between gap-2.5">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-[24px] font-extrabold tracking-[-0.02em] text-[#1C2333] leading-none">
                          {meta.name}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] font-semibold text-[#5A5E68] leading-snug">
                        {meta.fullName}
                      </p>
                      <p className="mt-2 text-[14px] text-[#4A4F5C] leading-[1.45]">
                        {meta.description}
                      </p>
                    </div>

                    <motion.div
                      animate={
                        isHopping && !reduced
                          ? { y: [0, -12, 0], scale: [1, 1.08, 1] }
                          : { y: 0, scale: 1 }
                      }
                      transition={
                        isHopping && !reduced
                          ? { type: 'tween', duration: 0.42, times: [0, 0.42, 1], ease: 'easeInOut' }
                          : ELASTIC_SPRING
                      }
                      className="shrink-0 flex items-center justify-center"
                    >
                      <Mascot
                        variant={opt.mascotVariant}
                        size={100}
                        mood={isHopping ? 'happy' : 'idle'}
                        interactive={false}
                        seed={idx === 0 ? 12 : 48}
                      />
                    </motion.div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </main>

      {/* Sticky Bottom CTA + Footnote with subtle cream fade above */}
      <footer
        data-testid="select-system-footer"
        className="pointer-events-none absolute bottom-0 inset-x-0 z-20 flex flex-col"
      >
        <div
          aria-hidden="true"
          data-testid="select-system-fade"
          className="h-8 w-full"
          style={{
            background:
              'linear-gradient(to top, #F7F6F1 0%, rgba(247,246,241,0.85) 55%, rgba(247,246,241,0) 100%)',
          }}
        />
        <div className="pointer-events-auto bg-[#F7F6F1] px-5 pt-1 pb-[calc(18px+env(safe-area-inset-bottom))] flex flex-col items-center">
          <PrimaryButton showArrow onClick={onContinue}>
            {COPY.selectSystem.cta}
          </PrimaryButton>
          <p className="mt-2.5 text-[13px] font-medium text-[#5A5E68] text-center">
            {COPY.selectSystem.footnote}
          </p>
        </div>
      </footer>
    </div>
  );
};
