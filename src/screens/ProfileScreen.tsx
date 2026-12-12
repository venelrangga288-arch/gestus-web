import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { COPY, SYSTEM_META, type SignSystem } from '../data/copy';
import { getLearningNodes } from '../data/lessons';
import type { UserProgress } from '../utils/progressLogic';
import {
  BUTTON_SPRING,
  PAGE_SPRING,
  REDUCED_CROSSFADE,
  isReducedMotionPreferred,
  triggerHaptic,
} from '../utils/motionTokens';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Mascot } from '../components/Mascot';
import { PrimaryButton } from '../components/PrimaryButton';
import { Icon } from '../components/Icon';

interface ProfileScreenProps {
  progress: UserProgress;
  onUpdateNickname: (nickname: string) => void;
  onSwitchSystem: (system: SignSystem) => void;
  onToggleReducedMotion: (enabled: boolean) => void;
  onResetProgress: () => void;
}

/**
 * Tab "Profil":
 * - Maskot hero oranye/bintang biru yang bisa di-drag elastis & berubah ekspresi saat sistem diganti
 * - Segmented control "Sistem Isyarat" (BISINDO | SIBI) + bottom sheet konfirmasi (poin 4.6)
 * - Sakelar "Kurangi gerakan" untuk aksesibilitas (poin 7.3)
 * - Tombol pasang aplikasi PWA ringan bila tersedia (poin 7.5)
 * - Atur ulang progres inline (tanpa window.alert/confirm)
 */
