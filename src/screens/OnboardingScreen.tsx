import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { COPY } from '../data/copy';
import {
  requestCameraPermission,
  type CameraErrorInfo,
} from '../utils/cameraPermission';
import {
  ELASTIC_SPRING,
  REDUCED_CROSSFADE,
  isReducedMotionPreferred,
  triggerHaptic,
} from '../utils/motionTokens';
import { Mascot } from '../components/Mascot';
import { PrimaryButton } from '../components/PrimaryButton';
import { PillChip } from '../components/PillChip';
import { DotsIndicator } from '../components/DotsIndicator';
import { LoginBottomSheet } from '../components/LoginBottomSheet';
import { CameraPermissionSheet } from '../components/CameraPermissionSheet';
import { Icon } from '../components/Icon';
import { Wordmark } from '../components/Wordmark';
import {
  HeroOnboardingArt,
  PreparingClusterArt,
  WarmPaperGrainOverlay,
} from '../components/GestusArtworks';

interface OnboardingScreenProps {
  initialNickname: string;
  onFinishSlides: (options: { cameraGranted: boolean }) => void;
  onQuickLogin: (nickname: string) => void;
}

interface SlideLayerProps {
  index: number;
  progress: MotionValue<number>;
  width: number;
  isActive: boolean;
  travelDir: number;
  reduced: boolean;
}

/**
 * Slide 1: Full-bleed Molten Orange Hero Dome + Bottom Trio (Pink, Green, Blue)
 * engineered with 4-Layer Airbrush Mesh + Subsurface Scattering + wordmark GESTUS
 */
const SlideOne: React.FC<SlideLayerProps> = ({ progress, width, travelDir, reduced }) => {
  const textX = useTransform(progress, [0, 1], [0, width * 0.15]);
  const textScale = useTransform(progress, [-0.5, 0, 0.7], [0.96, 1, 0.96]);
  const textOpacity = useTransform(progress, [-0.6, 0, 0.65], [0.25, 1, 0.15]);

  return (
    <div
      style={{ width }}
      className="shrink-0 h-full flex flex-col items-center justify-start overflow-y-auto no-scrollbar pb-2"
    >
      <HeroOnboardingArt
        glanceX={travelDir * 3.5}
        className="compact-hero-art shrink-0"
      />

      {/* Text layer tightly paired below the small mascot row (<= 40px gap across 640-915px heights) */}
      <motion.div
        style={
          reduced
            ? undefined
            : { x: textX, scale: textScale, opacity: textOpacity }
        }
        className="px-6 pt-4 text-center shrink-0"
      >
        <h1 data-testid="slide1-gestus-title">
          <Wordmark size="hero" />
        </h1>
        <p className="mt-1.5 text-[15px] font-medium text-[#525A65] leading-snug">
          {COPY.onboarding.slide1Subtitle}
        </p>
      </motion.div>
    </div>
  );
};

/**
 * Slide 2: Pil "AI Hand Tracking" + bola hijau glowing + orbit + "Tiru Lewat Kamera"
 */
