import { useEffect, useState, useCallback } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __PWA_DEFERRED_PROMPT__?: BeforeInstallPromptEvent | null;
  }
}

let cachedPrompt: BeforeInstallPromptEvent | null =
  typeof window !== 'undefined' ? window.__PWA_DEFERRED_PROMPT__ || null : null;

const promptListeners = new Set<() => void>();

if (typeof window !== 'undefined') {
  const handlePrompt = (e: Event) => {
    e.preventDefault();
    cachedPrompt = e as BeforeInstallPromptEvent;
    window.__PWA_DEFERRED_PROMPT__ = cachedPrompt;
    promptListeners.forEach((fn) => fn());
  };

  window.addEventListener('beforeinstallprompt', handlePrompt);
  window.addEventListener('pwa-prompt-ready', () => {
    if (window.__PWA_DEFERRED_PROMPT__) {
      cachedPrompt = window.__PWA_DEFERRED_PROMPT__;
      promptListeners.forEach((fn) => fn());
    }
  });

  window.addEventListener('appinstalled', () => {
    cachedPrompt = null;
    window.__PWA_DEFERRED_PROMPT__ = null;
    promptListeners.forEach((fn) => fn());
  });
}

const checkIsStandalone = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    document.referrer.includes('android-app://')
  );
};

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => cachedPrompt || (typeof window !== 'undefined' ? window.__PWA_DEFERRED_PROMPT__ || null : null)
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(checkIsStandalone);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    setIsInstalled(checkIsStandalone());

    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const syncState = () => {
      const p = cachedPrompt || (typeof window !== 'undefined' ? window.__PWA_DEFERRED_PROMPT__ || null : null);
      setDeferredPrompt(p);
      setIsInstalled(checkIsStandalone());
    };

    syncState();
    promptListeners.add(syncState);
    return () => {
      promptListeners.delete(syncState);
    };
  }, []);

  const markAsInstalled = useCallback(() => {
    setIsInstalled(true);
    cachedPrompt = null;
    if (typeof window !== 'undefined') {
      window.__PWA_DEFERRED_PROMPT__ = null;
    }
    setDeferredPrompt(null);
    promptListeners.forEach((fn) => fn());
  }, []);

  // 1-Click Install triggering browser native prompt directly within user gesture
  const install = useCallback(async (): Promise<{ outcome: 'accepted' | 'dismissed' | 'manual'; isIOS: boolean }> => {
    const promptEvent = cachedPrompt || (typeof window !== 'undefined' ? window.__PWA_DEFERRED_PROMPT__ || null : null);

    if (promptEvent) {
      try {
        // Trigger within user gesture
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === 'accepted') {
          cachedPrompt = null;
          if (typeof window !== 'undefined') {
            window.__PWA_DEFERRED_PROMPT__ = null;
          }
          setDeferredPrompt(null);
          markAsInstalled();
          return { outcome: 'accepted', isIOS: false };
        }
        return { outcome: 'dismissed', isIOS: false };
      } catch (err) {
        console.warn('Install prompt error:', err);
      }
    }

    return { outcome: 'manual', isIOS };
  }, [isIOS, markAsInstalled]);

  return {
    isInstallable: !!deferredPrompt || (typeof window !== 'undefined' && !!window.__PWA_DEFERRED_PROMPT__),
    isInstalled,
    isIOS,
    install,
    markAsInstalled,
    deferredPrompt
  };
}
