import React from 'react';
import { motion } from 'motion/react';
import { COPY } from '../data/copy';
import { BUTTON_SPRING, isReducedMotionPreferred, triggerHaptic } from '../utils/motionTokens';

export type NavTab = 'belajar' | 'latihan' | 'profil';

interface BottomNavProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
}

const DockIcon: React.FC<{ tab: NavTab; active: boolean }> = ({ tab, active }) => {
  if (tab === 'belajar') {
    // Minimalist open book: solid #18181B when active, crisp outline #78756E when inactive
    if (active) {
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
          <path
            d="M2.5 5.6C2.5 4.8 3.2 4.2 4 4.3C6.8 4.6 9.4 5.5 11.2 6.8V19.6C9.3 18.4 6.7 17.6 3.7 17.4C3 17.3 2.5 16.8 2.5 16.1V5.6Z"
            fill="currentColor"
          />
          <path
            d="M21.5 5.6C21.5 4.8 20.8 4.2 20 4.3C17.2 4.6 14.6 5.5 12.8 6.8V19.6C14.7 18.4 17.3 17.6 20.3 17.4C21 17.3 21.5 16.8 21.5 16.1V5.6Z"
            fill="currentColor"
          />
        </svg>
      );
    }
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5 shrink-0"
        aria-hidden="true"
      >
        <path d="M12 6.8C10.2 5.4 7.4 4.6 4.2 4.5C3.5 4.5 3 5 3 5.7V16.4C3 17.1 3.5 17.6 4.2 17.6C7.4 17.8 10.2 18.6 12 20" />
        <path d="M12 6.8C13.8 5.4 16.6 4.6 19.8 4.5C20.5 4.5 21 5 21 5.7V16.4C21 17.1 20.5 17.6 19.8 17.6C16.6 17.8 13.8 18.6 12 20" />
        <path d="M12 6.8V20" />
      </svg>
    );
  }

  if (tab === 'latihan') {
    // Clean minimalist 4-point Sparkles icon (replaces gym dumbbell)
    return (
      <svg
        viewBox="0 0 24 24"
        fill={active ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={active ? '1.2' : '1.8'}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5 shrink-0"
        aria-hidden="true"
      >
        <path d="M10.5 3.2L12.1 8.4L17.3 10L12.1 11.6L10.5 16.8L8.9 11.6L3.7 10L8.9 8.4L10.5 3.2Z" />
        <path d="M17.8 14.5L18.6 17L21.1 17.8L18.6 18.6L17.8 21.1L17 18.6L14.5 17.8L17 17L17.8 14.5Z" />
      </svg>
    );
  }

  // Minimalist User silhouette
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? '2.1' : '1.8'}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5 shrink-0"
      aria-hidden="true"
    >
      <circle cx="12" cy="8.2" r="3.6" fill={active ? 'currentColor' : 'none'} />
      <path
        d="M5.2 19.6C5.6 16.4 8.3 14.2 12 14.2C15.7 14.2 18.4 16.4 18.8 19.6"
        fill={active ? 'currentColor' : 'none'}
      />
    </svg>
  );
};

/**
 * Floating Frosted-Glass Pill Dock di semua tab utama (Belajar, Latihan, Profil)
 * dengan lapisan fade gradien halus di belakangnya.
 */