const SlideTwo: React.FC<SlideLayerProps> = ({ progress, width, travelDir, reduced }) => {
  const decoX = useTransform(progress, [0, 1, 2], [width * 0.25, 0, -width * 0.25]);
  const textX = useTransform(progress, [0, 1, 2], [-width * 0.15, 0, width * 0.15]);
  const textScale = useTransform(progress, [0.3, 1, 1.7], [0.96, 1, 0.96]);
  const textOpacity = useTransform(progress, [0.35, 1, 1.65], [0.15, 1, 0.15]);
  const mascotScaleX = useTransform(progress, [0.4, 0.88, 1, 1.15, 1.5], [0.92, 1.07, 1, 1.08, 0.93]);
  const mascotScaleY = useTransform(progress, [0.4, 0.88, 1, 1.15, 1.5], [1.06, 0.93, 1, 0.92, 1.06]);

  return (
    <div
      style={{ width }}
      className="shrink-0 h-full overflow-y-auto no-scrollbar px-6 pt-[clamp(18px,4.2dvh,42px)] pb-2 flex flex-col items-center justify-between"
    >
      <div className="flex justify-center shrink-0">
        <PillChip variant="lime" className="px-4 py-2 text-[14px]">
          <Icon name="sparkle" size={16} color="#1F3A12" />
          <span>{COPY.onboarding.slide2Badge}</span>
        </PillChip>
      </div>

      <div className="relative compact-orb-stage flex flex-col items-center justify-center my-auto py-3 shrink-0">
        {/* Static glow (only opacity animated, never blur) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-[262px] h-[262px] rounded-full anim-glow-opacity"
          style={{
            background:
              'radial-gradient(circle, rgba(139,224,90,0.42) 0%, rgba(227,232,90,0.18) 54%, rgba(247,246,241,0) 74%)',
          }}
        />

        {/* Orbit arcs & stars moving 1.25x */}
        <motion.svg
          style={reduced ? undefined : { x: decoX }}
          viewBox="0 0 300 280"
          className="pointer-events-none absolute w-[308px] h-[286px] overflow-visible"
          aria-hidden="true"
        >
          <path d="M 42,102 A 106,106 0 0 1 82,48" stroke="#F2B8A2" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.7" />
          <path d="M 52,110 A 96,96 0 0 1 86,62" stroke="#A8E6B9" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
          <path d="M 256,160 A 104,104 0 0 1 214,218" stroke="#E4E86A" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.75" />
          <path d="M 264,174 A 114,114 0 0 1 232,224" stroke="#F2B8A2" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.65" />
          <path d="M 258,52 L 263,66 L 277,71 L 263,76 L 258,90 L 253,76 L 239,71 L 253,66 Z" fill="#C4E658" className="anim-twinkle" />
          <path d="M 56,192 L 60,202 L 70,206 L 60,210 L 56,220 L 52,210 L 42,206 L 52,202 Z" fill="#FFAE42" className="anim-twinkle" style={{ animationDelay: '0.8s' }} />
          <path d="M 218,32 L 220,37 L 225,39 L 220,41 L 218,46 L 216,41 L 211,39 L 216,37 Z" fill="#B79CF7" className="anim-twinkle" style={{ animationDelay: '1.3s' }} />
          <circle cx="32" cy="176" r="5" fill="#FFAE42" className="anim-drift" />
          <circle cx="38" cy="86" r="3" fill="#7DD3FF" className="anim-drift" />
          <circle cx="278" cy="108" r="4" fill="#8BE05A" className="anim-drift" />
          <circle cx="204" cy="230" r="3.2" fill="#7DD3FF" className="anim-drift" />
          <circle cx="118" cy="40" r="2.6" fill="#FF8AD3" className="anim-drift" />
        </motion.svg>

        <motion.div
          style={reduced ? undefined : { scaleX: mascotScaleX, scaleY: mascotScaleY }}
        >
          <Mascot
            variant="green"
            shape="orb"
            size={224}
            mood="idle"
            glanceX={travelDir * 4}
            showShadow
            seed={29}
            ariaLabel="Maskot bola hijau AI Hand Tracking"
          />
        </motion.div>
      </div>

      <motion.div
        style={reduced ? undefined : { x: textX, scale: textScale, opacity: textOpacity }}
        className="flex flex-col items-center text-center pt-1 pb-2 shrink-0"
      >
        <h2 className="text-[26px] sm:text-[28px] font-bold leading-[1.2] tracking-[-0.02em] text-[#1C2333]">
          {COPY.onboarding.slide2Title}
        </h2>
        <p className="mt-1.5 text-[15.5px] text-[#4A4F5C] leading-snug">
          {COPY.onboarding.slide2Subtitle}
        </p>
      </motion.div>
    </div>
  );
};

