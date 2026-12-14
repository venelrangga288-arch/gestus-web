import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { COPY, SYSTEM_META, type SignSystem } from '../data/copy';
import {
  getAIChallenges,
  type FingerName,
  type WristSample,
} from '../data/gestures';
import {
  createHandTracker,
  resolveFrameEvaluation,
  type HandTrackerAdapter,
  type HandTrackerFrame,
} from '../handTracking/registry';
import type { CameraErrorInfo } from '../utils/cameraPermission';
import { BUTTON_SPRING, triggerHaptic } from '../utils/motionTokens';
import type { EdgeFlashKind } from '../components/EdgeFlashOverlay';
import { SegmentProgress } from '../components/SegmentProgress';
import { CameraCard, type CameraStatus } from '../components/CameraCard';
import { FingerFeedbackBar } from '../components/FingerFeedbackBar';
import { Mascot } from '../components/Mascot';
import { SpeechBubble } from '../components/SpeechBubble';
import { PrimaryButton } from '../components/PrimaryButton';
import { Confetti } from '../components/Confetti';
import { Icon } from '../components/Icon';

interface AIPracticeScreenProps {
  system: SignSystem;
  cameraGranted: boolean;
  currentStreak: number;
  streakWillIncrease: boolean;
  onCameraGrantedChange: (granted: boolean) => void;
  onEdgeFlash: (kind: Exclude<EdgeFlashKind, null>) => void;
  onBack: () => void;
  onFinish: (xpEarned: number) => void;
}

/**
 * Layar Praktik AI yang terpisah penuh dari mesin deteksi tangan:
 * - Seluruh akses kamera & pelacakan jari dijalankan lewat `createHandTracker()` (src/handTracking/registry.ts)
 * - Siap tukar dengan mesin hand tracking kustom tanpa mengubah UI sama sekali
 * - Tetap menjaga state kosong "Kamera belum aktif", Mode Tanpa Kamera, bar 5 jari, dan maskot interaktif
 */
