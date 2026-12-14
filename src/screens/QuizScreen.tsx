import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { COPY, SYSTEM_META, type SignSystem } from '../data/copy';
import {
  calculateQuizReward,
  generateQuizQuestions,
  type LearningNode,
  type QuizQuestion,
} from '../data/lessons';
import {
  BUTTON_SPRING,
  triggerHaptic,
} from '../utils/motionTokens';
import type { EdgeFlashKind } from '../components/EdgeFlashOverlay';
import { SegmentProgress } from '../components/SegmentProgress';
import { Mascot } from '../components/Mascot';
import { VideoCard } from '../components/VideoCard';
import { AnswerOption, type AnswerOptionState } from '../components/AnswerOption';
import { PrimaryButton } from '../components/PrimaryButton';
import { Confetti } from '../components/Confetti';
import { Icon } from '../components/Icon';

interface QuizScreenProps {
  node: LearningNode;
  system: SignSystem;
  currentStreak: number;
  streakWillIncrease: boolean;
  onBack: () => void;
  onEdgeFlash: (kind: Exclude<EdgeFlashKind, null>) => void;
  onFinish: (nodeId: string, xpEarned: number) => void;
}

/**
 * Layar Latihan Kuis (BISINDO atau SIBI dinamis):
 * - Header kembali, judul "Latihan BISINDO"/"Latihan SIBI", "Soal X dari 5"
 * - Gesta oranye (BISINDO) atau bintang biru (SIBI) berekspresi idle/cheer/sad
 * - VideoCard 16:10 dengan pil "Materi contoh" (verified: false), 0.5x, dan putar ulang
 * - Umpan balik ramah Tuli: kilau tepi layar + pola haptik berbeda
 */
