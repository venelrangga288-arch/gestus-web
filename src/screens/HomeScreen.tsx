import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { COPY, SYSTEM_META } from '../data/copy';
import {
  getLearningNodes,
  getLearningUnits,
  type LearningNode,
  type LearningUnit,
} from '../data/lessons';
import {
  getActiveNodeId,
  isNodeCompleted,
  isNodeUnlocked,
  type UserProgress,
} from '../utils/progressLogic';
import {
  BUTTON_SPRING,
  ELASTIC_SPRING,
  REDUCED_CROSSFADE,
  isReducedMotionPreferred,
  triggerHaptic,
} from '../utils/motionTokens';
import { PillChip } from '../components/PillChip';
import { PathNode, type NodeStatus } from '../components/PathNode';
import { Wordmark } from '../components/Wordmark';
import { Icon } from '../components/Icon';
import { computeCenteredNodeScrollTop } from '../utils/scrollCenter';

interface HomeScreenProps {
  progress: UserProgress;
  newlyUnlockedNodeId: string | null;
  onOpenNode: (node: LearningNode) => void;
  onLockedTap: () => void;
  onOpenSystemSwitch: () => void;
}

/**
 * Layar Beranda jalur belajar zig-zag:
 * - Header: Wordmark GESTUS + sparkle beraksen sistem, subjudul dinamis, pil sistem kecil, XP & streak glossy
 * - Auto-scroll halus ke node aktif saat pertama dibuka + pil melayang "Lanjutkan" bila node aktif keluar layar
 * - Lencana "Kamera belum aktif" pada node Praktik AI jika kamera belum diaktifkan (poin 2.7)
 */
