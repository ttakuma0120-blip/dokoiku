import { useState, useEffect } from 'react';
import { IconX } from './Icons';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function PWAInstallBanner() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(() =>
    localStorage.getItem('pwaInstallDismissed') === '1'
  );
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window as Window & { MSStream?: unknown }).MSStream;
    setIsIOS(ios);

    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') { setPrompt(null); setDismissed(true); }
  };

  const handleDismiss = () => {
    localStorage.setItem('pwaInstallDismissed', '1');
    setDismissed(true);
  };

  if (isStandalone || dismissed) return null;

  if (isIOS && !prompt) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-40 max-w-lg mx-auto" style={{ padding: '0 0 env(safe-area-inset-bottom)' }}>
        <div
          className="mx-3 mb-3 rounded-2xl flex items-start gap-3 p-4"
          style={{ background: '#1B3828', boxShadow: '0 -4px 20px rgba(27,56,40,0.3)' }}
        >
          <img src="/icon-192.png" alt="icon" className="w-12 h-12 rounded-xl shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold" style={{ color: '#F6F2EC' }}>ホーム画面に追加する</p>
            <p className="text-xs mt-0.5 leading-relaxed" style={{ color: '#4A8C5C' }}>
              Safariの<span style={{ color: '#E85D3A' }}>「共有」→「ホーム画面に追加」</span>でアプリとして使えます
            </p>
          </div>
          <button onClick={handleDismiss} className="shrink-0">
            <IconX size={18} color="#4A8C5C" sw={2.5} />
          </button>
        </div>
      </div>
    );
  }

  if (prompt) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-40 max-w-lg mx-auto" style={{ padding: '0 0 env(safe-area-inset-bottom)' }}>
        <div
          className="mx-3 mb-3 rounded-2xl flex items-center gap-3 p-4"
          style={{ background: '#1B3828', boxShadow: '0 -4px 20px rgba(27,56,40,0.3)' }}
        >
          <img src="/icon-192.png" alt="icon" className="w-11 h-11 rounded-xl shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold" style={{ color: '#F6F2EC' }}>アプリとして使う</p>
            <p className="text-xs mt-0.5" style={{ color: '#4A8C5C' }}>ホーム画面に追加して快適に</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={handleDismiss} className="text-xs px-3 py-1.5 rounded-full" style={{ color: '#4A8C5C' }}>
              後で
            </button>
            <button
              onClick={handleInstall}
              className="text-xs font-bold px-4 py-2 rounded-full"
              style={{ background: '#E85D3A', color: 'white' }}
            >
              追加
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