export const QuizScreen: React.FC<QuizScreenProps> = ({
  node,
  system,
  currentStreak,
  streakWillIncrease,
  onBack,
  onEdgeFlash,
  onFinish,
}) => {
  const initialQuestions = useMemo(
    () => generateQuizQuestions(node.id, 5, undefined, system),
    [node.id, system]
  );

  const meta = SYSTEM_META[system];
  const heroVariant = system === 'sibi' ? 'sibi-star' : 'orange';

  const [queue, setQueue] = useState<Array<{ question: QuizQuestion; isRetry: boolean }>>(() =>
    initialQuestions.map((q) => ({ question: q, isRetry: false }))
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [masteredCount, setMasteredCount] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const mainScrollRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentIndex]);

  useEffect(() => {
    if (checked && mainScrollRef.current) {
      mainScrollRef.current.scrollTo({
        top: mainScrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [checked]);

  const currentEntry = queue[currentIndex];
  const currentQuestion = currentEntry.question;
  const isCorrect = checked && selectedOption === currentQuestion.correctLabel;
  const isWrong = checked && selectedOption !== currentQuestion.correctLabel;

  const mascotMood = !checked ? 'idle' : isCorrect ? 'cheer' : 'sad';

  const handleCheck = () => {
    if (!selectedOption || checked) return;
    setChecked(true);
    if (selectedOption === currentQuestion.correctLabel) {
      if (!currentEntry.isRetry) {
        setFirstTryCorrectCount((c) => c + 1);
      }
      setMasteredCount((c) => Math.min(initialQuestions.length, c + 1));
      triggerHaptic('correct');
      onEdgeFlash('correct');
    } else {
      // Ulangi soal yang salah di akhir sesi agar user benar-benar paham sebelum selesai
      setQueue((prev) => [...prev, { question: currentQuestion, isRetry: true }]);
      triggerHaptic('wrong');
      onEdgeFlash('wrong');
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= queue.length) {
      if (streakWillIncrease) {
        triggerHaptic('streak');
        onEdgeFlash('streak');
      }
      setShowResults(true);
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelectedOption(null);
    setChecked(false);
  };

  const getOptionState = (option: string): AnswerOptionState => {
    if (!checked) {
      return selectedOption === option ? 'selected' : 'default';
    }
    if (option === currentQuestion.correctLabel) return 'correct';
    if (option === selectedOption) return 'wrong';
    return 'default';
  };

  if (showResults) {
    const reward = calculateQuizReward(firstTryCorrectCount, initialQuestions.length);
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
                  system === 'sibi'
                    ? 'radial-gradient(circle, rgba(70,168,255,0.34) 0%, rgba(247,246,241,0) 74%)'
                    : 'radial-gradient(circle, rgba(255,154,77,0.36) 0%, rgba(247,246,241,0) 74%)',
              }}
            />
            <Mascot
              variant={heroVariant}
              size={132}
              mood={reward.isPerfect ? 'cheer' : 'happy'}
              showShadow
              santaHat={false}
              seed={44}
              ariaLabel="Maskot merayakan hasil latihan"
            />
          </div>

          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#1C2333]">
            {reward.isPerfect ? COPY.quiz.resultPerfectTitle : COPY.quiz.resultDoneTitle}
          </h1>
          <p className="mt-2 text-[15px] text-[#4A4F5C] max-w-[280px]">
            {COPY.quiz.resultSummaryPrefix}{' '}
            <strong className="font-bold text-[#1C2333]">
              {firstTryCorrectCount} dari {initialQuestions.length}
            </strong>{' '}
            soal {node.title} ({meta.name}).
          </p>

          <div className="mt-6 w-full grid grid-cols-3 gap-2.5">
            <div className="rounded-[18px] bg-white border border-[#E7E5DE] p-3.5 flex flex-col items-center">
              <span className="text-[12px] font-medium text-[#666A73]">{COPY.quiz.resultScoreLabel}</span>
              <span className="mt-1 text-[20px] font-extrabold text-[#1C2333] tabular-nums">
                {firstTryCorrectCount}/{initialQuestions.length}
              </span>
            </div>

            <div className="rounded-[18px] bg-[#EAF9DF] border border-[#B7F06A] p-3.5 flex flex-col items-center">
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1F3A12]">
                <Icon name="xp" size={14} />
                {COPY.quiz.resultXpLabel}
              </span>
              <span className="mt-1 text-[20px] font-extrabold text-[#1F3A12] tabular-nums">
                +{reward.totalXp}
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

          {reward.isPerfect && (
            <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#B7F06A] text-[#1F3A12] px-4 py-1.5 text-[13px] font-semibold">
              <Icon name="sparkle" size={14} color="#1F3A12" />
              <span>{COPY.quiz.perfectBonus}</span>
            </div>
          )}
        </div>

        <div className="pt-4">
          <PrimaryButton onClick={() => onFinish(node.id, reward.totalXp)}>
            {COPY.quiz.finishCta}
          </PrimaryButton>
        </div>
      </div>
    );
  }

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
              onBack();
            }}
            aria-label={COPY.quiz.backAria}
            className="w-11 h-11 -ml-3 rounded-full flex items-center justify-center text-[#1C2333] hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
          >
            <Icon name="back" size={22} />
          </motion.button>

          <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold tracking-[-0.015em] text-[#1C2333] whitespace-nowrap">
            {meta.quizTitle}
          </h1>

          <span
            data-testid="quiz-counter"
            className="text-[12.5px] font-medium text-[#666A73] tabular-nums whitespace-nowrap"
          >
            {currentEntry.isRetry
              ? `Ulangi • ${currentIndex + 1}/${queue.length}`
              : COPY.quiz.counter(currentIndex + 1, initialQuestions.length)}
          </span>
        </header>

        <div className="mt-1.5">
          <SegmentProgress total={initialQuestions.length} filled={masteredCount} />
        </div>
      </div>

      {/* Main Quiz Content */}
      <main
        ref={mainScrollRef}
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-6 pt-2 pb-2 flex flex-col"
      >
        {/* Hero Mascot reacting to answer */}
        <div className="relative flex justify-center items-center py-1 shrink-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[124px] h-[124px] rounded-full anim-glow-opacity"
            style={{
              background:
                system === 'sibi'
                  ? 'radial-gradient(circle, rgba(70,168,255,0.34) 0%, rgba(247,246,241,0) 74%)'
                  : 'radial-gradient(circle, rgba(255,154,77,0.34) 0%, rgba(247,246,241,0) 74%)',
            }}
          />
          <div className={isCorrect ? 'anim-happy-jump' : ''}>
            <Mascot
              variant={heroVariant}
              size={102}
              mood={mascotMood}
              santaHat={false}
              seed={currentIndex + 20}
              ariaLabel="Maskot pemandu kuis"
            />
          </div>
        </div>

        <h2 className="mt-0.5 text-[18.5px] font-bold leading-snug tracking-[-0.015em] text-[#1C2333] text-center shrink-0">
          {currentQuestion.item.questionPrompt}
        </h2>

        <div className="mt-2.5 shrink-0">
          <VideoCard
            videoUrl={currentQuestion.item.videoUrl}
            gestureHint={currentQuestion.item.gestureHint}
            labelForAlt={currentQuestion.item.label}
            questionKey={`${system}-${currentIndex}-${currentQuestion.item.id}`}
            verified={currentQuestion.item.verified}
            system={system}
          />
        </div>

        {/* 3 Answer Options */}
        <div
          role="radiogroup"
          aria-label="Pilihan arti gerakan isyarat"
          className="mt-3.5 flex flex-col gap-2.5 shrink-0"
        >
          {currentQuestion.options.map((option, idx) => (
            <AnswerOption
              key={`${currentIndex}-${option}`}
              label={option}
              state={getOptionState(option)}
              disabled={checked}
              index={idx}
              onSelect={() => {
                if (!checked) setSelectedOption(option);
              }}
            />
          ))}
        </div>

        {/* Immediate Feedback Note */}
        {checked && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-2.5 rounded-2xl px-3.5 py-2.5 text-[13px] font-medium leading-snug shrink-0 ${
              isCorrect
                ? 'bg-[#E3F6E9] text-[#153B24]'
                : isWrong
                ? 'bg-[#FCE8E6] text-[#7D221A]'
                : ''
            }`}
          >
            {isCorrect ? (
              <>
                <strong>{COPY.quiz.correctPrefix}</strong>
                {currentQuestion.item.arti}
              </>
            ) : (
              <>
                <strong>{COPY.quiz.wrongPrefix(currentQuestion.correctLabel)}</strong>
                {currentQuestion.item.arti}{' '}
                <span className="font-semibold">Soal ini akan diulang di akhir sesi.</span>
              </>
            )}
          </div>
        )}
      </main>

      {/* Pinned Bottom CTA */}
      <div className="shrink-0 px-6 pt-2 pb-[calc(18px+env(safe-area-inset-bottom))]">
        {!checked ? (
          <PrimaryButton
            labelKey={`check-${currentIndex}`}
            disabled={!selectedOption}
            onClick={handleCheck}
          >
            {COPY.quiz.checkCta}
          </PrimaryButton>
        ) : (
          <PrimaryButton labelKey={`next-${currentIndex}`} onClick={handleNext}>
            {currentIndex + 1 >= queue.length
              ? COPY.quiz.seeResultsCta
              : COPY.quiz.nextCta}
          </PrimaryButton>
        )}
      </div>
    </div>
  );
};
