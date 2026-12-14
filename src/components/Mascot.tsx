import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react';
import type { MascotVariant } from '../data/lessons';
import { useBlink } from '../hooks/useBlink';
import {
  BUTTON_SPRING,
  ELASTIC_SPRING,
  isReducedMotionPreferred,
  triggerHaptic,
} from '../utils/motionTokens';
import { observeViewportVisibility } from '../utils/viewportObserver';

export type MascotMood =
  | 'idle'
  | 'happy'
  | 'sad'
  | 'cheer'
  | 'think'
  | 'talk'
  | 'sleep'
  | 'surprise';

export interface MascotProps {
  variant: MascotVariant;
  size?: number;
  mood?: MascotMood;
  shape?: 'default' | 'orb' | 'cushion' | 'hanging';
  active?: boolean;
  peek?: boolean;
  glanceX?: number;
  glanceY?: number;
  /** Pusat tangan terdeteksi di Praktik AI (0..1 normalisasi) agar Gesta ikut menonton */
  handFocus?: { x: number; y: number } | null;
  /** Saat kamera aktif tapi belum ada tangan, Gesta melirik mencari */
  searchingHand?: boolean;
  showShadow?: boolean;
  santaHat?: boolean;
  interactive?: boolean;
  /** Drag elastis khusus maskot hero di Selamat Datang & Profil (poin 5.6) */
  draggable?: boolean;
  seed?: number;
  seedOffset?: number;
  className?: string;
  ariaLabel?: string;
  onClick?: () => void;
}

type TapReaction = 'tickle' | 'spin' | 'wave' | 'laugh' | 'jelly';
const REACTIONS: TapReaction[] = ['tickle', 'spin', 'wave'];

/** Profil kepribadian per varian maskot (poin 5.3) */
function getPersonality(variant: MascotVariant, seed: number) {
  const phase = -(((seed * 1.17 + 0.31) % 5.4));
  const jitter = ((seed * 0.41) % 0.7) - 0.35;

  switch (variant) {
    case 'orange': // Gesta: tenang, napas 4.8 dtk, kedip jarang
      return {
        breatheDur: 4.8 + jitter * 0.4,
        floatDur: 5.0 + jitter * 0.4,
        amp: 5,
        sway: 1.4,
        blinkRate: 1.35,
        glanceRate: 1.15,
        phase,
        floatClass: 'anim-float-v2',
      };
    case 'green': // Enerjik: bob 3.2 dtk, kedip sering
      return {
        breatheDur: 3.4 + jitter * 0.3,
        floatDur: 3.2 + jitter * 0.3,
        amp: 7.5,
        sway: 2.2,
        blinkRate: 0.76,
        glanceRate: 0.95,
        phase,
        floatClass: 'anim-float-v2',
      };
    case 'pink': // Pemalu: goyang kiri-kanan & sesekali menunduk
      return {
        breatheDur: 4.2 + jitter * 0.3,
        floatDur: 5.1 + jitter * 0.4,
        amp: 4.5,
        sway: 3.0,
        blinkRate: 0.92,
        glanceRate: 1.2,
        phase,
        floatClass: 'anim-shy-sway',
      };
    case 'blue':
    case 'sibi-star': // Penasaran: sering melirik
      return {
        breatheDur: 4.0 + jitter * 0.35,
        floatDur: 4.2 + jitter * 0.35,
        amp: 6,
        sway: 2.0,
        blinkRate: 0.9,
        glanceRate: 0.65,
        phase,
        floatClass: 'anim-float-v2',
      };
    case 'blue-bunny': // Melambai tiap 7 dtk
      return {
        breatheDur: 3.9 + jitter * 0.3,
        floatDur: 4.1 + jitter * 0.3,
        amp: 6,
        sway: 2.0,
        blinkRate: 0.88,
        glanceRate: 0.9,
        phase,
        floatClass: 'anim-float-v2',
      };
    case 'locked': // Tidur: napas lambat 6 dtk
    default:
      return {
        breatheDur: 6.0,
        floatDur: 6.4,
        amp: 2.5,
        sway: 0.8,
        blinkRate: 2,
        glanceRate: 2,
        phase,
        floatClass: 'anim-float-v2',
      };
  }
}

/**
 * Maskot V2 Gestus (100% SVG murni, terpisah lapisan bayangan / badan / wajah / aksesori):
 * - Idle ringan di compositor lewat CSS variables unik per seed (tidak pernah sefase)
 * - Interaksi & ekspresi di pembungkus motion.div terpisah agar transform tidak bertabrakan
 * - Mata mengikuti kursor/sentuhan (maks 6px) atau tangan Praktik AI saat terlihat di layar
 * - Sentuh: squash + menyipit -> lepas: pantul + lompat 14px + percikan bintang + 3 variasi reaksi
 * - Hentikan animasi otomatis saat keluar layar (IntersectionObserver)
 */