export const AIPracticeScreen: React.FC<AIPracticeScreenProps> = ({
  system,
  cameraGranted,
  currentStreak,
  streakWillIncrease,
  onCameraGrantedChange,
  onEdgeFlash,
  onBack,
  onFinish,
}) => {
  // Kurasi 5 tantangan seimbang per sesi (2 Pose Statis + 3 Gerak Dinamis Zeropro untuk BISINDO)
  const challenges = useMemo(() => {
    const all = getAIChallenges(system);
    if (system !== 'bisindo' || all.length <= 5) return all;
    const curatedIds = ['huruf-c', 'halo', 'tidak', 'terima-kasih', 'angka-5'];
    const picked = curatedIds
      .map((id) => all.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
    return picked.length >= 5 ? picked : all.slice(0, 5);
  }, [system]);
  const meta = SYSTEM_META[system];

  const [challengeIdx, setChallengeIdx] = useState(0);
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>(() =>
    cameraGranted ? 'loading' : 'inactive'
  );
  const [cameraError, setCameraError] = useState<CameraErrorInfo | null>(null);
  const [holdRatio, setHoldRatio] = useState(0);
  const [liveHint, setLiveHint] = useState<string>(challenges[0].shortHint);
  const [fingerMatch, setFingerMatch] = useState<Record<FingerName, boolean> | null>(null);
  const [handFocus, setHandFocus] = useState<{ x: number; y: number } | null>(null);
  const [matched, setMatched] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [cameraSessionId, setCameraSessionId] = useState(() => (cameraGranted ? 1 : 0));

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackerRef = useRef<HandTrackerAdapter | null>(null);

  const challengeIdxRef = useRef(challengeIdx);
  const matchedRef = useRef(matched);
  const holdStartRef = useRef<number | null>(null);
  const wristHistoryRef = useRef<WristSample[]>([]);
  const lastUiUpdateRef = useRef<number>(0);
  const onEdgeFlashRef = useRef(onEdgeFlash);
  const onCameraGrantedRef = useRef(onCameraGrantedChange);

  challengeIdxRef.current = challengeIdx;
  matchedRef.current = matched;
  onEdgeFlashRef.current = onEdgeFlash;
  onCameraGrantedRef.current = onCameraGrantedChange;

  const challenge = challenges[challengeIdx];

  useEffect(() => {
    setMatched(false);
    setHoldRatio(0);
    setFingerMatch(null);
    setLiveHint(challenges[challengeIdx].shortHint);
    holdStartRef.current = null;
    wristHistoryRef.current = [];
  }, [challengeIdx, challenges]);

  const stopActiveTracker = useCallback(() => {
    if (trackerRef.current) {
      trackerRef.current.stop();
      trackerRef.current = null;
    }
  }, []);

  // Jalankan adapter hand tracking aktif hanya saat sesi kamera diminta dan bukan layar hasil
  useEffect(() => {
    if (showResults || cameraSessionId === 0) {
      stopActiveTracker();
      return;
    }

    const videoEl = videoRef.current;
    const canvasEl = canvasRef.current;
    if (!videoEl || !canvasEl) return;

    let cancelled = false;
    const tracker = createHandTracker();
    trackerRef.current = tracker;

    const handleFrame = (frame: HandTrackerFrame) => {
      if (cancelled || matchedRef.current) return;

      const activeChallenge = challenges[challengeIdxRef.current];
      const primaryHand = frame.hands[0];

      if (primaryHand?.[0]) {
        wristHistoryRef.current.push({
          x: primaryHand[0].x,
          y: primaryHand[0].y,
          t: frame.timestampMs,
        });
        wristHistoryRef.current = wristHistoryRef.current.filter(
          (s) => frame.timestampMs - s.t <= 1600
        );
      }

      const { evaluation, handFocus: focus } = resolveFrameEvaluation(
        frame,
        activeChallenge.id,
        wristHistoryRef.current,
        system
      );

      if (!evaluation) {
        holdStartRef.current = null;
        if (frame.timestampMs - lastUiUpdateRef.current > 150) {
          lastUiUpdateRef.current = frame.timestampMs;
          setHoldRatio(0);
          setHandFocus(null);
          setFingerMatch(null);
          setLiveHint(activeChallenge.shortHint);
        }
        return;
      }

      if (evaluation.matched) {
        if (holdStartRef.current === null) {
          holdStartRef.current = frame.timestampMs;
        }
        const elapsed = frame.timestampMs - holdStartRef.current;
        const ratio = Math.min(1, elapsed / activeChallenge.holdDurationMs);

        if (ratio >= 1) {
          matchedRef.current = true;
          setHoldRatio(1);
          setFingerMatch(evaluation.fingerMatch);
          setHandFocus(focus);
          setMatched(true);
          setEarnedXp((xp) => xp + activeChallenge.xpReward);
          setCompletedCount((c) => c + 1);
          triggerHaptic('correct');
          onEdgeFlashRef.current('correct');
        } else if (frame.timestampMs - lastUiUpdateRef.current > 85) {
          lastUiUpdateRef.current = frame.timestampMs;
          setHoldRatio(ratio);
          setFingerMatch(evaluation.fingerMatch);
          setHandFocus(focus);
          setLiveHint(evaluation.feedback);
        }
      } else {
        holdStartRef.current = null;
        if (frame.timestampMs - lastUiUpdateRef.current > 140) {
          lastUiUpdateRef.current = frame.timestampMs;
          setHoldRatio(0);
          setFingerMatch(evaluation.fingerMatch);
          setHandFocus(focus);
          setLiveHint(evaluation.feedback);
        }
      }
    };

    tracker.start({
      videoEl,
      canvasEl,
      getChallengeId: () => challenges[challengeIdxRef.current].id,
      getSystem: () => system,
      onStatusChange: (status, err) => {
        if (cancelled) return;
        setCameraStatus(status);
        setCameraError(err ?? null);
        if (status !== 'active') {
          setHandFocus(null);
          setFingerMatch(null);
        }
      },
      onCameraGrantedChange: (granted) => {
        if (!cancelled) onCameraGrantedRef.current(granted);
      },
      onFrame: handleFrame,
    });

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopActiveTracker();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      tracker.stop();
      if (trackerRef.current === tracker) {
        trackerRef.current = null;
      }
    };
  }, [showResults, cameraSessionId, challenges, system, stopActiveTracker]);

  const handleActivateCamera = () => {
    setCameraSessionId((k) => k + 1);
  };

  const handleUseNoCameraMode = () => {
    stopActiveTracker();
    setCameraSessionId(0);
    setCameraStatus('fallback');
    setHandFocus(null);
  };

  const handleFallbackConfirm = () => {
    if (matched) return;
    setMatched(true);
    setHoldRatio(1);
    setFingerMatch({
      thumb: true,
      index: true,
      middle: true,
      ring: true,
      pinky: true,
    });
    setEarnedXp((xp) => xp + challenge.xpReward);
    setCompletedCount((c) => c + 1);
    onEdgeFlash('correct');
  };

  const handleNextChallenge = () => {
    if (challengeIdx + 1 >= challenges.length) {
      stopActiveTracker();
      if (streakWillIncrease) {
        triggerHaptic('streak');
        onEdgeFlash('streak');
      }
      setShowResults(true);
      return;
    }
    setChallengeIdx((i) => i + 1);
  };

  // ===================== RESULT SCREEN =====================
  if (showResults) {
    const displayStreak = streakWillIncrease ? currentStreak + 1 : currentStreak;

    return (
      <div className="relative w-full h-full flex flex-col justify-between px-6 pt-6 pb-[calc(22px+env(safe-area-inset-bottom))] bg-[#F7F6F1] overflow-hidden">
        <div className="relative flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col items-center justify-center text-center py-2">
          <div className="relative flex items-center justify-center mb-4">
            <Confetti mode="burst" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[200px] h-[200px] rounded-full anim-glow-opacity"
              style={{
                background:
                  'radial-gradient(circle, rgba(139,224,90,0.42) 0%, rgba(227,232,90,0.2) 55%, rgba(247,246,241,0) 75%)',
              }}
            />
            <Mascot
              variant="green"
              shape="orb"
              size={134}
              mood="cheer"
              showShadow
              santaHat={false}
              seed={61}
              ariaLabel="Maskot hijau merayakan selesai Praktik AI"
            />
          </div>

          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#1C2333]">
            {COPY.aiPractice.resultTitle}
          </h1>
          <p className="mt-2 text-[15px] text-[#4A4F5C] max-w-[280px]">
            Kamu berhasil meniru{' '}
            <strong className="font-bold text-[#1C2333]">
              {completedCount} dari {challenges.length}
            </strong>{' '}
            gerakan isyarat {meta.name}.
          </p>

          <div className="mt-6 w-full grid grid-cols-3 gap-2.5">
            <div className="rounded-[18px] bg-white border border-[#E7E5DE] p-3.5 flex flex-col items-center">
              <span className="text-[12px] font-medium text-[#666A73]">
                {COPY.aiPractice.resultSuccessLabel}
              </span>
              <span className="mt-1 text-[20px] font-extrabold text-[#1C2333] tabular-nums">
                {completedCount}/{challenges.length}
              </span>
            </div>

            <div className="rounded-[18px] bg-[#EAF9DF] border border-[#B7F06A] p-3.5 flex flex-col items-center">
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1F3A12]">
                <Icon name="xp" size={14} />
                {COPY.quiz.resultXpLabel}
              </span>
              <span className="mt-1 text-[20px] font-extrabold text-[#1F3A12] tabular-nums">
                +{earnedXp}
              </span>
            </div>

            <div className="rounded-[18px] bg-white border border-[#E7E5DE] p-3.5 flex flex-col items-center">
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#666A73]">
                <Icon name="streak" size={14} pulse />
                {COPY.quiz.resultStreakLabel}
              </span>
              <span className="mt-1 text-[20px] font-extrabold text-[#1C2333] tabular-nums">
                {displayStreak}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <PrimaryButton onClick={() => onFinish(earnedXp)}>
            {COPY.aiPractice.finishCta}
          </PrimaryButton>
        </div>
      </div>
    );
  }

  const ringRadius = 11;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - holdRatio);
  const mascotMood = matched
    ? 'cheer'
    : cameraStatus === 'active'
    ? 'think'
    : 'idle';

  return (
    <div className="w-full h-full flex flex-col justify-between bg-[#F7F6F1] overflow-hidden">
      {/* Header + 5-Segment Progress */}
      <div className="shrink-0 px-6 pt-2.5">
        <header className="relative h-[44px] flex items-center justify-between">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={BUTTON_SPRING}
            onClick={() => {
              triggerHaptic('tap');
              stopActiveTracker();
              onBack();
            }}
            aria-label={COPY.aiPractice.backAria}
            className="w-12 h-12 -ml-2.5 rounded-full flex items-center justify-center text-[#1C2333] hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
          >
            <Icon name="back" size={22} />
          </motion.button>

          <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold tracking-[-0.015em] text-[#1C2333] whitespace-nowrap">
            {COPY.aiPractice.title}
          </h1>

          <span className="text-[12.5px] font-medium text-[#666A73] tabular-nums whitespace-nowrap">
            {challengeIdx + 1}/{challenges.length}
          </span>
        </header>

        <div className="mt-1.5">
          <SegmentProgress total={challenges.length} filled={challengeIdx + 1} />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-6 pt-2.5 pb-1 flex flex-col items-center justify-between">
        <div className="w-full flex flex-col items-center shrink-0">
          <CameraCard
            status={cameraStatus}
            errorTitle={cameraError?.title}
            errorMessage={cameraError?.message}
            challenge={challenge}
            isMatched={matched}
            videoRef={videoRef}
            canvasRef={canvasRef}
            onActivateCamera={handleActivateCamera}
            onUseNoCameraMode={handleUseNoCameraMode}
            onFallbackConfirm={handleFallbackConfirm}
            className="compact-camera-box mx-auto shrink-0"
          />

          <FingerFeedbackBar
            fingerMatch={fingerMatch}
            active={cameraStatus === 'active' || matched}
          />
        </div>

        <div className="mt-2 flex flex-col items-center shrink-0">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.01em] mb-1 ${
              challenge.mode === 'dynamic'
                ? 'bg-[#E5F2FF] text-[#1D4ED8] border border-[#BFDBFE]'
                : 'bg-[#F1EFEA] text-[#525660] border border-black/[0.06]'
            }`}
          >
            {challenge.mode === 'dynamic' ? 'Gerak Dinamis • BISINDO' : 'Pose Statis'}
          </span>
          <h2
            data-testid="ai-challenge-title"
            className="text-[23px] sm:text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#1C2333] text-center"
          >
            {challenge.title}
          </h2>
        </div>

        <div className="relative my-auto py-1.5 flex items-center justify-center gap-3 w-full shrink-0">
          <div className="relative flex items-center justify-center shrink-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[94px] h-[94px] rounded-full anim-glow-opacity"
              style={{
                background:
                  'radial-gradient(circle, rgba(139,224,90,0.45) 0%, rgba(227,232,90,0.18) 60%, rgba(247,246,241,0) 78%)',
              }}
            />
            {matched && <Confetti mode="burst" />}
            <div className={matched ? 'anim-happy-jump' : ''}>
              <Mascot
                variant="green"
                shape="orb"
                size={74}
                mood={mascotMood}
                santaHat={false}
                handFocus={handFocus}
                searchingHand={cameraStatus === 'active' && !handFocus && !matched}
                seed={challengeIdx + 70}
                ariaLabel="Maskot hijau Praktik AI"
              />
            </div>
          </div>

          {matched ? (
            <SpeechBubble
              key={`matched-${challenge.id}`}
              tail="left"
              variant="accent"
              className="px-4 py-2 flex-col items-center text-center min-w-[104px]"
            >
              <span className="text-[15px] font-bold leading-tight">
                {COPY.aiPractice.matchedTitle}
              </span>
              <span className="text-[14px] font-semibold leading-tight mt-0.5 tabular-nums">
                +{challenge.xpReward} XP
              </span>
            </SpeechBubble>
          ) : (
            <SpeechBubble
              key={`hint-${challenge.id}`}
              tail="left"
              variant="soft"
              className="px-3.5 py-2 max-w-[196px] gap-2.5 text-left"
            >
              <div className="relative w-8 h-8 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 28 28" className="w-8 h-8 -rotate-90" aria-hidden="true">
                  <circle
                    cx="14"
                    cy="14"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(31,58,18,0.16)"
                    strokeWidth="3"
                  />
                  <circle
                    cx="14"
                    cy="14"
                    r={ringRadius}
                    fill="none"
                    stroke="#1F3A12"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    className="transition-[stroke-dashoffset] duration-100"
                  />
                </svg>
                <span className="absolute text-[11px] font-bold text-[#1F3A12] tabular-nums">
                  1d
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold leading-snug text-[#1F3A12]">
                  {liveHint}
                </p>
                <span className="block text-[12px] font-medium text-[#1F3A12]/80 mt-0.5">
                  {COPY.aiPractice.holdHint}
                </span>
              </div>
            </SpeechBubble>
          )}
        </div>
      </main>

      {/* Pinned Bottom CTA + Lewati */}
      <div className="shrink-0 px-6 pt-1 pb-[calc(14px+env(safe-area-inset-bottom))] flex flex-col items-center">
        <PrimaryButton
          labelKey={challengeIdx + 1 >= challenges.length ? 'ai-cta-finish' : 'ai-cta-next'}
          disabled={!matched}
          onClick={handleNextChallenge}
        >
          {challengeIdx + 1 >= challenges.length
            ? COPY.aiPractice.finishCta
            : COPY.aiPractice.nextCta}
        </PrimaryButton>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            handleNextChallenge();
          }}
          className="mt-1 min-h-[48px] px-5 text-[14px] font-medium text-[#5A5E68] hover:text-[#1C2333] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] rounded-full"
        >
          {COPY.aiPractice.skipBtn}
        </button>
      </div>
    </div>
  );
};