export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  progress,
  onUpdateNickname,
  onSwitchSystem,
  onToggleReducedMotion,
  onResetProgress,
}) => {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(progress.nickname);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingSystem, setPendingSystem] = useState<SignSystem | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const { canPromptInstall, isIosSafari, isInstalled, promptInstall } = usePWAInstall();
  const nodes = getLearningNodes(progress.system);
  const reduced = isReducedMotionPreferred();

  const displayName = progress.nickname?.trim() || COPY.brand.defaultNickname;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim().slice(0, 24);
    if (!trimmed) return;
    onUpdateNickname(trimmed);
    setEditing(false);
  };

  const handleRequestSystemSwitch = (target: SignSystem) => {
    triggerHaptic('tap');
    if (target === progress.system) return;
    setPendingSystem(target);
  };

  const handleConfirmSystemSwitch = () => {
    if (!pendingSystem) return;
    const target = pendingSystem;
    setPendingSystem(null);
    onSwitchSystem(target);
  };

  const completedCount = progress.completedNodes.length;
  const targetMeta = pendingSystem ? SYSTEM_META[pendingSystem] : null;

  return (
    <div className="relative flex-1 min-h-0 flex flex-col bg-[#F7F6F1] overflow-hidden">
      <header className="shrink-0 px-6 pt-5 pb-2">
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#1C2333]">
          {COPY.profile.title}
        </h1>
      </header>

      <main
        data-testid="profile-scroll-area"
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-6 pb-[calc(112px+env(safe-area-inset-bottom))] flex flex-col gap-3.5"
      >
        {/* User Profile Card with Draggable Hero Mascot */}
        <section className="rounded-[26px] bg-white border border-[#E7E5DE] p-5 shadow-[0_14px_30px_-18px_rgba(28,35,51,0.12)] flex flex-col items-center text-center">
          <Mascot
            variant={progress.system === 'sibi' ? 'sibi-star' : 'orange'}
            size={88}
            mood={pendingSystem ? 'surprise' : 'happy'}
            draggable
            seed={12}
            ariaLabel="Avatar maskot profil"
          />

          {!editing ? (
            <div className="mt-2.5 flex items-center justify-center gap-1.5">
              <h2
                data-testid="profile-display-name"
                className="text-[21px] font-bold text-[#1C2333] tracking-[-0.015em]"
              >
                {displayName}
              </h2>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                transition={BUTTON_SPRING}
                onClick={() => {
                  triggerHaptic('tap');
                  setDraftName(displayName);
                  setEditing(true);
                }}
                aria-label="Ubah nama"
                data-testid="profile-edit-name-btn"
                className="w-8 h-8 rounded-full bg-[#F7F6F1] hover:bg-[#EAE7E1] text-[#716E68] hover:text-[#18181B] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B]"
              >
                <Icon name="pencil" size={16} color="currentColor" className="w-4 h-4" />
              </motion.button>
            </div>
          ) : (
            <form onSubmit={handleSaveName} className="mt-2.5 w-full flex items-center gap-2">
              <label htmlFor="profile-nickname" className="sr-only">
                {COPY.loginSheet.fieldLabel}
              </label>
              <input
                id="profile-nickname"
                data-testid="profile-name-input"
                type="text"
                maxLength={24}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setDraftName(displayName);
                    setEditing(false);
                  }
                }}
                placeholder="Masukkan nama panggilanmu..."
                className="flex-1 min-w-0 h-11 rounded-[14px] bg-[#F8F7F4] border border-black/[0.08] px-3.5 text-[15px] font-medium text-[#17171A] placeholder:text-[#9E9A92] focus:outline-none focus:border-[#FE9D61]/70 focus:ring-4 focus:ring-[#FE9D61]/15 transition-all"
                autoFocus
              />
              <button
                type="submit"
                data-testid="profile-save-name-btn"
                disabled={draftName.trim().length === 0}
                aria-label="Simpan nama"
                className="w-10 h-10 rounded-full bg-[#18181B] text-white flex items-center justify-center shrink-0 cursor-pointer transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Icon name="check" size={17} color="#FFFFFF" />
              </button>
              <button
                type="button"
                data-testid="profile-cancel-name-btn"
                onClick={() => {
                  setDraftName(displayName);
                  setEditing(false);
                }}
                aria-label="Batal ubah nama"
                className="w-10 h-10 rounded-full bg-[#EAE7E1] hover:bg-[#DFDBD3] text-[#5A5E68] flex items-center justify-center shrink-0 cursor-pointer transition-colors active:scale-95"
              >
                <Icon name="close" size={17} />
              </button>
            </form>
          )}

          <p className="mt-1 text-[13px] font-medium text-[#666A73]">
            {COPY.profile.lessonsDone(completedCount, nodes.length)} ({SYSTEM_META[progress.system].name})
          </p>
        </section>

        {/* Stats Row: XP & Streak */}
        <section className="grid grid-cols-2 gap-3">
          <div className="rounded-[22px] bg-white border border-[#E7E5DE] p-4 flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#FFF6DC] flex items-center justify-center shrink-0">
              <Icon name="xp" size={22} />
            </span>
            <div>
              <div className="text-[20px] font-extrabold text-[#1C2333] leading-tight tabular-nums">
                {progress.xp}
              </div>
              <div className="text-[12px] font-medium text-[#666A73]">
                {COPY.profile.totalXp}
              </div>
            </div>
          </div>

          <div className="rounded-[22px] bg-white border border-[#E7E5DE] p-4 flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#FFEEE3] flex items-center justify-center shrink-0">
              <Icon name="streak" size={22} pulse />
            </span>
            <div>
              <div className="text-[20px] font-extrabold text-[#1C2333] leading-tight tabular-nums">
                {progress.streak}
              </div>
              <div className="text-[12px] font-medium text-[#666A73]">
                {COPY.profile.streakDays}
              </div>
            </div>
          </div>
        </section>

        {/* Sistem Isyarat Segmented Control (poin 4.6) */}
        <section className="rounded-[22px] bg-white border border-[#E7E5DE] p-4">
          <div className="flex items-center justify-between mb-2.5">
            <div>
              <h3 className="text-[14.5px] font-bold text-[#1C2333]">
                {COPY.profile.systemSectionTitle}
              </h3>
              <p className="text-[12px] text-[#666A73]">
                {COPY.profile.systemSectionHint}
              </p>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-label={COPY.profile.systemSectionTitle}
            className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#F3F2EC] border border-[#E7E5DE]"
          >
            {(['bisindo', 'sibi'] as SignSystem[]).map((sys) => {
              const active = progress.system === sys;
              const accentBg = sys === 'sibi' ? '#2F9BFF' : '#FF7A2F';
              return (
                <button
                  key={sys}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-testid={`profile-system-${sys}`}
                  onClick={() => handleRequestSystemSwitch(sys)}
                  className={`relative h-[40px] rounded-full text-[13.5px] font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] ${
                    active ? 'text-white' : 'text-[#4A4F5C] hover:text-[#1C2333]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="profile-system-pill"
                      transition={reduced ? REDUCED_CROSSFADE : BUTTON_SPRING}
                      className="absolute inset-0 rounded-full shadow-sm"
                      style={{ backgroundColor: accentBg }}
                    />
                  )}
                  <span className="relative z-10">{SYSTEM_META[sys].name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Accessibility: Kurangi gerakan toggle (poin 7.3) */}
        <section className="rounded-[22px] bg-white border border-[#E7E5DE] p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[14.5px] font-bold text-[#1C2333]">
              {COPY.profile.reduceMotionLabel}
            </h3>
            <p className="text-[12px] text-[#666A73] leading-snug">
              {COPY.profile.reduceMotionDesc}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={progress.reducedMotion}
            aria-label={COPY.profile.reduceMotionLabel}
            data-testid="reduce-motion-toggle"
            onClick={() => {
              triggerHaptic('tap');
              onToggleReducedMotion(!progress.reducedMotion);
            }}
            className={`relative w-12 h-7 rounded-full transition-colors duration-200 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] ${
              progress.reducedMotion ? 'bg-[#0A0A0A]' : 'bg-[#DDDBD3]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                progress.reducedMotion ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </section>

        {/* Lightweight PWA Install Option (poin 7.5) */}
        {!isInstalled && (canPromptInstall || isIosSafari) && (
          <section className="rounded-[22px] bg-white border border-[#E7E5DE] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-[14.5px] font-bold text-[#1C2333]">
                  {COPY.profile.installTitle}
                </h3>
                <p className="text-[12px] text-[#666A73] leading-snug">
                  {COPY.profile.installDesc}
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={BUTTON_SPRING}
                onClick={async () => {
                  triggerHaptic('tap');
                  if (canPromptInstall) {
                    await promptInstall();
                  } else if (isIosSafari) {
                    setShowIosGuide((s) => !s);
                  }
                }}
                className="shrink-0 h-10 px-4 rounded-full bg-[#0A0A0A] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Icon name="download" size={15} color="#FFFFFF" />
                <span>{COPY.profile.installBtn}</span>
              </motion.button>
            </div>

            {showIosGuide && isIosSafari && (
              <div className="mt-3 pt-3 border-t border-[#ECEBE6] text-[12px] text-[#4A4F5C] space-y-1">
                <p className="font-semibold text-[#1C2333]">{COPY.profile.iosInstallGuideTitle}</p>
                <p>{COPY.profile.iosInstallStep1}</p>
                <p>{COPY.profile.iosInstallStep2}</p>
              </div>
            )}
          </section>
        )}

        {/* Reset Progress */}
        <section className="rounded-[22px] bg-white border border-[#E7E5DE] p-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                setConfirmReset(true);
              }}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 text-[14.5px] font-semibold text-[#B9382C] hover:bg-[#FCE8E6]/60 rounded-[14px] transition-colors cursor-pointer"
            >
              <Icon name="replay" size={16} color="#B9382C" />
              <span>{COPY.profile.resetBtn}</span>
            </button>
          ) : (
            <div className="text-center">
              <p className="text-[13.5px] font-medium text-[#1C2333]">
                {COPY.profile.resetConfirmText}
              </p>
              <div className="mt-3 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 h-11 rounded-full bg-[#F7F6F1] text-[#4A4F5C] font-semibold text-[14px] cursor-pointer"
                >
                  {COPY.profile.resetCancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="flex-1 h-11 rounded-full bg-[#B9382C] text-white font-semibold text-[14px] cursor-pointer"
                >
                  {COPY.profile.resetConfirmBtn}
                </button>
              </div>
            </div>
          )}
        </section>

        <p className="mt-1 text-center text-[12px] text-[#666A73]">{COPY.profile.devNote}</p>
      </main>

      {/* Confirmation Bottom Sheet for Switching Sign System (poin 4.6) */}
      <AnimatePresence>
        {pendingSystem && targetMeta && (
          <motion.div
            key="switch-system-sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={REDUCED_CROSSFADE}
            className="absolute inset-0 z-50 flex items-end justify-center bg-[#1C2333]/35 backdrop-blur-[2px]"
            onClick={() => setPendingSystem(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="switch-system-title"
          >
            <motion.div
              initial={reduced ? { opacity: 0 } : { y: '100%' }}
              animate={reduced ? { opacity: 1 } : { y: 0 }}
              exit={reduced ? { opacity: 0 } : { y: '100%' }}
              transition={reduced ? REDUCED_CROSSFADE : PAGE_SPRING}
              className="w-full rounded-t-[28px] bg-[#F7F6F1] px-6 pt-3 pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[0_-18px_48px_rgba(28,35,51,0.18)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto w-10 h-1.5 rounded-full bg-[#DCDAD2] mb-4" aria-hidden="true" />

              <div className="flex flex-col items-center text-center">
                <Mascot
                  variant={pendingSystem === 'sibi' ? 'sibi-star' : 'orange'}
                  size={80}
                  mood="happy"
                  interactive={false}
                  seed={25}
                />
                <h2
                  id="switch-system-title"
                  className="mt-2.5 text-[21px] font-bold text-[#1C2333] tracking-[-0.015em]"
                >
                  {COPY.profile.switchSheetTitle(targetMeta.name)}
                </h2>
                <p className="mt-1.5 text-[14px] text-[#4A4F5C] leading-snug max-w-[300px]">
                  {COPY.profile.switchSheetBody}
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <PrimaryButton onClick={handleConfirmSystemSwitch}>
                  {COPY.profile.switchConfirm(targetMeta.name)}
                </PrimaryButton>
                <button
                  type="button"
                  onClick={() => setPendingSystem(null)}
                  className="w-full h-[46px] rounded-full text-[14.5px] font-semibold text-[#666A73] hover:text-[#1C2333] cursor-pointer"
                >
                  {COPY.profile.switchCancel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
