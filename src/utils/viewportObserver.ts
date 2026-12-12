/**
 * Shared singleton IntersectionObserver untuk memantau visibilitas maskot/node:
 * Menggantikan 30+ instance IntersectionObserver terpisah di halaman Belajar
 * menjadi hanya 1 observer global demi efisiensi CPU & memori di perangkat mobile.
 */

type VisibilityCallback = (inView: boolean) => void;

const listeners = new WeakMap<Element, VisibilityCallback>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const cb = listeners.get(entry.target);
          if (cb) {
            cb(entry.isIntersecting);
          }
        }
      },
      { rootMargin: '80px' }
    );
  }
  return sharedObserver;
}

export function observeViewportVisibility(
  element: Element,
  callback: VisibilityCallback
): () => void {
  const observer = getSharedObserver();
  if (!observer) {
    callback(true);
    return () => {};
  }

  listeners.set(element, callback);
  observer.observe(element);

  return () => {
    listeners.delete(element);
    observer.unobserve(element);
  };
}
