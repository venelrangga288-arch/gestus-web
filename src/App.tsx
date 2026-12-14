import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { COPY, SYSTEM_META, type SignSystem } from './data/copy';
import { getLearningNodes, type LearningNode } from './data/lessons';
import { useProgress } from './hooks/useProgress';
import { getTodayDateString } from './utils/progressLogic';
import {
  PAGE_EXIT_TRANSITION,
  PAGE_SPRING,
  REDUCED_CROSSFADE,
  isReducedMotionPreferred,
  triggerHaptic,
} from './utils/motionTokens';
import { isBgmMuted, setBgmMuted, setBgmScreenActive } from './utils/bgmPlayer';
import { MobileFrame } from './components/MobileFrame';
import { BottomNav, type NavTab } from './components/BottomNav';
import { Toast, type ToastData } from './components/Toast';
import { EdgeFlashOverlay, type EdgeFlashKind } from './components/EdgeFlashOverlay';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { SelectSystemScreen } from './screens/SelectSystemScreen';
import { UsernameStep } from './components/UsernameStep';
import { WelcomeSystemScreen } from './screens/WelcomeSystemScreen';
import { HomeScreen } from './screens/HomeScreen';
import { PracticeTabScreen } from './screens/PracticeTabScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { QuizScreen } from './screens/QuizScreen';
import { CompareScreen } from './screens/CompareScreen';

// Keep only the heavy MediaPipe AI camera screen lazy-loaded so tab & quiz switches never suspend or flash
const AIPracticeScreen = lazy(() =>
  import('./screens/AIPracticeScreen').then((m) => ({ default: m.AIPracticeScreen }))
);

type ActiveView =
  | { type: 'onboarding-slides' }
  | { type: 'select-system' }
  | { type: 'username-step' }
  | { type: 'welcome-system' }
  | { type: 'main'; tab: NavTab }
  | { type: 'quiz'; node: LearningNode }
  | { type: 'ai-practice'; nodeId?: string }
  | { type: 'compare' };

function shouldAutostartMain(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1';
  } catch {
    return false;
  }
}

function getViewKey(view: ActiveView): string {
  if (view.type === 'quiz') return `quiz-${view.node.id}`;
  return view.type;
}

const pushVariants = {
  enter: (ctx: { dir: number; reduced: boolean }) =>
    ctx.reduced
      ? { opacity: 0, x: 0 }
      : ctx.dir >= 0
      ? { x: '100%', opacity: 1, zIndex: 20 }
      : { x: '-28%', opacity: 1, zIndex: 10 },
  center: {
    x: '0%',
    opacity: 1,
    zIndex: 15,
  },
  exit: (ctx: { dir: number; reduced: boolean }) =>
    ctx.reduced
      ? { opacity: 0, x: 0 }
      : ctx.dir >= 0
      ? { x: '-28%', opacity: 1, zIndex: 10 }
      : { x: '100%', opacity: 1, zIndex: 20 },
};

