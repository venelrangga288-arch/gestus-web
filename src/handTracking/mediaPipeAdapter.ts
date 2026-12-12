import { COPY } from '../data/copy';
import { HAND_CONNECTIONS, type HandLandmark } from '../data/gestures';
import { classifyCameraError } from '../utils/cameraPermission';
import {
  computeMirroredHandFocus,
  type HandTrackerAdapter,
  type HandTrackerStartContext,
} from './types';

const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm';
const HAND_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

/** Menggambar kerangka 21 titik tangan neon (#4DE3A0) di atas kanvas kamera */
export function drawNeonHandSkeleton(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  hands: HandLandmark[][]
): void {
  ctx.clearRect(0, 0, width, height);
  if (!hands.length) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const landmarks of hands) {
    ctx.strokeStyle = '#4DE3A0';
    ctx.lineWidth = 3.2;
    ctx.shadowColor = '#4DE3A0';
    ctx.shadowBlur = 10;

    ctx.beginPath();
    for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
      const a = landmarks[startIdx];
      const b = landmarks[endIdx];
      if (!a || !b) continue;
      ctx.moveTo(a.x * width, a.y * height);
      ctx.lineTo(b.x * width, b.y * height);
    }
    ctx.stroke();

    for (let i = 0; i < landmarks.length; i++) {
      const pt = landmarks[i];
      const x = pt.x * width;
      const y = pt.y * height;
      const isTip = i === 0 || i === 4 || i === 8 || i === 12 || i === 16 || i === 20;

      ctx.beginPath();
      ctx.arc(x, y, isTip ? 5.2 : 3.6, 0, Math.PI * 2);
      ctx.fillStyle = '#E8FFF4';
      ctx.shadowColor = '#4DE3A0';
      ctx.shadowBlur = 12;
      ctx.fill();

      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#4DE3A0';
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Adapter bawaan Gestus berbasis MediaPipe HandLandmarker (on-device 640x480, <=20 FPS).
 * Terisolasi penuh dari komponen UI agar mudah diganti dengan engine kustom melalui registry.ts.
 */
export function createMediaPipeHandTracker(): HandTrackerAdapter {
  let stopped = false;
  let rafId = 0;
  let stream: MediaStream | null = null;
  let activeVideo: HTMLVideoElement | null = null;
  let landmarker: {
    detectForVideo: (
      video: HTMLVideoElement,
      timestampMs: number
    ) => { landmarks?: HandLandmark[][] };
    close?: () => void;
  } | null = null;

  const stop = () => {
    stopped = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (landmarker) {
      try {
        landmarker.close?.();
      } catch {
        // Abaikan error penutupan wasm saat unmount
      }
      landmarker = null;
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      stream = null;
    }
    if (activeVideo) {
      activeVideo.srcObject = null;
      activeVideo = null;
    }
  };

  const start = async (ctx: HandTrackerStartContext): Promise<void> => {
    stopped = false;
    activeVideo = ctx.videoEl;
    ctx.onStatusChange('loading', null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      ctx.onStatusChange('inactive', {
        code: 'UnsupportedError',
        title: COPY.cameraPermission.errors.UnsupportedError.title,
        message: COPY.cameraPermission.errors.UnsupportedError.message,
      });
      return;
    }

    let mediaStream: MediaStream;
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
    } catch (err) {
      ctx.onCameraGrantedChange(false);
      ctx.onStatusChange('inactive', classifyCameraError(err));
      return;
    }

    if (stopped) {
      mediaStream.getTracks().forEach((t) => t.stop());
      return;
    }

    stream = mediaStream;
    ctx.onCameraGrantedChange(true);
    ctx.videoEl.srcObject = mediaStream;

    try {
      await ctx.videoEl.play();
    } catch {
      stop();
      ctx.onStatusChange('inactive', {
        code: 'NotReadableError',
        title: COPY.cameraPermission.errors.NotReadableError.title,
        message: COPY.cameraPermission.errors.NotReadableError.message,
      });
      return;
    }

    try {
      const visionPkg = await import('@mediapipe/tasks-vision');
      const vision = await visionPkg.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

      try {
        landmarker = await visionPkg.HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: HAND_LANDMARKER_MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
        });
      } catch {
        landmarker = await visionPkg.HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: HAND_LANDMARKER_MODEL_URL,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
        });
      }
    } catch {
      if (!stopped) {
        stop();
        ctx.onStatusChange('fallback', null);
      }
      return;
    }

    if (stopped) {
      stop();
      return;
    }

    ctx.onStatusChange('active', null);

    let lastFrameTs = 0;

    const detectLoop = (now: number) => {
      if (stopped) return;
      rafId = requestAnimationFrame(detectLoop);

      if (document.hidden || !landmarker) return;
      if (now - lastFrameTs < 50) return;
      lastFrameTs = now;

      const video = ctx.videoEl;
      if (video.readyState < 2 || video.videoWidth === 0) return;

      const canvas = ctx.canvasEl;
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      const canvasCtx = canvas.getContext('2d');
      if (!canvasCtx) return;

      let detectedHands: HandLandmark[][] = [];
      try {
        const result = landmarker.detectForVideo(video, now);
        detectedHands = (result.landmarks ?? []) as HandLandmark[][];
      } catch {
        return;
      }

      drawNeonHandSkeleton(canvasCtx, canvas.width, canvas.height, detectedHands);

      ctx.onFrame({
        hands: detectedHands,
        handFocus: computeMirroredHandFocus(detectedHands),
        timestampMs: now,
      });
    };

    rafId = requestAnimationFrame(detectLoop);
  };

  return {
    id: 'mediapipe-default',
    label: 'MediaPipe HandLandmarker (On-Device)',
    start,
    stop,
  };
}
