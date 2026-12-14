import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { COPY, type SignSystem } from '../data/copy';
import { BUTTON_SPRING, triggerHaptic } from '../utils/motionTokens';
import { Mascot } from './Mascot';
import { Icon } from './Icon';

interface VideoCardProps {
  videoUrl: string;
  gestureHint: string;
  labelForAlt: string;
  questionKey: string;
  verified?: boolean;
  system?: SignSystem;
  compact?: boolean;
}

/**
 * Kartu video 16:10 sudut membulat 20px:
 * - Pil "0.5x" untuk ganti kecepatan 1x / 0.5x & tombol putar ulang
 * - Pil kecil "Materi contoh" bila verified === false (poin 4.7)
 * - Placeholder maskot rapi bila videoUrl masih kosong atau gagal dimuat
 */
export const VideoCard: React.FC<VideoCardProps> = ({
  videoUrl,
  gestureHint,
  labelForAlt,
  questionKey,
  verified = false,
  system = 'bisindo',
  compact = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [slowMo, setSlowMo] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [progress, setProgress] = useState(0.32);
  const [replayCount, setReplayCount] = useState(0);

  const hasValidMedia = Boolean(videoUrl && videoUrl.trim()) && !videoFailed;
  const isImageAsset = hasValidMedia && /\.(webp|png|jpe?g|svg)(\?.*)?$/i.test(videoUrl);
  const isSvgAsset = hasValidMedia && /\.svg(\?.*)?$/i.test(videoUrl);
  const hasValidVideo = hasValidMedia && !isImageAsset;
  const systemLabel = system === 'sibi' ? 'SIBI' : 'BISINDO';

  useEffect(() => {
    setVideoFailed(false);
    setProgress(0);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.playbackRate = slowMo ? 0.5 : 1;
      videoRef.current.play().catch(() => {});
    }
  }, [questionKey, videoUrl]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = slowMo ? 0.5 : 1;
    }
  }, [slowMo]);

  useEffect(() => {
    if (hasValidVideo) return;
    let rafId = 0;
    const cycleMs = slowMo ? 12000 : 6000;
    const start = performance.now();

    const tick = (now: number) => {
      if (!document.hidden) {
        const elapsed = (now - start) % cycleMs;
        setProgress(elapsed / cycleMs);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [hasValidVideo, slowMo, questionKey, replayCount]);

  const handleToggleSpeed = () => {
    triggerHaptic('tap');
    setSlowMo((prev) => !prev);
  };

  const handleReplay = () => {
    triggerHaptic('tap');
    if (hasValidVideo && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    } else {
      setProgress(0);
      setReplayCount((c) => c + 1);
    }
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration || !Number.isFinite(v.duration)) return;
    setProgress(v.currentTime / v.duration);
  };

  return (
    <div
      className={`relative w-full ${
        compact ? 'aspect-[4/3]' : 'aspect-[16/10]'
      } rounded-[20px] overflow-hidden shadow-[0_14px_30px_-14px_rgba(28,35,51,0.2)] border border-[#E7E5DE]`}
      style={{
        background:
          system === 'sibi'
            ? 'linear-gradient(145deg, #EAEFF6 0%, #DFEAFA 50%, #D5E4F7 100%)'
            : 'linear-gradient(145deg, #EFEBE1 0%, #E7E1D4 48%, #DDD5C4 100%)',
      }}
    >
      {hasValidVideo ? (
        <video
          ref={videoRef}
          src={videoUrl}
          autoPlay
          loop
          muted
          playsInline
          controls={false}
          disablePictureInPicture
          controlsList="nodownload noplaybackrate noremoteplayback"
          aria-label={`Video gerakan isyarat ${systemLabel}`}
          onTimeUpdate={handleTimeUpdate}
          onPause={(e) => {
            const v = e.currentTarget;
            if (!document.hidden && v.isConnected) {
              v.play().catch(() => {});
            }
          }}
          onEnded={(e) => {
            const v = e.currentTarget;
            v.currentTime = 0;
            v.play().catch(() => {});
          }}
          onError={() => setVideoFailed(true)}
          className="w-full h-full object-cover object-center scale-[1.03] pointer-events-none select-none"
        />
      ) : isImageAsset ? (
        isSvgAsset ? (
          <img
            src={videoUrl}
            alt={`Gambar gerakan isyarat ${labelForAlt} (${systemLabel})`}
            draggable={false}
            onError={() => setVideoFailed(true)}
            className="w-full h-full object-contain p-5 pointer-events-none select-none"
          />
        ) : (
          <div className="relative w-full h-full overflow-hidden">
            {/* Latar blur halus dari foto yang sama agar tidak ada space hitam kanan-kiri dan tidak nge-zoom */}
            <img
              src={videoUrl}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-70 pointer-events-none select-none"
            />
            <img
              src={videoUrl}
              alt={`Gambar gerakan isyarat ${labelForAlt} (${systemLabel})`}
              draggable={false}
              onError={() => setVideoFailed(true)}
              className="relative z-10 w-full h-full object-contain pointer-events-none select-none"
            />
          </div>
        )
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center px-4 pt-6 pb-5 text-center relative"
          aria-label={`Pratinjau isyarat ${labelForAlt} (${systemLabel})`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 38%, rgba(255,255,255,0.68) 0%, rgba(255,231,206,0.24) 55%, rgba(28,35,51,0.05) 100%)',
            }}
          />

          <div className="relative z-10 flex items-center justify-center">
            <Mascot
              variant={system === 'sibi' ? 'sibi-star' : 'blue-bunny'}
              size={compact ? 48 : 58}
              mood="idle"
              santaHat={false}
              interactive={false}
              seed={replayCount + 3}
            />
          </div>

          <p
            className={`relative z-10 mt-1 font-semibold text-[#1C2333] max-w-[260px] leading-snug ${
              compact ? 'text-[12px] line-clamp-3' : 'text-[13px]'
            }`}
          >
            {gestureHint}
          </p>
          {!compact && (
            <span className="relative z-10 mt-0.5 text-[12px] font-medium text-[#525660]">
              {COPY.quiz.videoComingSoon}
            </span>
          )}
        </div>
      )}

      {/* Subtle bottom scrim & video controls only for video/placeholder (not static images) */}
      {!isImageAsset && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/26 to-transparent"
          />

          {/* Top-right speed & loop controls */}
          <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BUTTON_SPRING}
              onClick={handleToggleSpeed}
              aria-label={
                slowMo
                  ? 'Kecepatan lambat 0.5x aktif, ketuk untuk kembali ke 1x'
                  : 'Perlambat video ke 0.5x'
              }
              aria-pressed={slowMo}
              className={`h-[30px] min-w-[44px] px-2.5 rounded-full text-[12px] font-semibold backdrop-blur-md transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333] ${
                slowMo
                  ? 'bg-[#B7F06A] text-[#1F3A12] ring-1 ring-[#1F3A12]/20 shadow-sm'
                  : 'bg-white/90 text-[#1C2333] hover:bg-white shadow-sm'
              }`}
            >
              {slowMo ? '0.5x •' : '0.5x'}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BUTTON_SPRING}
              onClick={handleReplay}
              aria-label="Putar ulang video isyarat"
              className="w-[32px] h-[32px] rounded-full bg-white/90 hover:bg-white text-[#1C2333] backdrop-blur-md flex items-center justify-center shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2333]"
            >
              <Icon name="replay" size={16} />
            </motion.button>
          </div>

          {/* Slim progress bar with white marker dot */}
          <div className="absolute inset-x-3.5 bottom-3 z-20 flex items-center">
            <div className="relative w-full h-[3px] rounded-full bg-white/45">
              <div
                className="h-full rounded-full bg-white transition-[width] duration-100"
                style={{ width: `${Math.max(4, Math.min(100, progress * 100))}%` }}
              />
              <span
                aria-hidden="true"
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[10px] h-[10px] rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.28)]"
                style={{ left: `${Math.max(4, Math.min(98, progress * 100))}%` }}
              />
            </div>
          </div>
        </>
      )}

      {/* Top-left "Materi contoh" pill when verified === false (poin 4.7) */}
      {!verified && (
        <div className="absolute top-2.5 left-2.5 z-20">
          <span className="inline-flex items-center rounded-full bg-white/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-[#4A4F5C] shadow-sm">
            {COPY.quiz.sampleBadge}
          </span>
        </div>
      )}
    </div>
  );
};
