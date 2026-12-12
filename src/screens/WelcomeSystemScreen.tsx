import React from 'react';
import { motion } from 'motion/react';
import { COPY, SYSTEM_META, type SignSystem } from '../data/copy';
import {
  BUTTON_SPRING,
  REDUCED_CROSSFADE,
  STAGGER_S,
  isReducedMotionPreferred,
  triggerHaptic,
} from '../utils/motionTokens';
import { useCountUp } from '../hooks/useCountUp';
import { Mascot } from '../components/Mascot';
import { PrimaryButton } from '../components/PrimaryButton';
import { Confetti } from '../components/Confetti';
import { Icon } from '../components/Icon';

interface WelcomeSystemScreenProps {
  system: SignSystem;
  onBack: () => void;
  onStartLearning: () => void;
}

/**
 * Langkah 3 dari 3: "Selamat Datang di BISINDO!" / "Selamat Datang di SIBI!" (Gambar D & E kanan):
 * - Confetti + duo maskot (Gesta ^ ^ dan bintang-blob biru) saling bersentuhan & bisa di-drag elastis
 * - Kartu "Materi Pertama Kamu:" dengan 3 baris centang hijau staggered + count-up "+50 XP Pertama"
 */
export const WelcomeSystemScreen: React.FC<WelcomeSystemScreenProps> = ({
  system,
  onBack,
  onStartLearning,
}) => {
  const meta = SYSTEM_META[system];
  const reduced = isReducedMotionPreferred();
  const displayXp = useCountUp(50, 750);
  const accentColor = system === 'sibi' ? '#2F9BFF' : '#FF7A2F';

  return (
    <div className="w-full h-full flex flex-col justify-between bg-[#F7F6F1] overflow-hidden select-none">
      {/* Subtle Top Back Bar */}
      <header className="shrink-0 px-5 pt-3 flex items-center justify-between">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={BUTTON_SPRING}
          onClick={() => {
            triggerHaptic('tap');
            onBack();
          }}
          aria-label={COPY.welcomeSystem.backAria}
          className="w-12 h-12 -ml-2.5 rounded-full flex items-center justify-center text-[#1C2333] hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
        >
          <Icon name="back" size={22} />
        </motion.button>
      </header>

      {/* Scrollable Middle Stage */}
      <main className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-5 pb-3 flex flex-col items-center justify-between">
        {/* Confetti + Touching Hero Mascot Duo (+25% larger: 120px & 105px) */}
        <div className="relative w-full max-w-[320px] h-[clamp(144px,21dvh,178px)] mb-2 flex items-center justify-center shrink-0">
          <div className="absolute inset-0 overflow-hidden">
            <Confetti mode="ambient" />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[240px] h-[148px] rounded-full anim-glow-opacity"
            style={{
              background:
                system === 'sibi'
                  ? 'radial-gradient(circle, rgba(70,168,255,0.28) 0%, rgba(247,246,241,0) 74%)'
                  : 'radial-gradient(circle, rgba(255,154,77,0.3) 0%, rgba(247,246,241,0) 74%)',
            }}
          />

          <div className="relative z-10 flex items-end justify-center">
            <div className="-mr-5 translate-y-1 z-20">
              <Mascot
                variant="orange"
                size={120}
                mood="happy"
                draggable
                seed={15}
                ariaLabel="Gesta menyambut dengan gembira"
              />
            </div>
            <div className="-ml-4 -translate-y-1 z-10">
              <Mascot
                variant="sibi-star"
                size={105}
                mood={system === 'sibi' ? 'happy' : 'idle'}
                draggable
                seed={67}
                ariaLabel="Maskot bintang biru menyambut"
              />
            </div>
          </div>
        </div>

        {/* Two-line Title + Subtitle */}
        <div className="text-center shrink-0">
          <h1 className="text-[28px] sm:text-[30px] font-extrabold leading-[1.14] tracking-[-0.025em] text-[#1C2333]">
            <span className="block">{COPY.welcomeSystem.titlePrefix}</span>
            <span style={{ color: accentColor }}>{meta.name}!</span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#4A4F5C] leading-[1.45] max-w-[300px] mx-auto">
            {COPY.welcomeSystem.subtitle}
          </p>
        </div>

        {/* "Materi Pertama Kamu:" Card with Staggered Rows & XP Count-Up */}
        <section className="mt-3.5 my-auto w-full rounded-[24px] bg-white border border-[#E7E5DE] p-[18px] shadow-[0_14px_30px_-18px_rgba(28,35,51,0.12)] shrink-0">
          <h2 className="text-[15.5px] font-bold text-[#1C2333] mb-3">
            {COPY.welcomeSystem.cardTitle}
          </h2>

          <ul className="flex flex-col gap-3">
            {meta.welcomeItems.map((itemText, idx) => (
              <motion.li
                key={`${system}-${idx}`}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={
                  reduced
                    ? REDUCED_CROSSFADE
                    : { ...BUTTON_SPRING, delay: 0.1 + idx * STAGGER_S }
                }
                className="flex items-start gap-2.5 text-[15px] font-medium text-[#1C2333] leading-[1.42]"
              >
                <span className="mt-0.5 shrink-0">
                  <Icon name="success-badge" size={22} />
                </span>
                <span>{itemText}</span>
              </motion.li>
            ))}
          </ul>

          <div className="my-3.5 h-px bg-[#ECEBE6]" aria-hidden="true" />

          <div className="flex items-center justify-between gap-3 text-[14px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-[#4A4F5C] whitespace-nowrap">
              <Icon name="timer" size={18} color="#5A5E68" />
              <span>{COPY.welcomeSystem.durationLabel}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 text-[#1C2333] tabular-nums whitespace-nowrap">
              <Icon name="xp" size={18} />
              <span data-testid="welcome-xp-count">+{displayXp} XP Pertama</span>
            </span>
          </div>
        </section>
      </main>

      {/* Pinned Bottom CTA + Footnote */}
      <footer className="shrink-0 px-5 pt-3 pb-[calc(18px+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#F7F6F1] via-[#F7F6F1]/95 to-transparent flex flex-col items-center">
        <PrimaryButton showArrow onClick={onStartLearning}>
          {COPY.welcomeSystem.cta}
        </PrimaryButton>
        <p className="mt-2.5 text-[12.5px] font-medium text-[#5A5E68] text-center">
          {COPY.welcomeSystem.footnote}
        </p>
      </footer>
    </div>
  );
};
