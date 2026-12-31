import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface SwStatus {
  type: string;
  cache?: string;
  version?: string;
  total: number;
  have: number;
  missing: string[];
  error?: string;
}

type CacheState = 'checking' | 'ready' | 'partial' | 'unsupported' | 'dev';

interface PwaContextValue {
  online: boolean;
  cacheState: CacheState;
  cacheHave: number;
  cacheTotal: number;
  cacheVersion: string;
  cacheMissing: string[];
  updateReady: boolean;
  applyUpdate: () => void;
  dismissUpdate: () => void;
  refreshCache: () => Promise<void>;
  canInstallPrompt: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  install: () => Promise<void>;
  installOpen: boolean;
  setInstallOpen: (open: boolean) => void;
}

const PwaContext = createContext<PwaContextValue | null>(null);

function detectStandalone(): boolean {
  try {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  } catch {
    return false;
  }
}

function detectIOS(): boolean {
  const ua = navigator.userAgent || '';
  const iDevice = /iPad|iPhone|iPod/.test(ua);
  const iPadOS = navigator.platform === 'MacIntel' && (navigator as Navigator & { maxTouchPoints?: number }).maxTouchPoints! > 1;
  return iDevice || iPadOS;
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const [online, setOnline] = useState<boolean>(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const [cacheState, setCacheState] = useState<CacheState>(import.meta.env.PROD ? 'checking' : 'dev');
  const [cacheHave, setCacheHave] = useState(0);
  const [cacheTotal, setCacheTotal] = useState(0);
  const [cacheVersion, setCacheVersion] = useState('');
  const [cacheMissing, setCacheMissing] = useState<string[]>([]);
  const [updateReady, setUpdateReady] = useState(false);
  const [canInstallPrompt, setCanInstallPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => detectStandalone());
  const [installOpen, setInstallOpen] = useState(false);
  const isIOS = useMemo(() => detectIOS(), []);

  const regRef = useRef<ServiceWorkerRegistration | null>(null);
  const activeRef = useRef<ServiceWorker | null>(null);
  const waitingRef = useRef<ServiceWorker | null>(null);
  const reloadingRef = useRef(false);
  const deferredRef = useRef<BeforeInstallPromptEvent | null>(null);

  const postToSw = useCallback((type: 'STATUS' | 'REFRESH'): Promise<SwStatus | null> => {
    return new Promise((resolve) => {
      let sw: ServiceWorker | null = null;
      try {
        sw = navigator.serviceWorker.controller || activeRef.current || regRef.current?.active || null;
      } catch {
        sw = null;
      }
      if (!sw) {
        resolve(null);
        return;
      }
      const channel = new MessageChannel();
      const timer = window.setTimeout(() => resolve(null), 5000);
      channel.port1.onmessage = (event: MessageEvent<SwStatus>) => {
        window.clearTimeout(timer);
        resolve(event.data);
      };
      try {
        sw.postMessage({ type }, [channel.port2]);
      } catch {
        window.clearTimeout(timer);
        resolve(null);
      }
    });
  }, []);

  const refreshCache = useCallback(async () => {
    if (!import.meta.env.PROD) return;
    if (!('serviceWorker' in navigator)) {
      setCacheState('unsupported');
      return;
    }
    setCacheState((prev) => (prev === 'dev' ? prev : 'checking'));
    let res = await postToSw('STATUS');
    if (!res) {
      try {
        const ready = await navigator.serviceWorker.ready;
        activeRef.current = ready.active;
        res = await postToSw('STATUS');
      } catch {
        res = null;
      }
    }
    if (res && res.type === 'STATUS' && res.total > 0) {
      setCacheHave(res.have);
      setCacheTotal(res.total);
      setCacheMissing(res.missing ?? []);
      setCacheVersion(res.version ?? '');
      setCacheState(res.have >= res.total ? 'ready' : res.have > 0 ? 'partial' : 'unsupported');
    } else {
      setCacheState('unsupported');
    }
  }, [postToSw]);

  const refreshCacheAndRetry = useCallback(async () => {
    if (!import.meta.env.PROD) return;
    const res = await postToSw('REFRESH');
    if (res && res.type === 'STATUS' && res.total > 0) {
      setCacheHave(res.have);
      setCacheTotal(res.total);
      setCacheMissing(res.missing ?? []);
      setCacheVersion(res.version ?? '');
      setCacheState(res.have >= res.total ? 'ready' : res.have > 0 ? 'partial' : 'unsupported');
    } else {
      await refreshCache();
    }
  }, [postToSw, refreshCache]);

  // Service worker registration (production only, so dev hot reload is never cached).
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    let cancelled = false;
    const onControllerChange = () => {
      if (reloadingRef.current) {
        reloadingRef.current = false;
        window.location.reload();
      }
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    (async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        if (cancelled) return;
        regRef.current = reg;
        const trackWorker = (worker: ServiceWorker | null) => {
          if (!worker) return;
          const check = () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              waitingRef.current = worker;
              setUpdateReady(true);
            }
          };
          check();
          worker.addEventListener('statechange', check);
        };
        if (reg.waiting && navigator.serviceWorker.controller) {
          waitingRef.current = reg.waiting;
          setUpdateReady(true);
        }
        trackWorker(reg.waiting);
        trackWorker(reg.installing);
        reg.addEventListener('updatefound', () => {
          trackWorker(reg.installing);
        });
        const ready = await navigator.serviceWorker.ready;
        if (cancelled) return;
        activeRef.current = ready.active;
        await refreshCache();
      } catch {
        if (!cancelled) setCacheState('unsupported');
      }
    })();

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, [refreshCache]);

  // Online/offline status.
  useEffect(() => {
    const goOnline = () => {
      setOnline(true);
      window.setTimeout(() => { void refreshCache(); }, 800);
    };
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [refreshCache]);

  // Install prompt capture + display-mode changes.
  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      deferredRef.current = event as BeforeInstallPromptEvent;
      setCanInstallPrompt(true);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setCanInstallPrompt(false);
      deferredRef.current = null;
      setInstallOpen(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    let mq: MediaQueryList | null = null;
    const onDisplayChange = () => setIsInstalled(detectStandalone());
    try {
      mq = window.matchMedia('(display-mode: standalone)');
      mq.addEventListener?.('change', onDisplayChange);
    } catch {
      /* ignore */
    }
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      mq?.removeEventListener?.('change', onDisplayChange);
    };
  }, []);

  const install = useCallback(async () => {
    if (detectStandalone()) {
      setIsInstalled(true);
      setInstallOpen(false);
      return;
    }
    const evt = deferredRef.current;
    if (evt && !isIOS) {
      try {
        await evt.prompt();
        const choice = await evt.userChoice;
        deferredRef.current = null;
        setCanInstallPrompt(false);
        if (choice.outcome === 'accepted') {
          setIsInstalled(true);
          setInstallOpen(false);
        }
        return;
      } catch {
        /* fall back to steps */
      }
    }
    setInstallOpen(true);
  }, [isIOS]);

  const applyUpdate = useCallback(() => {
    const waiting = waitingRef.current || regRef.current?.waiting;
    if (!waiting) {
      window.location.reload();
      return;
    }
    reloadingRef.current = true;
    waiting.postMessage({ type: 'SKIP_WAITING' });
    window.setTimeout(() => {
      if (reloadingRef.current) {
        reloadingRef.current = false;
        window.location.reload();
      }
    }, 1500);
  }, []);

  const dismissUpdate = useCallback(() => setUpdateReady(false), []);

  const value = useMemo<PwaContextValue>(
    () => ({
      online,
      cacheState,
      cacheHave,
      cacheTotal,
      cacheVersion,
      cacheMissing,
      updateReady,
      applyUpdate,
      dismissUpdate,
      refreshCache: refreshCacheAndRetry,
      canInstallPrompt,
      isInstalled,
      isIOS,
      install,
      installOpen,
      setInstallOpen,
    }),
    [online, cacheState, cacheHave, cacheTotal, cacheVersion, cacheMissing, updateReady, applyUpdate, dismissUpdate, refreshCacheAndRetry, canInstallPrompt, isInstalled, isIOS, install, installOpen],
  );

  return (
    <PwaContext.Provider value={value}>
      {children}
      <InstallModal />
    </PwaContext.Provider>
  );
}

