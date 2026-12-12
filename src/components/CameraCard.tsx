import React from 'react';
import { motion } from 'motion/react';
import { COPY } from '../data/copy';
import type { GestureChallenge } from '../data/gestures';
import { BUTTON_SPRING, triggerHaptic } from '../utils/motionTokens';
import { PillChip } from './PillChip';
import { Icon } from './Icon';

export type CameraStatus = 'inactive' | 'loading' | 'active' | 'fallback';

interface CameraCardProps {
  status: CameraStatus;
  errorTitle?: string | null;
  errorMessage?: string | null;
  challenge: GestureChallenge;
  isMatched: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onActivateCamera: () => void;
  onUseNoCameraMode: () => void;
  onFallbackConfirm: () => void;
  className?: string;
}

const GestureGuideIllustration: React.FC<{ gestureId: GestureChallenge['id'] }> = ({
  gestureId,
}) => {
  return (
    <svg
      viewBox="0 0 120 120"
      className="w-[clamp(52px,10dvh,84px)] h-[clamp(52px,10dvh,84px)] shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="guide-neon" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8FF0BC" />
          <stop offset="100%" stopColor="#2FD28A" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="48" fill="#E3F6E9" opacity="0.7" />
      {gestureId === 'huruf-c' && (
        <path
          d="M 80,36 C 68,26 42,28 36,48 C 30,68 42,90 66,90 C 74,90 80,86 84,82"
          stroke="url(#guide-neon)"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {gestureId === 'halo' && (
        <g stroke="url(#guide-neon)" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M 38,66 L 32,42" />
          <path d="M 50,60 L 48,30" />
          <path d="M 62,59 L 64,28" />
          <path d="M 74,62 L 80,36" />
          <path d="M 82,74 L 94,56" />
          <path d="M 38,66 C 42,88 76,88 82,74" fill="#B7F06A" fillOpacity="0.35" />
          <path d="M 20,38 Q 16,46 20,54" strokeWidth="3.5" opacity="0.7" />
          <path d="M 98,38 Q 102,46 98,54" strokeWidth="3.5" opacity="0.7" />
        </g>
      )}
      {gestureId === 'angka-1' && (
        <g stroke="url(#guide-neon)" strokeWidth="9" strokeLinecap="round" fill="none">
          <path d="M 60,72 L 60,28" />
          <circle cx="60" cy="78" r="14" fill="#B7F06A" fillOpacity="0.35" />
        </g>
      )}
      {gestureId === 'angka-2' && (
        <g stroke="url(#guide-neon)" strokeWidth="8.5" strokeLinecap="round" fill="none">
          <path d="M 54,70 L 44,30" />
          <path d="M 66,70 L 76,30" />
          <circle cx="60" cy="78" r="14" fill="#B7F06A" fillOpacity="0.35" />
        </g>
      )}
      {gestureId === 'angka-5' && (
        <g stroke="url(#guide-neon)" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M 38,68 L 28,44" />
          <path d="M 48,60 L 44,30" />
          <path d="M 60,58 L 60,26" />
          <path d="M 72,60 L 76,32" />
          <path d="M 80,72 L 92,52" />
          <path d="M 38,68 C 44,88 74,88 80,72" fill="#B7F06A" fillOpacity="0.35" />
        </g>
      )}
    </svg>
  );
};

/**
 * Kartu kamera 1:1 Praktik AI (poin 2.5, 7.4 & 8.1):
 * - State 'inactive': "Kamera belum aktif" dengan tombol "Aktifkan" dan "Pakai Mode Tanpa Kamera"
 * - State 'active': indikator "Kamera AI Aktif" HANYA muncul saat kamera benar-benar aktif
 * - Lencana privasi perisai "Diproses di perangkatmu" di bagian bawah kartu
 */
export const CameraCard: React.FC<CameraCardProps> = ({
  status,
  errorTitle,
  errorMessage,
  challenge,
  isMatched,
  videoRef,
  canvasRef,
  onActivateCamera,
  onUseNoCameraMode,
  onFallbackConfirm,
  className = '',
}) => {
  return (
    <div
      data-testid="camera-card"
      data-camera-status={status}
      className={`relative w-full aspect-square rounded-[28px] overflow-hidden bg-[#CFCBC4] shadow-[0_18px_36px_-18px_rgba(28,35,51,0.22)] border border-[#E7E5DE] ${className}`}
    >
      {/* Mirrored Video + MediaPipe Neon Hand Skeleton Canvas */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover -scale-x-100 ${
          status === 'active' ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        className={`absolute inset-0 w-full h-full object-cover -scale-x-100 pointer-events-none ${
          status === 'active' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Empty State: Kamera belum aktif (poin 2.5) */}
      {status === 'inactive' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#F5F3EC] to-[#EAE6DA] px-5 py-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-white border border-[#E7E5DE] flex items-center justify-center mb-2.5 shadow-sm">
            <Icon name="camera-off" size={24} color="#4A4F5C" />
          </div>
          <p className="text-[15px] font-bold text-[#1C2333]">
            {errorTitle ?? COPY.aiPractice.cameraInactiveTitle}
          </p>
          <p className="mt-1 text-[13px] text-[#4A4F5C] max-w-[240px] leading-snug">
            {errorMessage ?? COPY.aiPractice.cameraInactiveDesc}
          </p>

          <div className="mt-3.5 w-full max-w-[230px] flex flex-col gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BUTTON_SPRING}
              onClick={() => {
                triggerHaptic('tap');
                onActivateCamera();
              }}
              className="w-full h-[40px] min-h-[40px] rounded-full bg-[#0A0A0A] text-white font-semibold text-[13.5px] flex items-center justify-center gap-1.5 shadow-[0_8px_18px_-8px_rgba(10,10,10,0.45)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
            >
              <Icon name="camera" size={16} color="#FFFFFF" />
              <span>{COPY.aiPractice.activateBtn}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BUTTON_SPRING}
              onClick={() => {
                triggerHaptic('tap');
                onUseNoCameraMode();
              }}
              className="w-full h-[38px] min-h-[38px] rounded-full bg-white border border-[#E7E5DE] text-[#1C2333] font-semibold text-[12.5px] hover:border-[#CFCBC1] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
            >
              {COPY.aiPractice.useNoCameraBtn}
            </motion.button>
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#ECEAE3] via-[#E5E2D9] to-[#DCD8CE] p-5 text-center">
          <div className="w-13 h-13 rounded-2xl bg-white/75 flex items-center justify-center mb-2.5">
            <Icon name="hand" size={26} color="#4A4F5C" />
          </div>
          <p className="text-[14.5px] font-semibold text-[#1C2333]">
            {COPY.aiPractice.cameraLoading}
          </p>
          <p className="mt-1 text-[12px] text-[#4A4F5C] max-w-[220px]">
            Memuat pelacak 21 titik jari secara langsung di perangkatmu.
          </p>
          <div className="mt-3 w-32 h-2 rounded-full bg-white/60 overflow-hidden">
            <div className="h-full w-1/2 rounded-full bg-[#4DE3A0] animate-pulse" />
          </div>
        </div>
      )}

      {/* Fallback: Mode Tanpa Kamera */}
      {status === 'fallback' && (
        <div className="absolute inset-0 flex flex-col items-center justify-between bg-gradient-to-b from-[#F5F3EC] to-[#EBE7DC] px-4 pt-11 pb-8 text-center">
          <div className="flex flex-col items-center justify-center flex-1 min-h-0">
            <GestureGuideIllustration gestureId={challenge.id} />
            <p className="mt-1 text-[12.5px] font-semibold text-[#1C2333] max-w-[260px] leading-[1.35] line-clamp-3">
              {challenge.fallbackGuide}
            </p>
          </div>

          <div className="w-full flex flex-col items-center gap-0.5 pt-1 shrink-0">
            <motion.button
              type="button"
              disabled={isMatched}
              whileTap={isMatched ? undefined : { scale: 0.94 }}
              transition={BUTTON_SPRING}
              onClick={() => {
                triggerHaptic('correct');
                onFallbackConfirm();
              }}
              className={`w-full max-w-[208px] h-[40px] rounded-full font-semibold text-[14px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] ${
                isMatched
                  ? 'bg-[#E3F6E9] text-[#1F3A12] border border-[#8EDBA8] cursor-default'
                  : 'bg-[#B7F06A] text-[#1F3A12] hover:bg-[#a9e857] shadow-[0_8px_18px_-8px_rgba(143,218,62,0.75)]'
              }`}
            >
              {isMatched ? COPY.aiPractice.confirmFallbackDone : COPY.aiPractice.confirmFallbackBtn}
            </motion.button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onActivateCamera();
              }}
              className="text-[12px] font-medium text-[#4A4F5C] hover:text-[#1C2333] py-1 px-2 cursor-pointer"
            >
              {COPY.aiPractice.retryCameraBtn}
            </button>
          </div>
        </div>
      )}

      {/* Top-center status pill: "Kamera AI Aktif" ONLY appears when camera is truly active (poin 8.1) */}
      {status === 'active' && (
        <div className="absolute top-3.5 left-1/2 -translate-x-1/2 z-20">
          <PillChip variant="glass" className="px-3.5 py-1.5 text-[12.5px]">
            <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#2FD28A] shrink-0" />
            <span>{COPY.aiPractice.cameraActive}</span>
          </PillChip>
        </div>
      )}

      {status === 'fallback' && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20">
          <PillChip variant="glass" className="px-3 py-1 text-[12px]">
            <Icon name="camera-off" size={14} color="#666A73" />
            <span>{COPY.aiPractice.modeNoCamera}</span>
          </PillChip>
        </div>
      )}

      {/* Bottom privacy shield badge: "Diproses di perangkatmu" (poin 7.4) */}
      {status !== 'inactive' && (
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/88 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-[#4A4F5C] shadow-sm whitespace-nowrap">
            <Icon name="shield" size={12} color="#26B35D" />
            <span>{COPY.aiPractice.privacyBadge}</span>
          </span>
        </div>
      )}

      {/* Four rounded L-shaped light-green scanner corners */}
      {status === 'active' && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-4 z-10">
          <span className="absolute top-0 left-0 w-9 h-9 border-t-[3.5px] border-l-[3.5px] border-[#8FF0BC] rounded-tl-[16px]" />
          <span className="absolute top-0 right-0 w-9 h-9 border-t-[3.5px] border-r-[3.5px] border-[#8FF0BC] rounded-tr-[16px]" />
          <span className="absolute bottom-0 left-0 w-9 h-9 border-b-[3.5px] border-l-[3.5px] border-[#8FF0BC] rounded-bl-[16px]" />
          <span className="absolute bottom-0 right-0 w-9 h-9 border-b-[3.5px] border-r-[3.5px] border-[#8FF0BC] rounded-br-[16px]" />
        </div>
      )}
    </div>
  );
};
