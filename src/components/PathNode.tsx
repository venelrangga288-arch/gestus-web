import React, { useState } from 'react';
import { motion } from 'motion/react';
import { COPY, type SignSystem } from '../data/copy';
import type { LearningNode } from '../data/lessons';
import { BUTTON_SPRING, triggerHaptic } from '../utils/motionTokens';
import { Mascot } from './Mascot';
import { Confetti } from './Confetti';
import { Icon } from './Icon';

export type NodeStatus = 'completed' | 'active' | 'unlocked' | 'locked';

interface PathNodeProps {
  node: LearningNode;
  status: NodeStatus;
  system: SignSystem;
  seedIndex: number;
  unitProgressRatio?: number;
  justUnlocked?: boolean;
  cameraInactiveBadge?: boolean;
  onSelect: (node: LearningNode, status: NodeStatus) => void;
}

/**
 * Node jalur belajar zig-zag di Beranda:
 * - Cincin node aktif mengikuti aksen sistem (BISINDO oranye, SIBI biru) — poin 4.6
 * - Gelembung "Lanjut!" bernapas & berdenyut halus — poin 6.5
 * - Lencana "Kamera belum aktif" pada node Praktik AI jika kamera belum diaktifkan — poin 2.7
 */
const PathNodeBase: React.FC<PathNodeProps> = ({
  node,
  status,
  system,
  seedIndex,
  unitProgressRatio = 0.4,
  justUnlocked = false,
  cameraInactiveBadge = false,
  onSelect,
}) => {
  const [wiggling, setWiggling] = useState(false);
  const [peeking, setPeeking] = useState(false);

  const isLocked = status === 'locked';
  const isActive = status === 'active';
  const isCompleted = status === 'completed';

  const circleSize = isActive ? 132 : 104;
  const mascotSize = isActive ? 98 : 80;
  const isSibi = system === 'sibi';

  // SVG circular progress ring geometry for active node (synced with active unit progress)
  const ringViewSize = 148;
  const ringRadius = 68;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const clampedRingRatio = Math.max(0.28, Math.min(0.95, unitProgressRatio));
  const ringDashOffset = ringCircumference * (1 - clampedRingRatio);

  const haloBackground = (() => {
    if (isLocked) return 'radial-gradient(circle, #EEEDE8 0%, #E7E6E0 100%)';
    if (isActive) {
      return isSibi
        ? 'radial-gradient(circle, #F5FAFF 0%, #E4F2FF 75%, #D0E8FF 100%)'
        : 'radial-gradient(circle, #FFFBF6 0%, #FFF4E6 75%, #FFE7CE 100%)';
    }
    if (node.mascotVariant === 'green') return 'radial-gradient(circle, #E2F8EA 0%, #CBEFD9 100%)';
    if (node.mascotVariant === 'blue' || node.mascotVariant === 'sibi-star')
      return 'radial-gradient(circle, #E2F3FF 0%, #C6E8FF 100%)';
    if (node.mascotVariant === 'pink') return 'radial-gradient(circle, #FFEBF7 0%, #FFD5EE 100%)';
    return 'radial-gradient(circle, #FFF1E3 0%, #FFE1C6 100%)';
  })();

  const handleClick = () => {
    triggerHaptic('tap');
    if (isLocked) {
      setWiggling(true);
      setPeeking(true);
      window.setTimeout(() => setWiggling(false), 500);
      window.setTimeout(() => setPeeking(false), 1100);
    }
    onSelect(node, status);
  };

  const subtitleText = isCompleted
    ? node.completedSubtitle
    : isLocked
    ? ''
    : node.subtitle;

  return (
    <div
      className={`relative flex flex-col items-center ${
        justUnlocked ? 'anim-unlock-pop' : ''
      }`}
    >
      {/* Dark "Lanjut ->" pill cleanly positioned slightly above coral ring without colliding with dashed path */}
      {isActive && (
        <div className="mb-3 z-20 anim-bubble-breathe flex flex-col items-center">
          <div className="relative bg-[#18181B] text-white rounded-full px-3.5 py-1 text-xs font-semibold shadow-md inline-flex items-center gap-1 whitespace-nowrap">
            <span>Lanjut</span>
            <span aria-hidden="true">→</span>
            <span
              aria-hidden="true"
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[#18181B]"
            />
          </div>
        </div>
      )}

      {justUnlocked && <Confetti mode="burst" />}

      {/* Interactive circle node button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        transition={BUTTON_SPRING}
        onClick={handleClick}
        aria-label={`${node.title}${
          isCompleted ? ', selesai' : isLocked ? ', terkunci' : isActive ? ', pelajaran aktif' : ''
        }`}
        className={`relative rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F7F6F1] ${
          wiggling ? 'anim-wiggle' : ''
        }`}
        style={{
          width: circleSize,
          height: circleSize,
          background: haloBackground,
          boxShadow: isActive
            ? '0 14px 32px -6px rgba(249, 115, 22, 0.28)'
            : isLocked
            ? '0 8px 20px -8px rgba(28, 35, 51, 0.08)'
            : '0 10px 26px -10px rgba(28, 35, 51, 0.14)',
        }}
      >
        {/* Outer SVG Circular Progress Ring for Active Node (#F97316 over #FDE4D4 track) */}
        {isActive && (
          <svg
            viewBox={`0 0 ${ringViewSize} ${ringViewSize}`}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[8px] w-[calc(100%+16px)] h-[calc(100%+16px)] -rotate-90"
          >
            <circle
              cx={ringViewSize / 2}
              cy={ringViewSize / 2}
              r={ringRadius}
              fill="none"
              stroke="#FDE4D4"
              strokeWidth="4.5"
            />
            <circle
              cx={ringViewSize / 2}
              cy={ringViewSize / 2}
              r={ringRadius}
              fill="none"
              stroke="#F97316"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringDashOffset}
              className="transition-[stroke-dashoffset] duration-500 ease-out"
            />
          </svg>
        )}

        <Mascot
          variant={isLocked ? 'locked' : node.mascotVariant}
          size={mascotSize}
          mood={isLocked ? 'sleep' : 'idle'}
          peek={peeking}
          active={isActive}
          glanceY={isActive ? -2.2 : 0}
          interactive={false}
          seed={seedIndex + 1}
        />

        {/* Corner Status Badges using unified Icon */}
        {isCompleted && (
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-[0_4px_10px_rgba(52,194,107,0.34)]"
          >
            <Icon name="success-badge" size={27} />
          </span>
        )}

        {!isCompleted && !isLocked && node.type === 'ai-practice' && (
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-[#D9EEFF] border-[2.5px] border-white flex items-center justify-center shadow-[0_4px_10px_rgba(47,155,255,0.28)]"
          >
            <Icon name="camera" size={16} color="#1E66B8" />
          </span>
        )}

        {isLocked && (
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-[#E6E5E0] border-[2.5px] border-white flex items-center justify-center shadow-[0_3px_8px_rgba(28,35,51,0.12)]"
          >
            <Icon name="lock-badge" size={17} />
          </span>
        )}
      </motion.button>

      {/* Padded, eye-friendly high-contrast lesson card below node */}
      <div
        className={`mt-3 min-w-[144px] max-w-[196px] rounded-[18px] px-4 py-2.5 text-center border transition-shadow ${
          isActive
            ? isSibi
              ? 'bg-white/95 border-[#BDDEFF] shadow-[0_10px_24px_-12px_rgba(47,155,255,0.28)]'
              : 'bg-white/95 border-[#FFD3B2] shadow-[0_10px_24px_-12px_rgba(255,138,76,0.28)]'
            : isCompleted
            ? 'bg-white/92 border-[#CFEAD7] shadow-[0_6px_18px_-12px_rgba(28,35,51,0.12)]'
            : isLocked
            ? 'bg-[#EFECE4]/95 border-[#E1DED5]'
            : 'bg-white/92 border-[#E5E3DB] shadow-[0_6px_18px_-12px_rgba(28,35,51,0.12)]'
        }`}
      >
        <div
          className={`text-[17px] font-bold leading-snug tracking-[-0.015em] ${
            isLocked ? 'text-[#4B505E]' : 'text-[#161D2C]'
          }`}
        >
          {node.title}
        </div>

        {subtitleText ? (
          <div
            className={`mt-0.5 text-[13px] font-medium leading-snug ${
              isCompleted ? 'text-[#1E6B3A] font-semibold' : 'text-[#454B59]'
            }`}
          >
            {subtitleText}
          </div>
        ) : isLocked ? (
          <div className="mt-0.5 text-[13px] font-medium text-[#5A5E68] leading-snug">
            {COPY.home.lockedSublabel}
          </div>
        ) : null}

        {/* Small "Kamera belum aktif" indicator badge on Praktik AI node when camera isn't enabled yet (poin 2.7) */}
        {cameraInactiveBadge && node.type === 'ai-practice' && !isLocked && (
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#F7F6F1] border border-[#E2DFD6] px-2.5 py-1 text-[11px] font-bold text-[#434957]">
            <Icon name="camera-off" size={12} color="#4A4F5C" />
            <span>{COPY.home.cameraInactiveBadge}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export const PathNode = React.memo(PathNodeBase);
