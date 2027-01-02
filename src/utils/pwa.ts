/**
 * Installable app plumbing.
 *
 * Three jobs:
 *   1. Keep the site working with no network — register the service worker and
 *      offer a reload when a new version is ready.
 *   2. Remember whether the visitor dismissed the install chip.
 *   3. Hold the browser's "install" event so a button can trigger it later.
 *
 * Nothing here changes how the app looks; it only makes the promise on the
 * landing page ("works when the network does not") literally true.
 */

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let waitingWorker: ServiceWorker | null = null;
let reloading = false;

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const iosStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return window.matchMedia?.('(display-mode: standalone)')?.matches === true || iosStandalone;
}

export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && 'ontouchend' in document);
}

const DISMISS_KEY = 'ustaad_install_dismissed';

export function installDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === 'true';
  } catch {
    return false;
  }
}

export function dismissInstall(): void {
  try {
    localStorage.setItem(DISMISS_KEY, 'true');
  } catch {
    /* ignore */
  }
}

/** True when the browser can actually show an install prompt. */
export function canPromptInstall(): boolean {
  return deferredPrompt !== null;
}

export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) return 'unavailable';
  const event = deferredPrompt;
  deferredPrompt = null;
  try {
    await event.prompt();
    const choice = await event.userChoice;
    return choice.outcome;
  } catch {
    return 'unavailable';
  }
}

/** Call once at start-up. Fires `onAvailable` when the browser offers install. */
export function watchInstall(onAvailable: () => void): () => void {
  const handler = (event: Event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    onAvailable();
  };
  window.addEventListener('beforeinstallprompt', handler);
  return () => window.removeEventListener('beforeinstallprompt', handler);
}

/**
 * Register the service worker. Production builds only — in dev the worker would
 * serve stale modules and break hot reload.
 */
export function registerServiceWorker(onUpdateReady: () => void): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const env = (import.meta as unknown as { env?: { PROD?: boolean } }).env;
  if (env && env.PROD === false) return;

  const swUrl = new URL('sw.js', document.baseURI).toString();
  const scope = new URL('./', document.baseURI).pathname;

  navigator.serviceWorker
    .register(swUrl, { scope })
    .then((registration) => {
      if (registration.waiting && navigator.serviceWorker.controller) {
        waitingWorker = registration.waiting;
        onUpdateReady();
      }
      registration.addEventListener('updatefound', () => {
        const installing = registration.installing;
        installing?.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            waitingWorker = installing;
            onUpdateReady();
          }
        });
      });
    })
    .catch(() => undefined);

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });
}

/** Swap in the new worker and reload once it takes control. */
export function applyUpdate(): void {
  if (waitingWorker) {
    waitingWorker.postMessage('SKIP_WAITING');
    return;
  }
  window.location.reload();
}