export function usePwa(): PwaContextValue {
  const ctx = useContext(PwaContext);
  if (!ctx) throw new Error('usePwa must be used inside PwaProvider');
  return ctx;
}

function InstallModal() {
  const { installOpen, setInstallOpen, isIOS } = usePwa();
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!installOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInstallOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => closeRef.current?.focus(), 40);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [installOpen, setInstallOpen]);

  if (!installOpen) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setInstallOpen(false); }}>
      <div className="modal install-modal" role="dialog" aria-modal="true" aria-labelledby="install-title">
        <button ref={closeRef} type="button" className="icon-btn modal-close" onClick={() => setInstallOpen(false)} aria-label="Close install steps">
          <X size={20} aria-hidden="true" />
        </button>
        <div className="modal-icon" aria-hidden="true"><Download size={24} /></div>
        <p className="eyebrow">Install Pulse</p>
        <h2 id="install-title">Keep Pulse on your home screen.</h2>
        <p className="muted">Use it full screen, with no browser bar, and keep your study tools offline after one online visit.</p>

        <div className={isIOS ? 'install-step install-step-primary' : 'install-step'}>
          <h3><span className="step-badge"><Share size={16} aria-hidden="true" /></span> On iPhone or iPad (Safari)</h3>
          <ol>
            <li>Open Pulse in <strong>Safari</strong>.</li>
            <li>Tap the <strong>Share</strong> button (the square with an arrow pointing up).</li>
            <li>Scroll the menu and tap <strong>Add to Home Screen</strong>.</li>
            <li>Tap <strong>Add</strong> in the top corner. Pulse opens from its icon, full screen.</li>
          </ol>
          <p className="small">If you do not see Add to Home Screen, scroll the share sheet to the bottom and tap Edit Actions to turn it on.</p>
        </div>

        <div className="install-step">
          <h3><span className="step-badge"><Download size={16} aria-hidden="true" /></span> On Android (Chrome)</h3>
          <ol>
            <li>Open Pulse in <strong>Chrome</strong>.</li>
            <li>Tap the <strong>three-dot menu</strong>.</li>
            <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
            <li>Confirm <strong>Install</strong>. Pulse appears with its own icon.</li>
          </ol>
        </div>

        <div className="install-step">
          <h3><span className="step-badge"><Download size={16} aria-hidden="true" /></span> On a computer (Chrome or Edge)</h3>
          <ol>
            <li>Open Pulse in Chrome or Edge.</li>
            <li>Click the <strong>install icon</strong> in the address bar, or open the browser menu.</li>
            <li>Choose <strong>Install Pulse</strong>. It opens in its own window.</li>
          </ol>
        </div>

        <button type="button" className="btn btn-primary btn-block" onClick={() => setInstallOpen(false)}>Got it</button>
        <p className="small modal-foot">Pulse is a student-made tool for Rosemount High School HOSA and is not an official HOSA product.</p>
      </div>
    </div>
  );
}
