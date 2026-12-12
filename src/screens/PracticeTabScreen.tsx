import React from 'react';
import { motion } from 'motion/react';
import { COPY, SYSTEM_META, type SignSystem } from '../data/copy';
import { BUTTON_SPRING, triggerHaptic } from '../utils/motionTokens';
import { Mascot } from '../components/Mascot';
import { PillChip } from '../components/PillChip';
import { Icon } from '../components/Icon';

interface PracticeTabScreenProps {
  system: SignSystem;
  onStartQuiz: () => void;
  onStartAIPractice: () => void;
  onOpenCompare: () => void;
}

/**
 * Tab "Latihan":
 * - Kuis Video (BISINDO / SIBI dinamis)
 * - Praktik AI (Kamera Hand Tracking)
 * - Mode Bandingkan BISINDO vs SIBI (poin 7.1)
 */
export const PracticeTabScreen: React.FC<PracticeTabScreenProps> = ({
  system,
  onStartQuiz,
  onStartAIPractice,
  onOpenCompare,
}) => {
  const meta = SYSTEM_META[system];

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F7F6F1] overflow-hidden">
      <header className="shrink-0 px-6 pt-5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#1C2333]">
            {COPY.practiceTab.title}
          </h1>
          <span
            className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold"
            style={{
              backgroundColor: system === 'sibi' ? '#E8F3FF' : '#FFF0E4',
              color: system === 'sibi' ? '#17549C' : '#9E4212',
            }}
          >
            {meta.name}
          </span>
        </div>
        <p className="mt-1 text-[14.5px] text-[#666A73] leading-snug">
          {meta.practiceSubtitle}
        </p>
      </header>

      <main
        data-testid="practice-scroll-area"
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-6 pb-[calc(112px+env(safe-area-inset-bottom))] flex flex-col gap-3.5"
      >
        {/* Card 1: Kuis Video */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={BUTTON_SPRING}
          onClick={() => {
            triggerHaptic('tap');
            onStartQuiz();
          }}
          className="w-full text-left rounded-[26px] bg-white border border-[#E7E5DE] p-5 shadow-[0_14px_30px_-18px_rgba(28,35,51,0.12)] hover:border-[#D6D3C9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#D95B38] bg-[#FFF0E8] px-2.5 py-1 rounded-full">
                <Icon name="play" size={13} color="#D95B38" active />
                <span>{COPY.practiceTab.quizTag}</span>
              </span>
              <h2 className="mt-2.5 text-[19px] font-bold text-[#1C2333] tracking-[-0.015em]">
                {meta.practiceCardTitle}
              </h2>
              <p className="mt-1 text-[14px] text-[#5A5E68] leading-[1.45]">
                {COPY.practiceTab.quizDesc}
              </p>
            </div>

            <div className="shrink-0">
              <Mascot
                variant={system === 'sibi' ? 'sibi-star' : 'orange'}
                size={76}
                mood="idle"
                interactive={false}
                seed={14}
              />
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between pt-3 border-t border-[#EFECE4]">
            <span className="text-[14px] font-semibold text-[#1C2333]">
              {COPY.practiceTab.quizAction}
            </span>
            <span className="w-8 h-8 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center">
              <Icon name="arrow-right" size={15} color="#FFFFFF" />
            </span>
          </div>
        </motion.button>

        {/* Card 2: Praktik AI Kamera */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={BUTTON_SPRING}
          onClick={() => {
            triggerHaptic('tap');
            onStartAIPractice();
          }}
          className="w-full text-left rounded-[26px] bg-white border border-[#E7E5DE] p-5 shadow-[0_14px_30px_-18px_rgba(28,35,51,0.12)] hover:border-[#D6D3C9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <PillChip variant="lime" className="px-2.5 py-1 text-[12px]">
                <Icon name="sparkle" size={13} color="#1F3A12" />
                <span>{COPY.practiceTab.aiBadge}</span>
              </PillChip>
              <h2 className="mt-2.5 text-[19px] font-bold text-[#1C2333] tracking-[-0.015em]">
                {COPY.practiceTab.aiTitle}
              </h2>
              <p className="mt-1 text-[14px] text-[#5A5E68] leading-[1.45]">
                {COPY.practiceTab.aiDesc}
              </p>
            </div>

            <div className="shrink-0">
              <Mascot variant="green" shape="orb" size={76} mood="cheer" interactive={false} seed={46} />
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between pt-3 border-t border-[#EFECE4]">
            <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1C2333]">
              <Icon name="camera" size={16} color="#1C2333" />
              <span>{COPY.practiceTab.aiAction}</span>
            </span>
            <span className="w-8 h-8 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center">
              <Icon name="arrow-right" size={15} color="#FFFFFF" />
            </span>
          </div>
        </motion.button>

        {/* Card 3: Mode Bandingkan BISINDO vs SIBI (poin 7.1) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={BUTTON_SPRING}
          onClick={() => {
            triggerHaptic('tap');
            onOpenCompare();
          }}
          data-testid="open-compare-card"
          className="w-full text-left rounded-[26px] bg-white border border-[#E7E5DE] p-5 shadow-[0_14px_30px_-18px_rgba(28,35,51,0.12)] hover:border-[#D6D3C9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#17549C] bg-[#E8F3FF] px-2.5 py-1 rounded-full">
                <Icon name="compare" size={13} color="#17549C" />
                <span>{COPY.practiceTab.compareTag}</span>
              </span>
              <h2 className="mt-2.5 text-[19px] font-bold text-[#1C2333] tracking-[-0.015em]">
                {COPY.practiceTab.compareTitle}
              </h2>
              <p className="mt-1 text-[14px] text-[#5A5E68] leading-[1.45]">
                {COPY.practiceTab.compareDesc}
              </p>
            </div>

            <div className="shrink-0 flex items-end -space-x-4">
              <Mascot variant="orange" size={54} mood="idle" interactive={false} seed={22} />
              <Mascot variant="sibi-star" size={52} mood="idle" interactive={false} seed={63} />
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between pt-3 border-t border-[#EFECE4]">
            <span className="text-[14px] font-semibold text-[#1C2333]">
              {COPY.practiceTab.compareAction}
            </span>
            <span className="w-8 h-8 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center">
              <Icon name="arrow-right" size={15} color="#FFFFFF" />
            </span>
          </div>
        </motion.button>
      </main>
    </div>
  );
};