const BottomNavBase: React.FC<BottomNavProps> = ({ activeTab, onChange }) => {
  const items: Array<{ id: NavTab; label: string }> = [
    { id: 'belajar', label: COPY.nav.belajar },
    { id: 'latihan', label: COPY.nav.latihan },
    { id: 'profil', label: COPY.nav.profil },
  ];

  return (
    <>
      {/* Subtle cream (#F7F6F1) fade backdrop above floating nav so scrolled content stays readable */}
      <div
        aria-hidden="true"
        data-testid="bottom-nav-fade"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[calc(112px+env(safe-area-inset-bottom))] z-40"
        style={{
          background:
            'linear-gradient(to top, #F7F6F1 0%, #F7F6F1 44%, rgba(247,246,241,0.82) 72%, rgba(247,246,241,0) 100%)',
        }}
      />

      {/* Floating Frosted-Glass Pill Dock (64px pill height + 16px bottom offset = 80px + safe-area) */}
      <nav
        aria-label={COPY.nav.ariaLabel}
        data-testid="floating-bottom-nav"
        className="absolute bottom-[calc(16px+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[390px] z-50 transform-gpu"
      >
        {/* Tumpukan salju musim dingin yang menumpuk perlahan di atas outline taskbar */}
        <motion.div
          aria-hidden="true"
          data-testid="nav-snow-pile"
          initial={isReducedMotionPreferred() ? { scaleY: 1, opacity: 1 } : { scaleY: 0.22, opacity: 0.5 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={
            isReducedMotionPreferred()
              ? { duration: 0 }
              : { duration: 22, ease: [0.22, 0.8, 0.36, 1] }
          }
          style={{ transformOrigin: 'bottom center' }}
          className="pointer-events-none absolute -top-[10px] left-[22px] right-[22px] h-[16px] z-20 select-none"
        >
          <svg
            viewBox="0 0 320 22"
            preserveAspectRatio="none"
            className="w-full h-full overflow-visible"
            style={{ filter: 'drop-shadow(0 2px 3px rgba(105, 152, 204, 0.28))' }}
          >
            {/* Lapisan belakang salju biru es lembut untuk kedalaman */}
            <path
              d="M4,15 C18,6 42,4 64,9 C88,2 122,1 154,8 C184,1 224,2 254,8 C278,4 300,6 316,15 L316,17 L4,17 Z"
              fill="#DFEFFD"
              opacity="0.9"
            />
            {/* Gundukan salju putih utama + lelehan tipis di tepi outline atas */}
            <path
              d="M2,15 C16,7 38,5 58,10 C82,2 116,1 146,9 C176,2 214,2 246,9 C272,4 298,7 318,15 C312,17 302,16 292,16 C284,16 280,20 273,19 C266,18 263,15 253,15 C238,15 228,17 214,16 C204,15 198,20 190,19 C182,18 179,15 168,15 C150,15 138,16 122,16 C112,16 106,20 98,19 C90,18 87,15 76,15 C58,15 44,17 26,16 C16,16 8,17 2,15 Z"
              fill="#FFFFFF"
              stroke="rgba(164, 206, 246, 0.72)"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            {/* Kilau es halus di puncak gundukan */}
            <path
              d="M92,6 C104,4 118,4 130,6 M192,6 C206,4 220,4 232,6"
              fill="none"
              stroke="rgba(225, 241, 255, 0.95)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        <div className="relative h-[64px] rounded-full bg-[#FAF9F6]/88 backdrop-blur-xl border border-black/[0.06] shadow-[0_12px_32px_rgba(23,23,26,0.08)] p-1.5 grid grid-cols-3 gap-1 items-center transform-gpu">
          {items.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={BUTTON_SPRING}
                onClick={() => {
                  triggerHaptic('tap');
                  onChange(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                data-testid={`nav-tab-${item.id}`}
                className={`relative h-full min-h-[48px] rounded-full py-1.5 flex flex-col items-center justify-center gap-0.5 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] ${
                  isActive
                    ? 'text-[#18181B]'
                    : 'text-[#78756E] hover:text-[#18181B]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="floating-dock-active-pill"
                    transition={BUTTON_SPRING}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-[#EAE7E1]/90"
                  />
                )}
                <span className="relative z-10 flex flex-col items-center justify-center gap-0.5">
                  <DockIcon tab={item.id} active={isActive} />
                  <span
                    className={`text-[11px] leading-none tracking-[-0.01em] whitespace-nowrap ${
                      isActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export const BottomNav = React.memo(BottomNavBase);