export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  newlyUnlockedNodeId,
  onOpenNode,
  onLockedTap,
  onOpenSystemSwitch,
}) => {
  const units = useMemo(() => getLearningUnits(progress.system), [progress.system]);
  const nodes = useMemo(() => getLearningNodes(progress.system), [progress.system]);
  const meta = SYSTEM_META[progress.system];
  const activeNodeId = getActiveNodeId(progress);
  const reduced = isReducedMotionPreferred();

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const activeNodeRef = useRef<HTMLDivElement | null>(null);
  const [activeOffscreen, setActiveOffscreen] = useState(false);

  // Bounce subtle indicator when XP or streak changes
  const prevXpRef = useRef(progress.xp);
  const prevStreakRef = useRef(progress.streak);
  const [xpBounce, setXpBounce] = useState(false);
  const [streakBounce, setStreakBounce] = useState(false);

  useEffect(() => {
    if (progress.xp !== prevXpRef.current) {
      prevXpRef.current = progress.xp;
      setXpBounce(true);
      const t = window.setTimeout(() => setXpBounce(false), 450);
      return () => window.clearTimeout(t);
    }
  }, [progress.xp]);

  useEffect(() => {
    if (progress.streak !== prevStreakRef.current) {
      prevStreakRef.current = progress.streak;
      setStreakBounce(true);
      const t = window.setTimeout(() => setStreakBounce(false), 450);
      return () => window.clearTimeout(t);
    }
  }, [progress.streak]);

  const alignActiveNodeInSafeBand = useCallback(
    (mode: 'initial' | 'center', behavior: ScrollBehavior) => {
      const scrollEl = scrollRef.current;
      const nodeEl = activeNodeRef.current;
      if (!scrollEl || !nodeEl) return;

      const scrollRect = scrollEl.getBoundingClientRect();
      const nodeRect = nodeEl.getBoundingClientRect();
      const navEl = document.querySelector<HTMLElement>('[data-testid="floating-bottom-nav"]');
      const navOverlap = navEl
        ? Math.max(80, Math.round(scrollRect.bottom - navEl.getBoundingClientRect().top))
        : 80;

      // Measure top Unit banner clearance when active node sits inside Unit 1 and fits below it
      const topClearance = 16;
      const bottomClearance = navOverlap + 20;

      const nodeTopInContent = nodeRect.top - scrollRect.top + scrollEl.scrollTop;
      const targetScrollTop = computeCenteredNodeScrollTop({
        nodeTop: nodeTopInContent,
        nodeHeight: nodeRect.height,
        containerHeight: scrollEl.clientHeight,
        topClearance,
        bottomClearance,
        maxScrollTop: scrollEl.scrollHeight - scrollEl.clientHeight,
        currentScrollTop: scrollEl.scrollTop,
        mode,
      });

      if (targetScrollTop !== null && Math.abs(targetScrollTop - scrollEl.scrollTop) > 1) {
        scrollEl.scrollTo({
          top: targetScrollTop,
          behavior,
        });
      }
    },
    []
  );

  // On arrival (and when active node or system changes), ensure active node & its label card are unobstructed between header/banner and bottom nav
  useEffect(() => {
    let cancelled = false;
    let raf2 = 0;
    const runAlign = () => {
      if (!cancelled) {
        alignActiveNodeInSafeBand('initial', 'auto');
      }
    };
    const raf1 = requestAnimationFrame(() => {
      runAlign();
      raf2 = requestAnimationFrame(runAlign);
    });
    const fontsReady = typeof document !== 'undefined' ? document.fonts?.ready : undefined;
    fontsReady?.then(runAlign).catch(() => {});
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [activeNodeId, nodes, progress.system, alignActiveNodeInSafeBand]);

  // Observe whether active node is visible inside the unobstructed area between top header and floating nav
  useEffect(() => {
    const root = scrollRef.current;
    const target = activeNodeRef.current;
    if (!root || !target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setActiveOffscreen(!entry.isIntersecting);
      },
      { root, rootMargin: '-12px 0px -96px 0px', threshold: 0.2 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [activeNodeId, progress.system]);

  const getNodeStatus = (node: LearningNode): NodeStatus => {
    if (isNodeCompleted(progress, node.id)) return 'completed';
    if (node.id === activeNodeId) return 'active';
    if (isNodeUnlocked(progress, node.id)) return 'unlocked';
    return 'locked';
  };

  const handleNodeSelect = useCallback(
    (node: LearningNode, status: NodeStatus) => {
      if (status === 'locked') {
        onLockedTap();
        return;
      }
      onOpenNode(node);
    },
    [onLockedTap, onOpenNode]
  );

  const scrollToActiveNode = () => {
    triggerHaptic('tap');
    alignActiveNodeInSafeBand('center', reduced ? 'auto' : 'smooth');
  };

  const isSibi = progress.system === 'sibi';

  const buildConnectorPaths = (unitNodes: LearningNode[], hasExpandedActive: boolean) => {
    const stepY = hasExpandedActive ? 236 : 202;
    const baseY = 66;
    const paths: string[] = [];
    for (let i = 0; i < unitNodes.length - 1; i += 1) {
      const fromLeft = unitNodes[i].align === 'left';
      const toLeft = unitNodes[i + 1].align === 'left';
      const x1 = fromLeft ? 102 : 242;
      const x2 = toLeft ? 102 : 242;
      const extraFrom = hasExpandedActive && i >= 2 ? 22 : 0;
      const extraTo = hasExpandedActive && i + 1 >= 2 ? 22 : 0;
      const y1 = baseY + i * stepY + extraFrom;
      const y2 = baseY + (i + 1) * stepY + extraTo;
      const dir = x2 >= x1 ? 1 : -1;
      const cx1 = x1 + dir * 78;
      const cy1 = y1 + 12;
      const cx2 = x2 - dir * 10;
      const cy2 = y2 - 84;
      paths.push(`M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`);
    }
    const svgHeight = baseY + Math.max(0, unitNodes.length - 1) * stepY + (hasExpandedActive ? 140 : 110);
    return { paths, svgHeight };
  };

  const renderUnitSection = (unit: LearningUnit, unitIndex: number) => {
    const unitTotal = unit.nodes.length;
    const unitCompleted = unit.nodes.filter((n) => isNodeCompleted(progress, n.id)).length;
    const unitProgressRatio = unitTotal > 0 ? unitCompleted / unitTotal : 0;
    const unitProgressPercent = Math.max(0, Math.min(100, Math.round(unitProgressRatio * 100)));
    const unitHasActive = unit.nodes.some((n) => n.id === activeNodeId);
    const { paths, svgHeight } = buildConnectorPaths(unit.nodes, unitHasActive);
    const baseSeedOffset = unitIndex * 10;

    return (
      <div
        key={`${progress.system}-${unit.id}`}
        data-testid={`unit-section-${unit.id}`}
        className={unitIndex === 0 ? '' : 'mt-10 unit-section-virtual'}
      >
        {/* Unit Progress Bar Card */}
        <section
          aria-label={`Progres ${unit.eyebrow}`}
          data-testid={unitIndex === 0 ? 'unit-progress-card' : `unit-progress-card-${unit.id}`}
          className="relative mx-4 mt-3 mb-5 rounded-[20px] px-4 py-3.5 bg-gradient-to-r from-[#FDFCFA] via-[#FDF9F5] to-[#FBF0E7] border border-black/[0.05] shadow-[0_6px_20px_rgba(23,23,26,0.04)]"
        >
          {/* Lapisan salju tipis di tepi atas kartu Unit */}
          <svg
            aria-hidden="true"
            viewBox="0 0 280 14"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -top-[4px] left-5 right-12 h-[10px] w-[calc(100%-68px)] overflow-visible"
          >
            <path
              d="M 2,8 C 22,2 48,3 72,7 C 98,2 128,1 156,7 C 186,2 218,3 246,7 C 260,4 270,5 278,8 C 268,10 250,9 234,9 C 226,9 222,12 216,11 C 210,10 206,8 196,8 C 174,8 156,9 138,9 C 128,9 124,12 118,11 C 112,10 108,8 96,8 C 72,8 52,9 32,9 C 20,9 10,10 2,8 Z"
              fill="#FFFFFF"
              stroke="rgba(164, 206, 246, 0.65)"
              strokeWidth="1"
            />
          </svg>

          {/* Ornamen daun holly + berry merah Natal di pojok kanan atas banner */}
          <svg
            aria-hidden="true"
            viewBox="0 0 36 32"
            className="pointer-events-none absolute -top-2 -right-1.5 w-8 h-7 overflow-visible"
          >
            <path
              d="M 18,14 C 12,8 5,9 2,14 C 7,17 11,20 18,17 Z"
              fill="#2F9E66"
              stroke="#1F7A4D"
              strokeWidth="0.9"
            />
            <path
              d="M 19,14 C 24,5 31,5 34,11 C 29,15 26,18 19,16 Z"
              fill="#38B275"
              stroke="#1F7A4D"
              strokeWidth="0.9"
            />
            <circle cx="17" cy="14" r="2.8" fill="#E5484D" />
            <circle cx="21.5" cy="16.5" r="2.5" fill="#D9383D" />
            <circle cx="16.5" cy="18.2" r="2.3" fill="#F25C61" />
          </svg>
          <div className="text-[10px] font-semibold tracking-[0.08em] uppercase text-[#8C877E] leading-none">
            {unit.eyebrow}
          </div>
          <h2 className="text-[16px] font-bold tracking-[-0.02em] text-[#18181B] mt-0.5 leading-snug">
            {unit.title}
          </h2>

          {/* Stepped Dynamic Progress Bar */}
          <div className="mt-3 flex items-center gap-3">
            <div
              role="progressbar"
              aria-valuenow={unitCompleted}
              aria-valuemin={0}
              aria-valuemax={unitTotal}
              aria-label={`${unitCompleted} dari ${unitTotal} pelajaran selesai`}
              className="relative flex-1 h-[6px] rounded-full bg-[#E8E4DC] flex items-center"
            >
              {/* Dynamic dark fill bar */}
              <div
                className="h-full rounded-full bg-[#18181B] transition-all duration-500 ease-out"
                style={{ width: `${unitProgressPercent}%` }}
              />

              {/* Milestone dots along track corresponding to lesson count */}
              {unitTotal > 1 &&
                Array.from({ length: unitTotal - 1 }).map((_, idx) => {
                  const pct = ((idx + 1) / unitTotal) * 100;
                  const covered = pct < unitProgressPercent;
                  const isCurrentTip = Math.abs(pct - unitProgressPercent) < 0.5;
                  if (isCurrentTip) return null;
                  return (
                    <span
                      key={idx}
                      aria-hidden="true"
                      style={{ left: `${pct}%` }}
                      className={`pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full ${
                        covered ? 'bg-white/45' : 'bg-black/15'
                      }`}
                    />
                  );
                })}

              {/* Active progress tip indicator dot */}
              <span
                aria-hidden="true"
                style={{
                  left: `${Math.max(2, Math.min(98, unitProgressPercent))}%`,
                }}
                className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#18181B] ring-2 ring-[#FDF9F5] shadow-sm transition-all duration-500 ease-out"
              />
            </div>

            <span
              data-testid={
                unitIndex === 0 ? 'unit-progress-counter' : `unit-progress-counter-${unit.id}`
              }
              className="text-[12px] font-semibold tabular-nums text-[#716E68] shrink-0"
            >
              {unitCompleted}/{unitTotal}
            </span>
          </div>
        </section>

        <div className="px-4 min-[390px]:px-5">
          <div className="relative mx-auto w-full max-w-[344px] pb-4">
            {/* Curved Dashed Connector Path between all zig-zag nodes in this unit */}
            <svg
              viewBox={`0 0 344 ${svgHeight}`}
              className="pointer-events-none absolute top-0 inset-x-0 w-full h-full"
              preserveAspectRatio="xMidYMin slice"
              aria-hidden="true"
            >
              {paths.map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  fill="none"
                  stroke="#CBC9C2"
                  strokeWidth="3"
                  strokeDasharray="6 9"
                  strokeLinecap="round"
                />
              ))}
            </svg>

            {/* Zig-Zag Learning Nodes */}
            <div className="relative z-10 flex flex-col">
              {unit.nodes.map((node, index) => {
                const status = getNodeStatus(node);
                const isLeft = node.align === 'left';
                const isActiveNode = node.id === activeNodeId;

                const topSpacing =
                  index === 0 ? 'mt-0' : index === 1 ? 'mt-5' : 'mt-7';

                return (
                  <div
                    key={`${progress.system}-${node.id}`}
                    ref={isActiveNode ? activeNodeRef : undefined}
                    data-testid={isActiveNode ? 'active-path-node' : `path-node-${node.id}`}
                    className={`flex w-full ${topSpacing} ${
                      isLeft ? 'justify-start pl-2' : 'justify-end pr-2'
                    }`}
                  >
                    <PathNode
                      node={node}
                      status={status}
                      system={progress.system}
                      seedIndex={baseSeedOffset + index}
                      unitProgressRatio={unitProgressRatio}
                      justUnlocked={newlyUnlockedNodeId === node.id}
                      cameraInactiveBadge={!progress.cameraGranted}
                      onSelect={handleNodeSelect}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex-1 min-h-0 flex flex-col bg-[#F7F6F1] overflow-hidden">
      {/* Sticky Top Header (24px below safe-area, balanced at 360px width) */}
      <header className="shrink-0 px-4 min-[390px]:px-5 pt-[calc(24px+env(safe-area-inset-top))] pb-3.5 border-b border-[#EAE8DF] flex flex-col bg-[#F7F6F1]/96 backdrop-blur-sm z-20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-[390px]:gap-2 min-w-0">
            <h1 className="shrink-0">
              <Wordmark size="header" showSparkle systemAccent={progress.system} />
            </h1>

            {/* Small system pill using accent color (poin 4.5 & 4.6) */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BUTTON_SPRING}
              onClick={() => {
                triggerHaptic('tap');
                onOpenSystemSwitch();
              }}
              data-testid="home-system-pill"
              aria-label={`Sistem isyarat aktif ${meta.name}, ketuk untuk ganti di profil`}
              className="shrink-0 inline-flex items-center rounded-full px-2 min-[390px]:px-2.5 py-1 text-[11px] font-bold tracking-[0.02em] leading-none border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
              style={{
                backgroundColor: isSibi ? '#E8F3FF' : '#FFF0E4',
                borderColor: isSibi ? '#B9DBFF' : '#FFD4B4',
                color: isSibi ? '#17549C' : '#9E4212',
              }}
            >
              {meta.name}
            </motion.button>
          </div>

          {/* XP & Streak Pills (36px height) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <motion.div
              animate={xpBounce && !reduced ? { scale: [1, 1.14, 1] } : { scale: 1 }}
              transition={
                xpBounce && !reduced
                  ? { type: 'tween', duration: 0.42, times: [0, 0.4, 1], ease: 'easeOut' }
                  : ELASTIC_SPRING
              }
            >
              <PillChip variant="white" className="h-[36px] px-2.5 min-[390px]:px-3 text-[13px]">
                <Icon name="xp" size={16} />
                <span data-testid="xp-pill" className="tabular-nums font-bold">
                  {progress.xp} XP
                </span>
              </PillChip>
            </motion.div>

            <motion.div
              animate={streakBounce && !reduced ? { scale: [1, 1.16, 1] } : { scale: 1 }}
              transition={
                streakBounce && !reduced
                  ? { type: 'tween', duration: 0.42, times: [0, 0.4, 1], ease: 'easeOut' }
                  : ELASTIC_SPRING
              }
            >
              <PillChip variant="white" className="h-[36px] px-2.5 min-[390px]:px-3 text-[13px]">
                <Icon name="streak" size={16} pulse />
                <span data-testid="streak-pill" className="tabular-nums font-bold">
                  {progress.streak}
                </span>
              </PillChip>
            </motion.div>
          </div>
        </div>

        <p
          data-testid="home-greeting-subtitle"
          className="mt-1.5 text-[14px] font-normal text-[#5A5E68] leading-snug"
        >
          {progress.nickname && progress.nickname !== COPY.brand.defaultNickname
            ? `Halo ${progress.nickname}, ${meta.homeSubtitle.charAt(0).toLowerCase()}${meta.homeSubtitle.slice(1)}`
            : meta.homeSubtitle}
        </p>
      </header>

      {/* Vertical Scrollable Unit 1-5 Progress Cards + Zig-Zag Paths (bottom padding clears floating nav + Lanjutkan pill + 24px breathing room) */}
      <main
        ref={scrollRef}
        data-testid="home-scroll-area"
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-[calc(156px+env(safe-area-inset-bottom))]"
      >
        {units.map((unit, unitIndex) => renderUnitSection(unit, unitIndex))}
      </main>

      {/* Floating "Lanjutkan" pill positioned exactly 12px above floating nav (16px + 64px + 12px = 92px) */}
      <AnimatePresence>
        {activeOffscreen && (
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.94 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.94 }}
            transition={reduced ? REDUCED_CROSSFADE : BUTTON_SPRING}
            data-testid="floating-continue-wrap"
            className="pointer-events-none absolute bottom-[calc(92px+env(safe-area-inset-bottom))] inset-x-0 z-[45] flex justify-center"
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BUTTON_SPRING}
              onClick={scrollToActiveNode}
              data-testid="floating-continue-btn"
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A] text-white px-4 py-2.5 text-[13.5px] font-semibold shadow-[0_12px_26px_-8px_rgba(10,10,10,0.45)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
            >
              <Icon name="play" size={14} color="#B7F06A" active />
              <span>{COPY.home.floatingContinue}</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