const MascotBase: React.FC<MascotProps> = ({
  variant,
  size = 96,
  mood = 'idle',
  shape = 'default',
  active = false,
  peek = false,
  glanceX = 0,
  glanceY = 0,
  handFocus = null,
  searchingHand = false,
  showShadow = false,
  santaHat = true,
  interactive = true,
  draggable = false,
  seed,
  seedOffset = 0,
  className = '',
  ariaLabel,
  onClick,
}) => {
  const uid = useId().replace(/:/g, '');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [pressing, setPressing] = useState(false);
  const [reaction, setReaction] = useState<TapReaction | null>(null);
  const [sparkCount, setSparkCount] = useState(0);
  const lastReactionRef = useRef<TapReaction | null>(null);
  const reactionTimerRef = useRef<number | null>(null);

  const effectiveSeed = seed ?? seedOffset;
  const personality = getPersonality(variant, effectiveSeed);
  const reduced = isReducedMotionPreferred();

  // Pause idle CSS & blink timers when mascot scrolls off-screen via shared observer
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    return observeViewportVisibility(el, setInView);
  }, []);

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    };
  }, []);

  // Eye pointer tracking (max 6px spring offset) batched via RAF & quantized to avoid 120Hz re-renders
  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);
  const smoothPointerX = useSpring(rawPointerX, { stiffness: 220, damping: 24 });
  const smoothPointerY = useSpring(rawPointerY, { stiffness: 220, damping: 24 });
  const [trackedOffset, setTrackedOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!interactive || !inView || reduced || variant === 'locked' || handFocus !== null) {
      rawPointerX.set(0);
      rawPointerY.set(0);
      setTrackedOffset((prev) => (prev.x === 0 && prev.y === 0 ? prev : { x: 0, y: 0 }));
      return;
    }

    const isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    let rafId: number | null = null;
    const flushOffset = () => {
      rafId = null;
      const nx = Math.round(smoothPointerX.get() * 4) / 4;
      const ny = Math.round(smoothPointerY.get() * 4) / 4;
      setTrackedOffset((prev) => (prev.x === nx && prev.y === ny ? prev : { x: nx, y: ny }));
    };

    const scheduleFlush = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(flushOffset);
      }
    };

    const handlePointer = (e: PointerEvent) => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxDist = 220;
      const clamped = Math.min(1, dist / maxDist) * 6;
      rawPointerX.set((dx / dist) * clamped);
      rawPointerY.set((dy / dist) * clamped);
    };

    const unsubX = smoothPointerX.on('change', scheduleFlush);
    const unsubY = smoothPointerY.on('change', scheduleFlush);

    if (!isCoarsePointer) {
      window.addEventListener('pointermove', handlePointer, { passive: true });
    }
    window.addEventListener('pointerdown', handlePointer, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      unsubX();
      unsubY();
      if (!isCoarsePointer) {
        window.removeEventListener('pointermove', handlePointer);
      }
      window.removeEventListener('pointerdown', handlePointer);
    };
  }, [interactive, inView, reduced, variant, handFocus, rawPointerX, rawPointerY, smoothPointerX, smoothPointerY]);

  // Searching glance loop in Praktik AI when camera active but no hand seen yet (poin 5.8)
  const [searchX, setSearchX] = useState(0);
  useEffect(() => {
    if (!searchingHand || handFocus || !inView || reduced) {
      setSearchX(0);
      return;
    }
    const seq = [-4.5, 4.5, 0];
    let idx = 0;
    const id = window.setInterval(() => {
      setSearchX(seq[idx % seq.length]);
      idx += 1;
    }, 950);
    return () => window.clearInterval(id);
  }, [searchingHand, handFocus, inView, reduced]);

  // Elastic drag velocity stretch for hero mascots (poin 5.6)
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const velX = useVelocity(dragX);
  const velY = useVelocity(dragY);
  const dragStretchX = useTransform(velX, [-900, 0, 900], [1.14, 1, 1.14]);
  const dragStretchY = useTransform(velY, [-900, 0, 900], [1.14, 1, 1.14]);

  const effectiveMood: MascotMood =
    pressing || reaction === 'jelly'
      ? 'happy'
      : variant === 'locked' && !peek
      ? 'sleep'
      : mood;

  const canBlink =
    inView &&
    effectiveMood !== 'sleep' &&
    effectiveMood !== 'happy' &&
    !pressing;

  const { eyeScaleY, blinkTransitionMs, lookX, lookY } = useBlink({
    enabled: canBlink,
    seedOffset: effectiveSeed,
    blinkRate: personality.blinkRate,
    glanceRate: personality.glanceRate,
  });

  const handlePointerDown = () => {
    if (!interactive) return;
    setPressing(true);
    triggerHaptic('tap');
  };

  const triggerReleaseReaction = () => {
    if (!pressing) return;
    setPressing(false);
    if (!interactive) return;

    if (shape === 'hanging') {
      lastReactionRef.current = 'jelly';
      setReaction('jelly');
      setSparkCount((c) => c + 1);
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      reactionTimerRef.current = window.setTimeout(() => setReaction(null), 580);
      return;
    }

    if (variant === 'blue-bunny') {
      lastReactionRef.current = 'laugh';
      setReaction('laugh');
      setSparkCount((c) => c + 1);
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      reactionTimerRef.current = window.setTimeout(() => setReaction(null), 650);
      return;
    }

    // Pick random reaction never repeating the same twice in a row
    const pool = REACTIONS.filter((r) => r !== lastReactionRef.current);
    const picked = pool[Math.floor(Math.random() * pool.length)];
    lastReactionRef.current = picked;
    setReaction(picked);
    setSparkCount((c) => c + 1);

    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = window.setTimeout(() => setReaction(null), 650);
  };

  // Compute final eye offset (handFocus > think > glance + pointer tracking)
  let finalLookX = (effectiveMood === 'sleep' ? 0 : lookX + trackedOffset.x) + glanceX + searchX;
  let finalLookY = (effectiveMood === 'sleep' ? 0 : lookY + trackedOffset.y) + glanceY;

  if (handFocus) {
    // Mirror X because camera video is mirrored
    finalLookX = ((1 - handFocus.x) - 0.5) * 12;
    finalLookY = (handFocus.y - 0.5) * 10;
  } else if (effectiveMood === 'think') {
    finalLookX = -3.8 + glanceX;
    finalLookY = -3.6 + glanceY;
  }

  finalLookX = Math.max(-6, Math.min(6, finalLookX));
  finalLookY = Math.max(-6, Math.min(6, finalLookY));

  const eyeWiden = handFocus ? 1.09 : effectiveMood === 'surprise' ? 1.16 : 1;

  // Motion animation targets on the SEPARATE interaction/expression wrapper (poin 5.2 & 5.6)
  const getWrapperAnimate = () => {
    if (reduced) {
      return {
        scaleX: pressing ? 1.05 : 1,
        scaleY: pressing ? 0.94 : 1,
        y: 0,
        rotate: 0,
      };
    }
    if (pressing) {
      if (shape === 'hanging') {
        return { scaleX: 1.04, scaleY: 0.94, y: 4, rotate: 0 };
      }
      return { scaleX: 1.12, scaleY: 0.86, y: 2, rotate: 0 };
    }
    if (reaction === 'jelly') {
      return {
        scaleX: [1.04, 0.96, 1.02, 1],
        scaleY: [0.94, 1.06, 0.98, 1],
        y: [4, -4, 1, 0],
        rotate: 0,
      };
    }
    if (reaction === 'tickle') {
      return {
        scaleX: [0.95, 1.06, 0.98, 1],
        scaleY: [1.1, 0.95, 1.03, 1],
        y: [-14, 0],
        rotate: [0, -10, 10, -5, 0],
      };
    }
    if (reaction === 'spin') {
      return {
        scaleX: [0.94, 1.04, 1],
        scaleY: [1.1, 0.96, 1],
        y: [-14, 0],
        rotate: [0, 360],
      };
    }
    if (reaction === 'wave') {
      return {
        scaleX: [0.96, 1.05, 1],
        scaleY: [1.1, 0.96, 1],
        y: [-14, -4, 0],
        rotate: [0, 14, -12, 8, 0],
      };
    }
    if (reaction === 'laugh') {
      return {
        scaleX: [0.92, 1.08, 0.96, 1],
        scaleY: [1.14, 0.92, 1.04, 1],
        y: [0, -18, -5, 0],
        rotate: [0, -7, 8, -4, 0],
      };
    }
    if (mood === 'cheer' || mood === 'happy') {
      return { scaleX: 1, scaleY: 1, y: 0, rotate: 0 };
    }
    if (mood === 'sad') {
      return { scaleX: 1.02, scaleY: 0.96, y: 3, rotate: [0, -4, 4, -2, 0] };
    }
    if (mood === 'surprise') {
      return { scaleX: 0.96, scaleY: 1.06, y: -4, rotate: 0 };
    }
    return { scaleX: 1, scaleY: 1, y: 0, rotate: 0 };
  };

  const getWrapperTransition = () => {
    if (reduced) {
      return { duration: 0.14, ease: 'easeOut' as const };
    }
    if (!pressing && (reaction !== null || mood === 'sad')) {
      return {
        type: 'tween' as const,
        duration: reaction === 'spin' ? 0.56 : 0.48,
        ease: 'easeInOut' as const,
      };
    }
    if (mood === 'surprise') {
      return ELASTIC_SPRING;
    }
    return BUTTON_SPRING;
  };

  const idleVars = {
    '--dur': `${(active ? 3.0 : personality.breatheDur).toFixed(2)}s`,
    '--delay': `${personality.phase.toFixed(2)}s`,
    '--float-dur': `${personality.floatDur.toFixed(2)}s`,
    '--phase': `${personality.phase.toFixed(2)}s`,
    '--amp': `${personality.amp}px`,
    '--sway': `${personality.sway}deg`,
    '--breathe-sx': active ? '1.045' : '1.032',
    '--breathe-sy': active ? '0.958' : '0.968',
  } as React.CSSProperties;

  // === HANGING ORANGE GESTA FOR ONBOARDING SLIDE 1 (full-bleed edge-to-edge, never rotates off top edge) ===
  if (shape === 'hanging') {
    return (
      <div
        ref={rootRef}
        className={`relative w-full h-full select-none ${interactive ? 'cursor-pointer' : ''} ${
          !inView ? 'offscreen-paused' : ''
        } ${className}`}
        style={{ ...idleVars }}
        onPointerDown={handlePointerDown}
        onPointerUp={triggerReleaseReaction}
        onPointerLeave={() => setPressing(false)}
        onPointerCancel={() => setPressing(false)}
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        aria-label={ariaLabel}
      >
        <motion.div
          animate={getWrapperAnimate()}
          transition={getWrapperTransition()}
          className="w-full h-full origin-top"
        >
          <div className="w-full h-full anim-float-hanging">
            <svg
              viewBox="0 0 360 250"
              preserveAspectRatio="xMidYMax slice"
              className="w-full h-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`hang-grad-${uid}`} x1="8%" y1="18%" x2="92%" y2="82%">
                  <stop offset="0%" stopColor="#FF7568" />
                  <stop offset="48%" stopColor="#FFA25D" />
                  <stop offset="100%" stopColor="#FFD27B" />
                </linearGradient>
                <radialGradient id={`hang-gloss-${uid}`} cx="58%" cy="76%" r="48%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.44" />
                  <stop offset="58%" stopColor="#FFFFFF" stopOpacity="0.09" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`hang-rim-${uid}`} cx="24%" cy="28%" r="44%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`hang-aura-${uid}`} cx="50%" cy="54%" r="50%">
                  <stop offset="0%" stopColor="#FF9E5A" stopOpacity="0.26" />
                  <stop offset="68%" stopColor="#FF9E5A" stopOpacity="0.07" />
                  <stop offset="100%" stopColor="#FF9E5A" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft feathered ambient glow behind blob */}
              <ellipse
                cx="180"
                cy="160"
                rx="196"
                ry="104"
                fill={`url(#hang-aura-${uid})`}
                className="anim-glow-opacity"
              />

              {/* Seamless full-bleed hanging orange dome extending far past top & sides so bounce/swipe never reveals empty edges */}
              <path
                d="M -140,-240 L 500,-240 L 500,114 C 454,132 356,154 316,192 C 282,226 238,242 180,242 C 122,242 78,226 44,192 C 4,154 -94,132 -140,114 Z"
                fill={`url(#hang-grad-${uid})`}
              />
              {/* Soft curved bottom-right specular rim */}
              <path
                d="M 70,178 C 102,216 138,231 180,231 C 224,231 262,216 292,174 C 258,202 222,217 180,217 C 138,217 102,202 70,178 Z"
                fill={`url(#hang-gloss-${uid})`}
                className="anim-gloss"
              />
              {/* Top-left feathered highlight */}
              <circle cx="106" cy="76" r="88" fill={`url(#hang-rim-${uid})`} />

              {/* Face layer: eyes cleanly centered in lower-middle of dome matching Phone 1 */}
              <g transform={`translate(${finalLookX}, ${finalLookY})`}>
                {effectiveMood === 'happy' ? (
                  <g stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" fill="none">
                    <path d="M 136,154 Q 148,132 160,154" />
                    <path d="M 200,154 Q 212,132 224,154" />
                  </g>
                ) : (
                  <g
                    style={{
                      transformOrigin: '180px 144px',
                      transform: `scaleY(${eyeScaleY})`,
                      transition: `transform ${blinkTransitionMs}ms ease-out`,
                    }}
                  >
                    <rect x="140" y="118" width="24" height="50" rx="12" fill="#FFFFFF" />
                    <rect x="196" y="118" width="24" height="50" rx="12" fill="#FFFFFF" />
                  </g>
                )}
              </g>
            </svg>
          </div>
        </motion.div>
      </div>
    );
  }

  // === BODY LAYER PER VARIANT ===
  const renderBody = () => {
    switch (variant) {
      case 'orange': {
        const isCushion = shape === 'cushion';
        const dPath = isCushion
          ? 'M 54,14 C 76,10 92,24 91,48 C 90,71 74,88 50,89 C 26,90 10,73 11,50 C 12,29 29,18 54,14 Z'
          : 'M 50,12 C 67,12 78,24 83,42 C 88,57 94,66 90,78 C 85,89 72,92 56,90 C 44,88 34,92 22,87 C 10,81 8,66 15,52 C 21,39 29,12 50,12 Z';
        return (
          <>
            <defs>
              <linearGradient id={`grad-${uid}`} x1="15%" y1="78%" x2="88%" y2="14%">
                <stop offset="0%" stopColor={isCushion ? '#FF7D45' : '#FF6F61'} />
                <stop offset="52%" stopColor="#FFA54F" />
                <stop offset="100%" stopColor={isCushion ? '#FFE084' : '#FFC46B'} />
              </linearGradient>
              <radialGradient id={`sheen-${uid}`} cx="36%" cy="28%" r="36%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.46" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path d={dPath} fill={`url(#grad-${uid})`} />
            <path d={dPath} fill={`url(#sheen-${uid})`} className="anim-gloss" />
          </>
        );
      }

      case 'green': {
        const isOrb = shape === 'orb' || mood === 'cheer';
        return (
          <>
            <defs>
              <linearGradient id={`grad-${uid}`} x1="16%" y1="14%" x2="86%" y2="88%">
                <stop offset="0%" stopColor="#22C97A" />
                <stop offset="56%" stopColor="#8BE05A" />
                <stop offset="100%" stopColor="#E3E85A" />
              </linearGradient>
              <radialGradient id={`sheen-${uid}`} cx="32%" cy="24%" r="40%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
                <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>
            {isOrb ? (
              <>
                <circle cx="50" cy="50" r="40" fill={`url(#grad-${uid})`} />
                <circle cx="50" cy="50" r="40" fill={`url(#sheen-${uid})`} className="anim-gloss" />
              </>
            ) : (
              <>
                <path
                  d="M 32,14 C 46,10 66,11 78,21 C 90,31 90,51 86,67 C 82,83 68,90 50,88 C 31,86 15,84 12,67 C 9,50 14,35 19,25 C 22,19 26,16 32,14 Z"
                  fill={`url(#grad-${uid})`}
                />
                <path
                  d="M 32,14 C 46,10 66,11 78,21 C 90,31 90,51 86,67 C 82,83 68,90 50,88 C 31,86 15,84 12,67 C 9,50 14,35 19,25 C 22,19 26,16 32,14 Z"
                  fill={`url(#sheen-${uid})`}
                  className="anim-gloss"
                />
              </>
            )}
          </>
        );
      }

      case 'pink':
        return (
          <>
            <defs>
              <linearGradient id={`grad-${uid}`} x1="12%" y1="20%" x2="88%" y2="85%">
                <stop offset="0%" stopColor="#FF5CC8" />
                <stop offset="55%" stopColor="#FF8AD3" />
                <stop offset="100%" stopColor="#FFB0E4" />
              </linearGradient>
              <radialGradient id={`sheen-${uid}`} cx="34%" cy="28%" r="38%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.46" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M 50,15 C 62,10 77,17 80,31 C 92,37 94,55 84,67 C 83,82 67,90 52,85 C 37,92 20,84 18,70 C 6,62 6,43 18,34 C 21,19 36,11 50,15 Z"
              fill={`url(#grad-${uid})`}
            />
            <path
              d="M 50,15 C 62,10 77,17 80,31 C 92,37 94,55 84,67 C 83,82 67,90 52,85 C 37,92 20,84 18,70 C 6,62 6,43 18,34 C 21,19 36,11 50,15 Z"
              fill={`url(#sheen-${uid})`}
              className="anim-gloss"
            />
          </>
        );

      case 'sibi-star':
        /* Blue plush 5-lobed star-blob mascot for SIBI (matching Gambar D & E) */
        return (
          <>
            <defs>
              <linearGradient id={`grad-${uid}`} x1="14%" y1="12%" x2="88%" y2="88%">
                <stop offset="0%" stopColor="#7BD4FF" />
                <stop offset="48%" stopColor="#46A8FF" />
                <stop offset="100%" stopColor="#5D7BFF" />
              </linearGradient>
              <radialGradient id={`sheen-${uid}`} cx="36%" cy="26%" r="40%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.52" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M 50,9 C 58,9 63,21 68,26 C 75,27 89,29 91,37 C 93,45 82,53 79,60 C 80,68 85,81 78,87 C 71,92 59,84 50,83 C 41,84 29,92 22,87 C 15,81 20,68 21,60 C 18,53 7,45 9,37 C 11,29 25,27 32,26 C 37,21 42,9 50,9 Z"
              fill={`url(#grad-${uid})`}
            />
            <path
              d="M 50,9 C 58,9 63,21 68,26 C 75,27 89,29 91,37 C 93,45 82,53 79,60 C 80,68 85,81 78,87 C 71,92 59,84 50,83 C 41,84 29,92 22,87 C 15,81 20,68 21,60 C 18,53 7,45 9,37 C 11,29 25,27 32,26 C 37,21 42,9 50,9 Z"
              fill={`url(#sheen-${uid})`}
              className="anim-gloss"
            />
          </>
        );

      case 'blue':
        return (
          <>
            <defs>
              <linearGradient id={`grad-${uid}`} x1="12%" y1="18%" x2="88%" y2="86%">
                <stop offset="0%" stopColor="#7DD3FF" />
                <stop offset="52%" stopColor="#45B4FF" />
                <stop offset="100%" stopColor="#2F9BFF" />
              </linearGradient>
              <radialGradient id={`sheen-${uid}`} cx="34%" cy="28%" r="38%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M 50,10 C 62,10 70,20 74,28 C 85,32 92,42 90,54 C 88,65 78,70 71,76 C 65,86 54,92 43,89 C 32,86 28,76 22,70 C 12,64 8,52 13,41 C 17,31 27,28 33,21 C 38,14 43,10 50,10 Z"
              fill={`url(#grad-${uid})`}
            />
            <path
              d="M 50,10 C 62,10 70,20 74,28 C 85,32 92,42 90,54 C 88,65 78,70 71,76 C 65,86 54,92 43,89 C 32,86 28,76 22,70 C 12,64 8,52 13,41 C 17,31 27,28 33,21 C 38,14 43,10 50,10 Z"
              fill={`url(#sheen-${uid})`}
              className="anim-gloss"
            />
          </>
        );

      case 'blue-bunny':
        /* Kelinci Biru V2: satu bola besar radial cyan->biru->biru dalam, dua telinga kapsul panjang miring (-28 & -14 deg), pose melayang 12 deg, satu tangan kanan melambai, satu kaki kiri bawah menjuntai, tanpa bercak dahi */
        return (
          <>
            <defs>
              <radialGradient id={`bunny-body-${uid}`} cx="26%" cy="22%" r="78%">
                <stop offset="0%" stopColor="#6FE3F0" />
                <stop offset="48%" stopColor="#2F8BFF" />
                <stop offset="100%" stopColor="#2D6BFF" />
              </radialGradient>
              <linearGradient id={`bunny-ear-back-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
                <stop offset="0%" stopColor="#7AEAF4" />
                <stop offset="58%" stopColor="#42A2FF" />
                <stop offset="100%" stopColor="#2F8BFF" />
              </linearGradient>
              <linearGradient id={`bunny-ear-front-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
                <stop offset="0%" stopColor="#49A5FF" />
                <stop offset="100%" stopColor="#2D6BFF" />
              </linearGradient>
              <linearGradient id={`bunny-limb-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3B98FF" />
                <stop offset="100%" stopColor="#2D6BFF" />
              </linearGradient>
            </defs>

            {/* Bayangan lembut di bawah pose melayang */}
            <ellipse cx="52" cy="95" rx="19" ry="4" fill="#1B2A4A" opacity="0.12" />

            {/* Pose melayang miring ~12 derajat */}
            <g transform="rotate(-12 55 56)">
              {/* Telinga belakang: lebih terang (cyan ke biru), panjang ~1.1x diameter (54), lebar ~28% (14.4), miring -28 deg */}
              <g className="anim-bunny-ear-back">
                <rect
                  x="33.5"
                  y="-6"
                  width="14.4"
                  height="54"
                  rx="7.2"
                  transform="rotate(-28 40.7 44)"
                  fill={`url(#bunny-ear-back-${uid})`}
                />
              </g>

              {/* Telinga depan: biru, panjang ~1.1x diameter (54), lebar ~28% (14.4), miring -14 deg */}
              <g className="anim-bunny-ear-front">
                <rect
                  x="42.5"
                  y="-9"
                  width="14.4"
                  height="54"
                  rx="7.2"
                  transform="rotate(-14 49.7 41)"
                  fill={`url(#bunny-ear-front-${uid})`}
                />
              </g>

              {/* Satu kaki panjang lembut menjuntai ke kiri bawah (tanpa kaki berdiri) */}
              <path
                d="M 41,72 C 37,79 34,86 35.5,91 C 37,94.5 41.8,94 44,90 C 46.2,85.5 48.5,79 50,74 Z"
                fill={`url(#bunny-limb-${uid})`}
              />

              {/* Satu tangan kecil melambai di kanan (tiap 4 detik) */}
              <g className="anim-bunny-wave">
                <ellipse
                  cx="82"
                  cy="56"
                  rx="8.6"
                  ry="5.2"
                  transform="rotate(-26 82 56)"
                  fill={`url(#bunny-limb-${uid})`}
                />
              </g>

              {/* Kepala dan badan satu bola besar */}
              <circle cx="55" cy="56" r="25.6" fill={`url(#bunny-body-${uid})`} />

              {/* Kilau lembut sempit di tepi kiri atas (tanpa bercak oval pucat di dahi) */}
              <path
                d="M 34.4,49.5 A 22.4,22.4 0 0 1 50.8,33.8"
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinecap="round"
                fill="none"
                opacity="0.52"
              />
            </g>
          </>
        );

      case 'locked':
      default:
        return (
          <>
            <defs>
              <linearGradient id={`grad-${uid}`} x1="15%" y1="15%" x2="88%" y2="88%">
                <stop offset="0%" stopColor="#ECECE8" />
                <stop offset="55%" stopColor="#DDDDD8" />
                <stop offset="100%" stopColor="#CACAC5" />
              </linearGradient>
              <radialGradient id={`sheen-${uid}`} cx="34%" cy="28%" r="40%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M 32,14 C 46,10 66,11 78,21 C 90,31 90,51 86,67 C 82,83 68,90 50,88 C 31,86 15,84 12,67 C 9,50 14,35 19,25 C 22,19 26,16 32,14 Z"
              fill={`url(#grad-${uid})`}
            />
            <path
              d="M 32,14 C 46,10 66,11 78,21 C 90,31 90,51 86,67 C 82,83 68,90 50,88 C 31,86 15,84 12,67 C 9,50 14,35 19,25 C 22,19 26,16 32,14 Z"
              fill={`url(#sheen-${uid})`}
            />
          </>
        );
    }
  };

  // === FACE LAYER (eyes, cheeks, mouth) ===
  const renderFace = () => {
    if (variant === 'blue-bunny') {
      const mouthClipId = `bunny-mouth-clip-${uid}`;
      return (
        <g transform={`rotate(-12 55 56) translate(${finalLookX * 0.45}, ${finalLookY * 0.45})`}>
          <defs>
            <clipPath id={mouthClipId}>
              <path d="M 46.5,57.5 L 65.5,57.5 A 9.5,10 0 0 1 46.5,57.5 Z" />
            </clipPath>
          </defs>
          {/* Mata bahagia tertutup berbentuk lengkung ^ ^ (#1B2A4A, 3px, ujung bulat) */}
          <path
            d="M 44,52 Q 48,46.5 52,52"
            stroke="#1B2A4A"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 59.5,52 Q 63.5,46.5 67.5,52"
            stroke="#1B2A4A"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Mulut terbuka lebar setengah lingkaran gelap #1B2A4A + gigi atas putih tipis + lidah pink #FF8FA3 */}
          <g className={reaction === 'laugh' ? 'anim-bunny-laugh-burst' : 'anim-bunny-laugh'}>
            <path d="M 46.5,57.5 L 65.5,57.5 A 9.5,10 0 0 1 46.5,57.5 Z" fill="#1B2A4A" />
            <g clipPath={`url(#${mouthClipId})`}>
              <rect x="46.5" y="57.1" width="19" height="2.4" rx="1" fill="#FFFFFF" />
              <ellipse cx="56" cy="66.2" rx="6.4" ry="4.2" fill="#FF8FA3" />
            </g>
          </g>
        </g>
      );
    }

    if (variant === 'green' && effectiveMood === 'cheer') {
      return (
        <g transform={`translate(${finalLookX * 0.8}, ${finalLookY * 0.8})`}>
          {/* Smooth rounded waving hand / cloud-flame badge matching Phone 3 reference */}
          <path
            d="M 44,24 C 48,24 49,33 52,33 C 55,33 56,22 61,23 C 66,24 65,36 69,36 C 72,36 74,31 77,35 C 81,43 79,60 70,69 C 61,77 41,77 32,69 C 23,60 23,44 28,35 C 31,30 34,35 37,34 C 39,33 40,24 44,24 Z"
            fill="#FFFFFF"
          />
          <g
            style={{
              transformOrigin: '51px 56px',
              transform: `scaleY(${eyeScaleY})`,
              transition: `transform ${blinkTransitionMs}ms ease-out`,
            }}
          >
            <rect x="41.5" y="49" width="6.2" height="12.5" rx="3.1" fill="#24C874" />
            <rect x="54.5" y="49" width="6.2" height="12.5" rx="3.1" fill="#24C874" />
          </g>
        </g>
      );
    }

    if (variant === 'locked' && peek) {
      return (
        <g>
          <rect x="35" y="43" width="9" height="16" rx="4.5" fill="#FFFFFF" />
          <circle cx="40.5" cy="51" r="2.6" fill="#666A73" />
          <path d="M 56,52 Q 62,57 68,52" stroke="#666A73" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        </g>
      );
    }

    if (effectiveMood === 'sleep') {
      return (
        <g>
          <path d="M 33,52 Q 39,57.5 45,52" stroke="#666A73" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          <path d="M 55,52 Q 61,57.5 67,52" stroke="#666A73" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        </g>
      );
    }

    if (effectiveMood === 'happy') {
      return (
        <g transform={`translate(${finalLookX * 0.4}, ${finalLookY * 0.4})`}>
          <path d="M 32,54 Q 39,43 46,54" stroke="#FFFFFF" strokeWidth="5.2" strokeLinecap="round" fill="none" />
          <path d="M 54,54 Q 61,43 68,54" stroke="#FFFFFF" strokeWidth="5.2" strokeLinecap="round" fill="none" />
          {/* Soft blush cheeks */}
          <ellipse cx="30" cy="61" rx="4.2" ry="2.4" fill="#FFFFFF" opacity="0.3" />
          <ellipse cx="70" cy="61" rx="4.2" ry="2.4" fill="#FFFFFF" opacity="0.3" />
        </g>
      );
    }

    if (effectiveMood === 'sad') {
      return (
        <g transform="translate(0, 3)">
          <rect x="35" y="45" width="8.5" height="15" rx="4.25" fill="#FFFFFF" transform="rotate(14 39 52)" />
          <rect x="56.5" y="45" width="8.5" height="15" rx="4.25" fill="#FFFFFF" transform="rotate(-14 61 52)" />
          <path d="M 32,42 L 44,39" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.88" />
          <path d="M 68,42 L 56,39" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.88" />
        </g>
      );
    }

    if (effectiveMood === 'surprise') {
      return (
        <g transform={`translate(${finalLookX * 0.8}, ${finalLookY * 0.8})`}>
          <circle cx="39" cy="50" r="6.8" fill="#FFFFFF" />
          <circle cx="61" cy="50" r="6.8" fill="#FFFFFF" />
          <circle cx="50" cy="65" r="3.4" fill="#FFFFFF" opacity="0.9" />
        </g>
      );
    }

    if (effectiveMood === 'talk') {
      return (
        <g transform={`translate(${finalLookX * 0.7}, ${finalLookY * 0.7})`}>
          <g
            style={{
              transformOrigin: '50px 52px',
              transform: `scaleY(${eyeScaleY})`,
              transition: `transform ${blinkTransitionMs}ms ease-out`,
            }}
          >
            <circle cx="44" cy="52" r="3.4" fill="#FFFFFF" />
            <circle cx="56" cy="52" r="3.4" fill="#FFFFFF" />
          </g>
        </g>
      );
    }

    if (effectiveMood === 'cheer') {
      return (
        <g transform={`translate(${finalLookX}, ${finalLookY})`}>
          <g
            style={{
              transformOrigin: '50px 51px',
              transform: `scaleY(${eyeScaleY})`,
              transition: `transform ${blinkTransitionMs}ms ease-out`,
            }}
          >
            <path d="M 39,38 C 43,43 44,50 43,58 C 41,62 37,62 35,58 C 34,50 35,43 39,38 Z" fill="#FFFFFF" />
            <path d="M 61,38 C 65,43 66,50 65,58 C 63,62 59,62 57,58 C 56,50 57,43 61,38 Z" fill="#FFFFFF" />
          </g>
        </g>
      );
    }

    // Idle & Think: rounded vertical white capsule eyes (widening subtly when watching hand in Praktik AI)
    const tilt = shape === 'orb' || variant === 'pink' || variant === 'blue' ? 4 : 0;
    return (
      <g transform={`translate(${finalLookX}, ${finalLookY}) rotate(${tilt} 50 52)`}>
        <g
          style={{
            transformOrigin: '50px 52px',
            transform: `scale(${eyeWiden}, ${eyeScaleY * eyeWiden})`,
            transition: `transform ${blinkTransitionMs}ms ease-out`,
          }}
        >
          <rect x="35.5" y="42" width="9.5" height="19" rx="4.75" fill="#FFFFFF" />
          <rect x="55" y="42" width="9.5" height="19" rx="4.75" fill="#FFFFFF" />
        </g>
        {variant === 'pink' && (
          <>
            <ellipse cx="30" cy="60" rx="3.8" ry="2.2" fill="#FFFFFF" opacity="0.32" />
            <ellipse cx="70" cy="60" rx="3.8" ry="2.2" fill="#FFFFFF" opacity="0.32" />
          </>
        )}
      </g>
    );
  };

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex items-center justify-center select-none ${
        interactive ? (draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer') : ''
      } ${!inView ? 'offscreen-paused' : ''} ${className}`}
      style={{ width: size, height: size, ...idleVars }}
      onPointerDown={handlePointerDown}
      onPointerUp={triggerReleaseReaction}
      onPointerLeave={() => setPressing(false)}
      onPointerCancel={() => setPressing(false)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label={ariaLabel}
    >
      {/* SEPARATE motion wrapper for interactions, reactions, & elastic drag (never clashes with CSS idle) */}
      <motion.div
        drag={draggable && !reduced}
        dragSnapToOrigin
        dragElastic={0.42}
        dragTransition={{ bounceStiffness: 180, bounceDamping: 12 }}
        style={
          draggable && !reduced
            ? { x: dragX, y: dragY, scaleX: dragStretchX, scaleY: dragStretchY }
            : undefined
        }
        animate={getWrapperAnimate()}
        transition={getWrapperTransition()}
        className="w-full h-full"
      >
        {/* Compositor-only CSS idle wrapper (unique phase/duration per seed) */}
        <div className={`w-full h-full ${personality.floatClass}`}>
          <div className="w-full h-full anim-breathe-v2">
            <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" aria-hidden="true">
              {renderBody()}
              {renderFace()}

              {/* Topi Santa edisi Natal (hanya di halaman, nonaktif saat bermain) */}
              {santaHat && (
                <g transform="translate(50 18) rotate(-14) translate(-50 -18)">
                  <path
                    d="M 33,22 C 37,6 53,1 66,9 C 69,11 72,14 73,17 C 64,15 57,17 55,22 Z"
                    fill="#E13B3F"
                    stroke="#B92529"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 41,16 C 46,9 54,7 61,10"
                    fill="none"
                    stroke="rgba(255,255,255,0.35)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="74" cy="17" r="4.3" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
                  <rect
                    x="30"
                    y="19.5"
                    width="30"
                    height="7"
                    rx="3.5"
                    fill="#FFFFFF"
                    stroke="#E5E7EB"
                    strokeWidth="1"
                  />
                </g>
              )}

              {/* Accessories: floating SVG "z z" for sleeping mascot */}
              {effectiveMood === 'sleep' && (
                <g fill="#666A73" fontWeight="700" fontFamily="Inter Variable, Inter, sans-serif">
                  <text x="68" y="30" fontSize="11" className="anim-sleep-z">
                    z
                  </text>
                  <text
                    x="76"
                    y="20"
                    fontSize="8.5"
                    className="anim-sleep-z"
                    style={{ animationDelay: '1.2s' }}
                  >
                    z
                  </text>
                </g>
              )}

              {/* Accessories: star sparks on happy/cheer or tap release (tap-only for blue-bunny so collage stays crisp) */}
              {((effectiveMood === 'happy' && variant !== 'blue-bunny') ||
                (mood === 'cheer' && variant === 'green') ||
                reaction !== null) && (
                <g key={`sparks-${sparkCount}`}>
                  <path
                    d="M 86,16 L 88.2,21.8 L 94,24 L 88.2,26.2 L 86,32 L 83.8,26.2 L 78,24 L 83.8,21.8 Z"
                    fill="#B7F06A"
                    className="anim-twinkle"
                  />
                  <path
                    d="M 14,76 L 15.6,80.4 L 20,82 L 15.6,83.6 L 14,88 L 12.4,83.6 L 8,82 L 12.4,80.4 Z"
                    fill="#FFC83D"
                    className="anim-twinkle"
                    style={{ animationDelay: '0.4s' }}
                  />
                </g>
              )}
            </svg>
          </div>
        </div>
      </motion.div>

      {/* Static elliptical shadow layer */}
      {showShadow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full"
          style={{
            width: Math.round(size * 0.56),
            height: Math.round(size * 0.11),
            background:
              'radial-gradient(ellipse at center, rgba(28,35,51,0.14) 0%, rgba(28,35,51,0) 74%)',
          }}
        />
      )}
    </div>
  );
};

export const Mascot = React.memo(MascotBase);