export default function App() {
  const {
    progress,
    setNickname,
    setSignSystem,
    setCameraGranted,
    setReducedMotion,
    finishOnboarding,
    recordSession,
    resetProgress,
  } = useProgress();

  const [view, setView] = useState<ActiveView>(() => {
    if (progress.onboardingComplete || shouldAutostartMain()) {
      return { type: 'main', tab: 'belajar' };
    }
    return { type: 'onboarding-slides' };
  });

  const [navDir, setNavDir] = useState<number>(1);
  const [onboardingCameraGranted, setOnboardingCameraGranted] = useState<boolean>(
    progress.cameraGranted
  );
  const [toast, setToast] = useState<ToastData | null>(null);
  const [edgeFlash, setEdgeFlash] = useState<{
    id: number;
    kind: Exclude<EdgeFlashKind, null>;
  } | null>(null);
  const [newlyUnlockedNodeId, setNewlyUnlockedNodeId] = useState<string | null>(null);
  const [bgmMuted, setBgmMutedState] = useState<boolean>(() => isBgmMuted());

  const isPracticeView = view.type === 'quiz' || view.type === 'ai-practice';

  useEffect(() => {
    setBgmScreenActive(!isPracticeView);
  }, [isPracticeView]);

  const handleToggleBgm = useCallback(() => {
    triggerHaptic('tap');
    setBgmMutedState((prev) => {
      const next = !prev;
      setBgmMuted(next);
      return next;
    });
  }, []);

  const toastTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(0);
  const flashIdRef = useRef(0);

  const navigateTo = useCallback((next: ActiveView, dir: 1 | -1 = 1) => {
    setNavDir(dir);
    setView(next);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, options?: { actionLabel?: string; onAction?: () => void }) => {
      const clamped = message.trim().slice(0, 60);
      if (!clamped) return;

      toastIdRef.current += 1;
      const hasAction = Boolean(options?.actionLabel && options?.onAction);
      const durationMs = hasAction ? 3200 : 2400;

      setToast({
        id: toastIdRef.current,
        message: clamped,
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      });

      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, durationMs);
    },
    []
  );

  const triggerEdgeFlash = useCallback((kind: Exclude<EdgeFlashKind, null>) => {
    flashIdRef.current += 1;
    setEdgeFlash({ id: flashIdRef.current, kind });
    if (flashTimerRef.current) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setEdgeFlash(null);
      flashTimerRef.current = null;
    }, 560);
  }, []);

  // Pause CSS animations when browser tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      document.body.classList.toggle('animations-paused', document.hidden);
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      document.body.classList.remove('animations-paused');
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const streakWillIncreaseToday = progress.lastSessionDate !== getTodayDateString();
  const reduced = progress.reducedMotion || isReducedMotionPreferred();
  const transitionCtx = { dir: navDir, reduced };

  const handleOpenNode = useCallback(
    (node: LearningNode) => {
      dismissToast();
      if (node.type === 'ai-practice') {
        navigateTo({ type: 'ai-practice', nodeId: node.id }, 1);
      } else {
        navigateTo({ type: 'quiz', node }, 1);
      }
    },
    [dismissToast, navigateTo]
  );

  const handleLockedTap = useCallback(() => {
    showToast(COPY.home.lockedToast);
  }, [showToast]);

  const handleTabChange = useCallback((tab: NavTab) => {
    setView({ type: 'main', tab });
  }, []);

  const handleOpenSystemSwitch = useCallback(() => {
    setView({ type: 'main', tab: 'profil' });
  }, []);

  const handleSessionFinished = (nodeId: string, xpEarned: number) => {
    const res = recordSession(nodeId, xpEarned);
    navigateTo({ type: 'main', tab: 'belajar' }, -1);

    if (res.newlyUnlockedNodeId) {
      setNewlyUnlockedNodeId(res.newlyUnlockedNodeId);
      const nodes = getLearningNodes(progress.system);
      const unlockedNode = nodes.find((n) => n.id === res.newlyUnlockedNodeId);
      if (unlockedNode) {
        showToast(COPY.home.unlockedToast(unlockedNode.title));
      }
      window.setTimeout(() => setNewlyUnlockedNodeId(null), 2200);
    }
  };

  const handleStartQuickQuiz = () => {
    const nodes = getLearningNodes(progress.system);
    const target =
      nodes.find(
        (n) =>
          n.type === 'quiz' &&
          progress.unlockedNodes.includes(n.id) &&
          !progress.completedNodes.includes(n.id)
      ) ?? nodes[0];
    navigateTo({ type: 'quiz', node: target }, 1);
  };

  const handleSwitchSystemFromProfile = (nextSystem: SignSystem) => {
    setSignSystem(nextSystem);
    navigateTo({ type: 'main', tab: 'belajar' }, -1);
    showToast(COPY.profile.systemSwitchedToast(SYSTEM_META[nextSystem].name));
  };

  const viewKey = getViewKey(view);

  return (
    <MobileFrame hideFestiveOverlay={isPracticeView}>
      <Toast toast={toast} onDismiss={dismissToast} />
      <EdgeFlashOverlay flash={edgeFlash} />

      {/* Overlapping Push Transition Stage (Zero Black/Blank Frames — solid #F7F6F1 on every layer) */}
      <div
        className="relative flex-1 min-h-0 overflow-hidden bg-[#F7F6F1]"
        style={{ backgroundColor: '#F7F6F1' }}
      >
        <AnimatePresence initial={false} custom={transitionCtx}>
          <motion.div
            key={viewKey}
            custom={transitionCtx}
            variants={pushVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              reduced
                ? REDUCED_CROSSFADE
                : {
                    x: PAGE_SPRING,
                    opacity: PAGE_EXIT_TRANSITION,
                  }
            }
            style={{ backgroundColor: '#F7F6F1' }}
            className={`absolute inset-0 flex flex-col bg-[#F7F6F1] transform-gpu backface-hidden ${
              !reduced && navDir >= 0
                ? 'shadow-[-12px_0_28px_-10px_rgba(28,35,51,0.16)]'
                : ''
            }`}
          >
            {view.type === 'onboarding-slides' && (
              <OnboardingScreen
                initialNickname={progress.nickname}
                onFinishSlides={({ cameraGranted }) => {
                  setOnboardingCameraGranted(cameraGranted);
                  setCameraGranted(cameraGranted);
                  navigateTo({ type: 'select-system' }, 1);
                }}
                onQuickLogin={(nickname) => {
                  finishOnboarding({ nickname });
                  navigateTo({ type: 'main', tab: 'belajar' }, 1);
                }}
              />
            )}

            {view.type === 'select-system' && (
              <SelectSystemScreen
                selectedSystem={progress.system}
                onSelectSystem={(sys) => setSignSystem(sys)}
                onBack={() => navigateTo({ type: 'onboarding-slides' }, -1)}
                onContinue={() => navigateTo({ type: 'username-step' }, 1)}
              />
            )}

            {view.type === 'username-step' && (
              <UsernameStep
                initialName={progress.nickname}
                onComplete={(username) => {
                  finishOnboarding({
                    nickname: username,
                    system: progress.system,
                    cameraGranted: onboardingCameraGranted,
                  });
                  navigateTo({ type: 'main', tab: 'belajar' }, 1);
                }}
              />
            )}

            {view.type === 'welcome-system' && (
              <WelcomeSystemScreen
                system={progress.system}
                onBack={() => navigateTo({ type: 'select-system' }, -1)}
                onStartLearning={() => {
                  // Tidak menampilkan toast saat pertama tiba di Beranda (poin 2.7)
                  finishOnboarding({
                    system: progress.system,
                    cameraGranted: onboardingCameraGranted,
                  });
                  navigateTo({ type: 'main', tab: 'belajar' }, 1);
                }}
              />
            )}

            {view.type === 'main' && (
              <>
                <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-[#F7F6F1]">
                  {view.tab === 'belajar' && (
                    <HomeScreen
                      progress={progress}
                      newlyUnlockedNodeId={newlyUnlockedNodeId}
                      onOpenNode={handleOpenNode}
                      onLockedTap={handleLockedTap}
                      onOpenSystemSwitch={handleOpenSystemSwitch}
                    />
                  )}

                  {view.tab === 'latihan' && (
                    <PracticeTabScreen
                      system={progress.system}
                      onStartQuiz={handleStartQuickQuiz}
                      onStartAIPractice={() => navigateTo({ type: 'ai-practice' }, 1)}
                      onOpenCompare={() => navigateTo({ type: 'compare' }, 1)}
                    />
                  )}

                  {view.tab === 'profil' && (
                    <ProfileScreen
                      progress={progress}
                      onUpdateNickname={(name) => {
                        setNickname(name);
                        showToast(COPY.profile.nicknameSavedToast);
                      }}
                      onSwitchSystem={handleSwitchSystemFromProfile}
                      onToggleReducedMotion={setReducedMotion}
                      onResetProgress={() => {
                        resetProgress();
                        showToast(COPY.profile.resetDoneToast);
                      }}
                    />
                  )}
                </div>

                <BottomNav
                  activeTab={view.tab}
                  onChange={handleTabChange}
                />
              </>
            )}

            {view.type === 'quiz' && (
              <QuizScreen
                node={view.node}
                system={progress.system}
                currentStreak={progress.streak}
                streakWillIncrease={streakWillIncreaseToday}
                onBack={() => navigateTo({ type: 'main', tab: 'belajar' }, -1)}
                onEdgeFlash={triggerEdgeFlash}
                onFinish={(nodeId, xp) => handleSessionFinished(nodeId, xp)}
              />
            )}

            {view.type === 'ai-practice' && (
              <Suspense fallback={<div className="flex-1 w-full h-full bg-[#F7F6F1]" />}>
                <AIPracticeScreen
                  system={progress.system}
                  cameraGranted={progress.cameraGranted}
                  currentStreak={progress.streak}
                  streakWillIncrease={streakWillIncreaseToday}
                  onCameraGrantedChange={setCameraGranted}
                  onEdgeFlash={triggerEdgeFlash}
                  onBack={() => navigateTo({ type: 'main', tab: 'belajar' }, -1)}
                  onFinish={(xp) => handleSessionFinished(view.nodeId ?? 'praktik-ai', xp)}
                />
              </Suspense>
            )}

            {view.type === 'compare' && (
              <CompareScreen
                onBack={() => navigateTo({ type: 'main', tab: 'latihan' }, -1)}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Tombol toggle backsound Natal (otomatis tersembunyi & fade-out saat Kuis / Praktik AI) */}
        {!isPracticeView && (
          <button
            type="button"
            onClick={handleToggleBgm}
            aria-label={bgmMuted ? 'Nyalakan musik latar Natal' : 'Matikan musik latar Natal'}
            title={bgmMuted ? 'Nyalakan musik latar' : 'Matikan musik latar'}
            data-testid="bgm-toggle-btn"
            className={`absolute ${
              view.type === 'main'
                ? 'bottom-[calc(92px+env(safe-area-inset-bottom))] left-4'
                : 'top-[calc(14px+env(safe-area-inset-top))] left-4'
            } z-[56] w-9 h-9 rounded-full bg-white/85 backdrop-blur-md border border-black/[0.07] shadow-[0_4px_14px_rgba(24,24,27,0.08)] flex items-center justify-center text-[#18181B] hover:bg-white active:scale-95 transition-all cursor-pointer`}
          >
            {bgmMuted ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 text-[#78756E]"
                aria-hidden="true"
              >
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
                <line x1="2" y1="2" x2="22" y2="22" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 text-[#18181B]"
                aria-hidden="true"
              >
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
    </MobileFrame>
  );
}
