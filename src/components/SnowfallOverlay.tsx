import React, { useEffect, useRef } from 'react';
import { isReducedMotionPreferred } from '../utils/motionTokens';

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftAmp: number;
  driftSpeed: number;
  phase: number;
  opacity: number;
  hasCrystal: boolean;
}

/**
 * Lapisan salju musim dingin ringan berbasis Canvas (60fps, pointer-events: none).
 * Dirancang agar tetap kontras & estetik di atas latar krem hangat (#F7F6F1)
 * dengan inti putih bersih dan halo biru es lembut.
 */
export const SnowfallOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (isReducedMotionPreferred()) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes: Snowflake[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const createFlake = (randomY: boolean): Snowflake => {
      const r = 1.6 + Math.random() * 2.8;
      return {
        x: Math.random() * Math.max(width, 390),
        y: randomY ? Math.random() * Math.max(height, 844) : -10 - Math.random() * 24,
        r,
        speedY: 22 + r * 11 + Math.random() * 14,
        driftAmp: 10 + Math.random() * 18,
        driftSpeed: 0.6 + Math.random() * 0.85,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.62 + Math.random() * 0.35,
        hasCrystal: r > 3.5,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || 390;
      height = rect.height || 844;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(54, Math.max(30, Math.round((width * height) / 7200)));
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => createFlake(true));
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) flakes.push(createFlake(true));
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);

        // Garis atas floating BottomNav (~80px dari bawah, lebar max 390px)
        const navTopY = height - 80;
        const navLeft = 20;
        const navRight = width - 20;

        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.speedY * dt;
          f.phase += f.driftSpeed * dt;
          const drawX = f.x + Math.sin(f.phase) * f.driftAmp;

          // Kepingan salju yang mendarat di atas outline taskbar memudar halus seolah menumpuk
          let alpha = f.opacity;
          if (drawX >= navLeft && drawX <= navRight && f.y >= navTopY - 6 && f.y <= navTopY + 10) {
            const fadeT = Math.max(0, 1 - (f.y - (navTopY - 6)) / 14);
            alpha *= fadeT;
            if (f.y >= navTopY + 6) {
              flakes[i] = createFlake(false);
              continue;
            }
          }

          if (f.y > height + 12) {
            flakes[i] = createFlake(false);
            continue;
          }

          // Halo biru es tipis agar salju putih tetap jelas di atas latar krem
          ctx.beginPath();
          ctx.arc(drawX, f.y, f.r + 1.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(148, 197, 248, ${(alpha * 0.34).toFixed(3)})`;
          ctx.fill();

          // Inti kepingan salju putih bersih
          ctx.beginPath();
          ctx.arc(drawX, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.fill();

          // Aksen kilau kecil pada kepingan terbesar
          if (f.hasCrystal) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.75).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            const arm = f.r * 1.15;
            ctx.beginPath();
            ctx.moveTo(drawX - arm, f.y);
            ctx.lineTo(drawX + arm, f.y);
            ctx.moveTo(drawX, f.y - arm);
            ctx.lineTo(drawX, f.y + arm);
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="winter-snowfall-overlay"
      className="pointer-events-none absolute inset-0 w-full h-full z-[52]"
    />
  );
};