/**
 * Slide 3: Tight Overlapping 5-Mascot Airbrush Cluster + Iridescent Pearl + "Menyiapkan Gestus"
 */
const SlideThree: React.FC<SlideLayerProps> = ({ progress, width, travelDir, reduced }) => {
  const textX = useTransform(progress, [1, 2], [-width * 0.15, 0]);
  const textScale = useTransform(progress, [1.3, 2], [0.96, 1]);
  const textOpacity = useTransform(progress, [1.35, 2], [0.15, 1]);
  const collageScaleX = useTransform(progress, [1.4, 1.88, 2], [0.93, 1.06, 1]);
  const collageScaleY = useTransform(progress, [1.4, 1.88, 2], [1.05, 0.94, 1]);

  return (
    <div
      style={{ width }}
      className="shrink-0 h-full overflow-y-auto overflow-x-hidden no-scrollbar px-4 pt-[clamp(10px,2.4dvh,24px)] pb-1 flex flex-col items-center"
    >
      {/* Tight overlapping 5-Mascot Airbrush Mesh Cluster */}
      <motion.div
        style={reduced ? undefined : { scaleX: collageScaleX, scaleY: collageScaleY }}
        className="w-full flex items-center justify-center shrink-0 origin-center"
      >
        <PreparingClusterArt
          glanceX={travelDir * 3}
          className="compact-cluster-art"
        />
      </motion.div>

      {/* Safe-zoned Title & Subtitle matching exact editorial typography */}
      <motion.div
        style={reduced ? undefined : { x: textX, scale: textScale, opacity: textOpacity }}
        className="relative z-20 mt-3 px-3 py-0.5 text-center shrink-0"
      >
        <h2 className="text-[28px] font-extrabold leading-[1.15] tracking-[-0.03em] text-[#1C222B]">
          {COPY.onboarding.slide3Title}
        </h2>
        <p className="mt-1.5 text-[15px] font-medium text-[#525A65] leading-snug">
          {COPY.onboarding.slide3Subtitle}
        </p>
      </motion.div>

      {/* Luminous Iridescent Pastel Pearl (+30% larger) centered in remaining vertical space matching Phone 3 1:1 */}
      <div className="flex-1 min-h-[124px] w-full flex items-center justify-center py-2">
        <div className="relative compact-pearl-stage mx-auto flex items-center justify-center shrink-0">
          {/* Soft iridescent ambient halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-full opacity-65"
            style={{
              background:
                'radial-gradient(circle, rgba(255,198,224,0.34) 0%, rgba(164,234,218,0.22) 48%, rgba(176,184,255,0) 76%)',
            }}
          />

          {/* Rotating pastel dashed circular ring */}
          <svg
            viewBox="0 0 160 160"
            className="pointer-events-none absolute inset-0 w-full h-full anim-slow-spin"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="pearl-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFB07C" />
                <stop offset="32%" stopColor="#FF9AD8" />
                <stop offset="68%" stopColor="#8DE8C7" />
                <stop offset="100%" stopColor="#A9B5FF" />
              </linearGradient>
            </defs>
            <circle
              cx="80"
              cy="80"
              r="63"
              fill="none"
              stroke="url(#pearl-ring-grad)"
              strokeWidth="2.3"
              strokeDasharray="3.5 6.5"
              strokeLinecap="round"
              opacity="0.88"
            />
          </svg>

          {/* 7 orbiting pastel dots matching Phone 3 reference */}
          <span aria-hidden="true" className="absolute top-[11%] right-[13%] w-3 h-3 rounded-full bg-[#FFD27D] anim-drift" />
          <span aria-hidden="true" className="absolute top-[6%] left-[21%] w-2 h-2 rounded-full bg-[#FFA57B] anim-drift" style={{ '--anim-delay': '-0.6s' } as React.CSSProperties} />
          <span aria-hidden="true" className="absolute top-[42%] left-[3%] w-2 h-2 rounded-full bg-[#FF8AD3] anim-drift" style={{ '--anim-delay': '-1.1s' } as React.CSSProperties} />
          <span aria-hidden="true" className="absolute bottom-[13%] left-[12%] w-3 h-3 rounded-full bg-[#C1A9FF] anim-drift" style={{ '--anim-delay': '-1.5s' } as React.CSSProperties} />
          <span aria-hidden="true" className="absolute bottom-[10%] right-[19%] w-2 h-2 rounded-full bg-[#7DD3FF] anim-drift" style={{ '--anim-delay': '-0.9s' } as React.CSSProperties} />
          <span aria-hidden="true" className="absolute top-[52%] right-[3%] w-2.5 h-2.5 rounded-full bg-[#9AEAC9] anim-drift" style={{ '--anim-delay': '-1.9s' } as React.CSSProperties} />
          <span aria-hidden="true" className="absolute bottom-[3%] left-[44%] w-1.5 h-1.5 rounded-full bg-[#FFC87B] anim-drift" style={{ '--anim-delay': '-2.2s' } as React.CSSProperties} />

          {/* Multi-layered luminous airbrush pearl sphere (NO glossy plastic white oval) */}
          <div
            aria-hidden="true"
            className="relative w-[68%] h-[68%] rounded-full anim-pearl border border-white/85 overflow-hidden"
            style={{
              background: [
                'radial-gradient(circle at 40% 38%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.42) 32%, rgba(255,255,255,0) 62%)',
                'radial-gradient(circle at 20% 24%, rgba(255,198,146,0.78) 0%, rgba(255,198,146,0) 54%)',
                'radial-gradient(circle at 18% 68%, rgba(255,146,204,0.82) 0%, rgba(255,146,204,0) 58%)',
                'radial-gradient(circle at 84% 58%, rgba(120,235,198,0.88) 0%, rgba(120,235,198,0) 56%)',
                'radial-gradient(circle at 52% 92%, rgba(150,168,255,0.92) 0%, rgba(150,168,255,0) 60%)',
                'linear-gradient(140deg, #FFF7EC 0%, #FFE4F2 42%, #D7F8EC 76%, #D6DEFF 100%)',
              ].join(', '),
              boxShadow:
                'inset 0 2px 12px rgba(255,255,255,0.86), inset 0 -6px 14px rgba(155,168,248,0.34), 0 18px 34px -10px rgba(169,181,255,0.48)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Langkah 1 Onboarding: Pager Horizontal Kontinu 3 Slide (poin 2.2–2.4 & 3.3–3.6):
 * - Satu track horizontal mengikuti jari (dragElastic 0.12, snap > 80px atau > 500px/s)
 * - Tombol "Mulai Sekarang" & "Lanjut" menggerakkan nilai x yang sama persis
 * - Latar gradien lembut bergeser warna & posisi mengikuti progres slide
 * - CTA, titik indikator, dan latar persisten; label CTA cross-fade + translateY 8px
 */
export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  initialNickname,
  onFinishSlides,
  onQuickLogin,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pagerRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState(390);
  const [step, setStep] = useState(0);
  const stepRef = useRef(0);
  stepRef.current = step;
  const lastScrollLeftRef = useRef(0);
  const scrollIdleTimerRef = useRef<number | null>(null);
  const mouseDragRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({ active: false, startX: 0, startScrollLeft: 0, moved: false });
  const [travelDir, setTravelDir] = useState(0);
  const travelDirRef = useRef(0);
  const [loginOpen, setLoginOpen] = useState(false);

  const [cameraState, setCameraState] = useState<'idle' | 'requesting' | 'success'>('idle');
  const [cameraError, setCameraError] = useState<CameraErrorInfo | null>(null);

  const reduced = isReducedMotionPreferred();
  const x = useMotionValue(0);

  // Measure viewport column width accurately on resize and re-align native scrollLeft to active slide
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let lastW = 0;
    const updateWidth = () => {
      const w = el.clientWidth || 390;
      if (w === lastW) return;
      lastW = w;
      setViewportWidth(w);
      const targetLeft = stepRef.current * w;
      if (pagerRef.current) {
        pagerRef.current.scrollLeft = targetLeft;
      }
      lastScrollLeftRef.current = targetLeft;
      x.set(-targetLeft);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [x]);

  const progress = useTransform(x, [0, -viewportWidth, -viewportWidth * 2], [0, 1, 2]);

  // Ambient shifting background gradient orbs following slide progress (compositor transform x — zero layout recalc!)
  const bgShiftX = useTransform(progress, [0, 1, 2], [-viewportWidth * 0.32, 0, viewportWidth * 0.32]);
  const bgWarmOpacity = useTransform(progress, [0, 1, 2], [0.65, 0.1, 0.25]);
  const bgLimeOpacity = useTransform(progress, [0, 1, 2], [0, 0.55, 0.12]);
  const bgPastelOpacity = useTransform(progress, [0, 1, 2], [0, 0.08, 0.62]);

  const updateTravelDir = useCallback((nextDir: number) => {
    if (travelDirRef.current !== nextDir) {
      travelDirRef.current = nextDir;
      setTravelDir(nextDir);
    }
  }, []);

  const animateToStep = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(2, nextIdx));
      const dir = clamped === stepRef.current ? 0 : clamped > stepRef.current ? 1 : -1;
      updateTravelDir(dir);
      setStep(clamped);

      const pager = pagerRef.current;
      const w = pager?.clientWidth || viewportWidth || 390;
      const targetLeft = clamped * w;

      if (pager) {
        pager.scrollTo({
          left: targetLeft,
          behavior: reduced ? 'auto' : 'smooth',
        });
      }
      if (reduced) {
        x.set(-targetLeft);
        updateTravelDir(0);
      }
    },
    [reduced, updateTravelDir, viewportWidth, x]
  );

  // Sync native horizontal swipe (mobile touch & trackpad) directly to MotionValue x & step without setState spam
  const handlePagerScroll = useCallback(() => {
    const pager = pagerRef.current;
    if (!pager) return;
    const w = pager.clientWidth || viewportWidth || 390;
    const left = pager.scrollLeft;

    x.set(-left);

    const delta = left - lastScrollLeftRef.current;
    if (Math.abs(delta) > 1.5) {
      updateTravelDir(delta > 0 ? 1 : -1);
    }
    lastScrollLeftRef.current = left;

    const nearest = Math.max(0, Math.min(2, Math.round(left / w)));
    if (nearest !== stepRef.current) {
      setStep(nearest);
    }

    if (scrollIdleTimerRef.current) {
      window.clearTimeout(scrollIdleTimerRef.current);
    }
    scrollIdleTimerRef.current = window.setTimeout(() => {
      updateTravelDir(0);
    }, 180);
  }, [updateTravelDir, viewportWidth, x]);

  useEffect(() => {
    return () => {
      if (scrollIdleTimerRef.current) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
    };
  }, []);

  // Optional desktop mouse drag-to-scroll (touch devices use native iOS/Android scroll-snap momentum)
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !pagerRef.current) return;
    mouseDragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: pagerRef.current.scrollLeft,
      moved: false,
    };
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const drag = mouseDragRef.current;
      const pager = pagerRef.current;
      if (!drag.active || !pager) return;
      const dx = e.clientX - drag.startX;
      if (Math.abs(dx) > 6) {
        drag.moved = true;
      }
      if (drag.moved) {
        pager.style.scrollSnapType = 'none';
        pager.scrollLeft = drag.startScrollLeft - dx;
      }
    };

    const onMouseUp = () => {
      const drag = mouseDragRef.current;
      const pager = pagerRef.current;
      if (!drag.active) return;
      drag.active = false;
      if (drag.moved && pager) {
        pager.style.scrollSnapType = '';
        const w = pager.clientWidth || viewportWidth || 390;
        const delta = pager.scrollLeft - drag.startScrollLeft;
        let target = Math.round(drag.startScrollLeft / w);
        if (delta > 44) target = Math.min(2, target + 1);
        else if (delta < -44) target = Math.max(0, target - 1);
        else target = Math.max(0, Math.min(2, Math.round(pager.scrollLeft / w)));
        animateToStep(target);
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [animateToStep, viewportWidth]);

  const handleAllowCamera = async () => {
    if (cameraState !== 'idle') return;
    setCameraState('requesting');
    setCameraError(null);

    const result = await requestCameraPermission();
    if (result.granted) {
      setCameraState('success');
      triggerHaptic('correct');
      // Tampilkan tombol sukses (lime + centang) ~600ms sebelum lanjut ke Langkah 2 (poin 2.2)
      window.setTimeout(() => {
        onFinishSlides({ cameraGranted: true });
      }, 620);
      return;
    }

    // Jika gagal: JANGAN pindah layar dan JANGAN tampilkan toast error -> buka bottom sheet ramah (poin 2.3)
    setCameraState('idle');
    setCameraError(result.error ?? null);
  };

  const handlePrimaryClick = () => {
    if (step === 0) {
      animateToStep(1);
    } else if (step === 1) {
      animateToStep(2);
    } else {
      handleAllowCamera();
    }
  };

  const ctaLabel =
    step === 0
      ? COPY.onboarding.slide1Cta
      : step === 1
      ? COPY.onboarding.slide2Cta
      : cameraState === 'success'
      ? COPY.onboarding.slide3CtaSuccess
      : cameraState === 'requesting'
      ? COPY.onboarding.slide3CtaLoading
      : COPY.onboarding.slide3Cta;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex flex-col justify-between bg-[#F7F6F2] overflow-hidden select-none"
    >
      {/* Subtle warm editorial paper / airbrush matte grain overlay */}
      <WarmPaperGrainOverlay />

      {/* Persistent shifting soft ambient gradient backdrop (GPU transform-only, zero layout shift) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          style={{ x: bgShiftX, opacity: bgWarmOpacity }}
          className="absolute -top-16 left-1/2 -ml-[160px] w-[320px] h-[320px] rounded-full transform-gpu"
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(253,231,214,0.85) 0%, rgba(247,246,241,0) 72%)',
            }}
          />
        </motion.div>
        <motion.div
          style={{ x: bgShiftX, opacity: bgLimeOpacity }}
          className="absolute top-16 left-1/2 -ml-[160px] w-[320px] h-[320px] rounded-full transform-gpu"
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(212,246,168,0.65) 0%, rgba(247,246,241,0) 72%)',
            }}
          />
        </motion.div>
        <motion.div
          style={{ x: bgShiftX, opacity: bgPastelOpacity }}
          className="absolute top-24 left-1/2 -ml-[160px] w-[320px] h-[320px] rounded-full transform-gpu"
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(215,204,255,0.58) 0%, rgba(247,246,241,0) 72%)',
            }}
          />
        </motion.div>
      </div>

      {/* Native Horizontal Scroll-Snap 3-Slide Pager (silky mobile swipe right/left up to Slide 3) */}
      <div className="relative z-10 flex-1 min-h-0 overflow-hidden">
        <div
          ref={pagerRef}
          data-testid="onboarding-pager"
          onScroll={handlePagerScroll}
          onMouseDown={handleMouseDown}
          style={{ WebkitOverflowScrolling: 'touch' }}
          className="flex h-full w-full overflow-x-auto overflow-y-hidden snap-x snap-mandatory overscroll-x-contain no-scrollbar touch-pan-x cursor-grab active:cursor-grabbing"
        >
          <div
            className={`w-full h-full shrink-0 snap-start snap-always ${
              step !== 0 && travelDir === 0 ? 'offscreen-paused' : ''
            }`}
          >
            <SlideOne
              index={0}
              progress={progress}
              width={viewportWidth}
              isActive={step === 0}
              travelDir={travelDir}
              reduced={reduced}
            />
          </div>
          <div
            className={`w-full h-full shrink-0 snap-start snap-always ${
              step !== 1 && travelDir === 0 ? 'offscreen-paused' : ''
            }`}
          >
            <SlideTwo
              index={1}
              progress={progress}
              width={viewportWidth}
              isActive={step === 1}
              travelDir={travelDir}
              reduced={reduced}
            />
          </div>
          <div
            className={`w-full h-full shrink-0 snap-start snap-always ${
              step !== 2 && travelDir === 0 ? 'offscreen-paused' : ''
            }`}
          >
            <SlideThree
              index={2}
              progress={progress}
              width={viewportWidth}
              isActive={step === 2}
              travelDir={travelDir}
              reduced={reduced}
            />
          </div>
        </div>
      </div>

      {/* Persistent Bottom Controls (dots + privacy note on slide 3 + CTA + Masuk/Nanti saja) */}
      <div className="relative z-20 shrink-0 px-6 pt-3 pb-[calc(18px+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#F7F6F2] via-[#F7F6F2]/95 to-transparent flex flex-col items-center">
        <div className="mb-3">
          <DotsIndicator total={3} activeIndex={step} onSelect={animateToStep} />
        </div>

        {/* Privacy note above CTA strictly on Slide 3 (>=12px caption) */}
        <AnimatePresence initial={false}>
          {step === 2 && (
            <motion.p
              key="privacy-line"
              initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0, marginBottom: 0 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, height: 'auto', marginBottom: 10 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0, marginBottom: 0 }}
              transition={reduced ? REDUCED_CROSSFADE : ELASTIC_SPRING}
              className="text-[12px] font-medium text-[#5A5E68] text-center leading-snug max-w-[316px] overflow-hidden"
            >
              {COPY.onboarding.slide3Privacy}
            </motion.p>
          )}
        </AnimatePresence>

        <PrimaryButton
          labelKey={`${step}-${cameraState}`}
          showArrow={step === 0}
          loading={cameraState === 'requesting'}
          stateVariant={cameraState === 'success' ? 'success' : 'default'}
          onClick={handlePrimaryClick}
        >
          {ctaLabel}
        </PrimaryButton>

        {/* Secondary slot below CTA (48px touch target) */}
        <div className="mt-1 min-h-[48px] flex items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            {step === 0 && (
              <motion.button
                key="masuk-btn"
                type="button"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={REDUCED_CROSSFADE}
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  triggerHaptic('tap');
                  setLoginOpen(true);
                }}
                className="min-h-[48px] px-6 text-[15.5px] font-medium text-[#5A5E68] hover:text-[#1C2333] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] rounded-full"
              >
                {COPY.onboarding.slide1Login}
              </motion.button>
            )}

            {step === 2 && (
              <motion.button
                key="nanti-btn"
                type="button"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={REDUCED_CROSSFADE}
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  triggerHaptic('tap');
                  onFinishSlides({ cameraGranted: false });
                }}
                className="min-h-[48px] px-6 text-[15px] font-medium text-[#5A5E68] hover:text-[#1C2333] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] rounded-full"
              >
                {COPY.onboarding.slide3Later}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Friendly Camera Permission Fallback Sheet (poin 2.3) */}
      <CameraPermissionSheet
        open={Boolean(cameraError)}
        errorInfo={cameraError}
        retrying={cameraState === 'requesting'}
        onRetry={handleAllowCamera}
        onContinueWithout={() => {
          setCameraError(null);
          onFinishSlides({ cameraGranted: false });
        }}
        onClose={() => setCameraError(null)}
      />

      {/* Masuk Bottom Sheet */}
      <LoginBottomSheet
        open={loginOpen}
        initialNickname={initialNickname}
        onClose={() => setLoginOpen(false)}
        onSubmit={(nickname) => {
          setLoginOpen(false);
          onQuickLogin(nickname);
        }}
      />
    </div>
  );
};
