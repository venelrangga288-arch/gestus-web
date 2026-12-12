import { COPY } from '../data/copy';

export type CameraPermissionState = 'granted' | 'denied' | 'prompt' | 'unknown';

export type CameraErrorCode =
  | 'NotAllowedError'
  | 'NotFoundError'
  | 'NotReadableError'
  | 'SecurityError'
  | 'UnsupportedError'
  | 'UnknownError';

export interface CameraErrorInfo {
  code: CameraErrorCode;
  title: string;
  message: string;
}

export interface CameraRequestResult {
  granted: boolean;
  error?: CameraErrorInfo;
}

/**
 * Klasifikasikan error DOMException getUserMedia menjadi pesan Bahasa Indonesia
 * yang ramah dan spesifik (poin 2.2).
 */
export function classifyCameraError(err: unknown): CameraErrorInfo {
  const name =
    err && typeof err === 'object' && 'name' in err && typeof (err as { name: unknown }).name === 'string'
      ? (err as { name: string }).name
      : '';

  let code: CameraErrorCode = 'UnknownError';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    code = 'NotAllowedError';
  } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
    code = 'NotFoundError';
  } else if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    code = 'NotReadableError';
  } else if (name === 'SecurityError') {
    code = 'SecurityError';
  } else if (name === 'UnsupportedError') {
    code = 'UnsupportedError';
  }

  return {
    code,
    title: COPY.cameraPermission.errors[code].title,
    message: COPY.cameraPermission.errors[code].message,
  };
}

/**
 * Periksa status izin kamera lewat navigator.permissions.query jika didukung.
 * Dibungkus try/catch karena Safari dan sebagian WebView tidak mendukung query('camera').
 */
export async function queryCameraPermission(): Promise<CameraPermissionState> {
  if (typeof navigator === 'undefined') return 'unknown';
  try {
    if (!navigator.permissions || typeof navigator.permissions.query !== 'function') {
      return 'unknown';
    }
    const status = await navigator.permissions.query({ name: 'camera' as PermissionName });
    if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
      return status.state;
    }
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

/**
 * Meminta izin kamera depan 640x480 untuk menguji ketersediaan & membuka dialog izin browser.
 * Jika berhasil, semua track LANGSUNG dihentikan agar lampu kamera tidak menyala sebelum Praktik AI.
 */
export async function requestCameraPermission(): Promise<CameraRequestResult> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== 'function'
  ) {
    return {
      granted: false,
      error: classifyCameraError({ name: 'UnsupportedError' }),
    };
  }

  // Cek Permissions API lebih dulu bila tersedia (tetap lakukan getUserMedia untuk verifikasi nyata)
  await queryCameraPermission();

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
      audio: false,
    });
    // Segera hentikan semua track karena ini hanya pengujian izin
    stream.getTracks().forEach((track) => track.stop());
    return { granted: true };
  } catch (err) {
    return {
      granted: false,
      error: classifyCameraError(err),
    };
  }
}
