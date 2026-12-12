import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { COPY } from '../data/copy';
import { getComparePairs } from '../data/lessons';
import { BUTTON_SPRING, triggerHaptic } from '../utils/motionTokens';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';

interface CompareScreenProps {
  onBack: () => void;
}

/**
 * Mode Bandingkan BISINDO vs SIBI (poin 7.1):
 * - Membandingkan gerakan kata/huruf yang sama berdampingan dengan slider geser pembanding
 * - Menampilkan status "Segera hadir" secara rapi bila salah satu sistem belum punya data
 */
export const CompareScreen: React.FC<CompareScreenProps> = ({ onBack }) => {
  const pairs = useMemo(() => getComparePairs(), []);
  const [selectedKey, setSelectedKey] = useState(pairs[0]?.key ?? 'halo');
  const [splitPercent, setSplitPercent] = useState(50);

  const activePair = pairs.find((p) => p.key === selectedKey) ?? pairs[0];

  const bisindoEmphasis = splitPercent >= 45;
  const sibiEmphasis = splitPercent <= 55;

  return (
    <div className="w-full h-full flex flex-col bg-[#F7F6F1] overflow-hidden select-none">
      {/* Header */}
      <header className="shrink-0 px-6 pt-3 pb-2 flex items-center justify-between relative">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={BUTTON_SPRING}
          onClick={() => {
            triggerHaptic('tap');
            onBack();
          }}
          aria-label={COPY.compare.backAria}
          className="w-11 h-11 -ml-3 rounded-full flex items-center justify-center text-[#1C2333] hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
        >
          <Icon name="back" size={22} />
        </motion.button>

        <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold tracking-[-0.015em] text-[#1C2333] whitespace-nowrap">
          {COPY.compare.title}
        </h1>

        <span className="w-11" aria-hidden="true" />
      </header>

      <main className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-6 pb-8 flex flex-col">
        <p className="text-[14px] text-[#5A5E68] text-center leading-snug">
          {COPY.compare.subtitle}
        </p>

        {/* Horizontal Word Selector Pills */}
        <div
          role="tablist"
          aria-label="Pilih kata untuk dibandingkan"
          className="mt-3.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {pairs.map((pair) => {
            const active = pair.key === activePair?.key;
            return (
              <motion.button
                key={pair.key}
                type="button"
                role="tab"
                aria-selected={active}
                whileTap={{ scale: 0.94 }}
                transition={BUTTON_SPRING}
                onClick={() => {
                  triggerHaptic('tap');
                  setSelectedKey(pair.key);
                }}
                className={`shrink-0 h-9 px-3.5 rounded-full text-[13px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] ${
                  active
                    ? 'bg-[#0A0A0A] text-white shadow-sm'
                    : 'bg-white border border-[#E7E5DE] text-[#4A4F5C] hover:text-[#1C2333]'
                }`}
              >
                {pair.label}
              </motion.button>
            );
          })}
        </div>

        {/* Interactive Resizable Side-by-Side Comparison Viewer */}
        {activePair && (
          <div className="mt-3.5 flex flex-col gap-3">
            <div
              data-testid="compare-stage"
              className="relative w-full min-h-[196px] rounded-[24px] overflow-hidden border border-[#E7E5DE] shadow-[0_14px_30px_-16px_rgba(28,35,51,0.16)] bg-white flex"
            >
              {/* LEFT PANE: BISINDO (Orange) */}
              <div
                className="relative flex flex-col items-center justify-center px-3 pt-10 pb-4 text-center overflow-hidden transition-[width] duration-75"
                style={{
                  width: `${splitPercent}%`,
                  background: 'linear-gradient(155deg, #FFFBF6 0%, #FFEBD8 100%)',
                }}
              >
                <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-[#C75314] text-white px-2.5 py-0.5 text-[11px] font-bold">
                  BISINDO
                </span>
                <Mascot
                  variant="orange"
                  size={splitPercent >= 44 ? 62 : 48}
                  mood={activePair.bisindo ? 'idle' : 'think'}
                  interactive={false}
                  seed={11}
                />
                {activePair.bisindo ? (
                  <p className="mt-2 text-[13.5px] font-bold text-[#1C2333] leading-tight px-1">
                    {activePair.bisindo.label}
                  </p>
                ) : (
                  <p className="mt-2 inline-flex items-center rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#4A4F5C]">
                    {COPY.compare.comingSoon}
                  </p>
                )}
              </div>

              {/* RIGHT PANE: SIBI (Blue) */}
              <div
                className="relative flex-1 flex flex-col items-center justify-center px-3 pt-10 pb-4 text-center overflow-hidden"
                style={{
                  background: 'linear-gradient(155deg, #F4F9FF 0%, #E1F0FF 100%)',
                }}
              >
                <span className="absolute top-3 right-3 inline-flex items-center rounded-full bg-[#17549C] text-white px-2.5 py-0.5 text-[11px] font-bold">
                  SIBI
                </span>
                <Mascot
                  variant="sibi-star"
                  size={100 - splitPercent >= 44 ? 62 : 48}
                  mood={activePair.sibi ? 'idle' : 'think'}
                  interactive={false}
                  seed={44}
                />
                {activePair.sibi ? (
                  <p className="mt-2 text-[13.5px] font-bold text-[#1C2333] leading-tight px-1">
                    {activePair.sibi.label}
                  </p>
                ) : (
                  <p
                    data-testid="sibi-coming-soon"
                    className="mt-2 inline-flex items-center rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#4A4F5C]"
                  >
                    {COPY.compare.comingSoon}
                  </p>
                )}
              </div>

              {/* Vertical Split Divider Handle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 z-20 flex items-center"
                style={{ left: `${splitPercent}%`, transform: 'translateX(-50%)' }}
              >
                <div className="w-[2.5px] h-full bg-white shadow-[0_0_8px_rgba(28,35,51,0.28)]" />
                <div className="absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border border-[#E7E5DE] shadow-[0_4px_12px_rgba(28,35,51,0.18)] flex items-center justify-center">
                  <Icon name="compare" size={14} color="#1C2333" />
                </div>
              </div>
            </div>

            {/* Accessible Range Slider */}
            <div className="rounded-[18px] bg-white border border-[#E7E5DE] px-4 py-3">
              <div className="flex items-center justify-between text-[11.5px] font-bold mb-1.5">
                <span className="text-[#C75314]">BISINDO</span>
                <span className="text-[#666A73] font-medium">Geser pembanding</span>
                <span className="text-[#17549C]">SIBI</span>
              </div>
              <input
                type="range"
                min={28}
                max={72}
                value={splitPercent}
                onChange={(e) => setSplitPercent(Number(e.target.value))}
                aria-label={COPY.compare.sliderLabel}
                className="w-full accent-[#1C2333] cursor-pointer"
              />
            </div>

            {/* Side-by-Side Clear Detail Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              <div
                className={`rounded-[20px] border p-3.5 transition-all ${
                  bisindoEmphasis
                    ? 'bg-[#FFF9F2] border-[#FFB885] shadow-sm'
                    : 'bg-white border-[#E7E5DE]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 flex-wrap">
                  <span className="text-[12px] font-extrabold text-[#C75314]">BISINDO</span>
                  {activePair.bisindo && !activePair.bisindo.verified && (
                    <span className="text-[11px] font-bold text-[#5A5E68] bg-white px-2 py-0.5 rounded-full border border-[#ECEBE6]">
                      {COPY.compare.sampleBadge}
                    </span>
                  )}
                </div>
                {activePair.bisindo ? (
                  <p className="mt-2 text-[14px] text-[#4A4F5C] leading-[1.45]">
                    {activePair.bisindo.gestureHint}
                  </p>
                ) : (
                  <p className="mt-2 text-[14px] font-semibold text-[#5A5E68]">
                    {COPY.compare.comingSoon}
                  </p>
                )}
              </div>

              <div
                className={`rounded-[20px] border p-3.5 transition-all ${
                  sibiEmphasis
                    ? 'bg-[#F2F8FF] border-[#9ACAFF] shadow-sm'
                    : 'bg-white border-[#E7E5DE]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 flex-wrap">
                  <span className="text-[12px] font-extrabold text-[#17549C]">SIBI</span>
                  {activePair.sibi && !activePair.sibi.verified && (
                    <span className="text-[11px] font-bold text-[#5A5E68] bg-white px-2 py-0.5 rounded-full border border-[#ECEBE6]">
                      {COPY.compare.sampleBadge}
                    </span>
                  )}
                </div>
                {activePair.sibi ? (
                  <p className="mt-2 text-[14px] text-[#4A4F5C] leading-[1.45]">
                    {activePair.sibi.gestureHint}
                  </p>
                ) : (
                  <p className="mt-2 text-[14px] font-semibold text-[#5A5E68]">
                    {COPY.compare.comingSoon}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
