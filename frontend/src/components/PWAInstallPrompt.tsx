import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Share, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const triggerInstall = async (): Promise<'prompted' | 'ios' | 'unsupported'> => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return 'prompted';
    }
    if (isIOS) return 'ios';
    return 'unsupported';
  };

  return { deferredPrompt, isIOS, isStandalone, triggerInstall };
}

export function InstallAppButton({ className = '' }: { className?: string }) {
  const { isStandalone, triggerInstall } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isStandalone) return null;

  const handleClick = async () => {
    const res = await triggerInstall();
    if (res === 'ios' || res === 'unsupported') {
      setShowGuide(true);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleClick}
        className={`inline-flex items-center gap-1.5 rounded-xl border border-[#FE2C55]/30 bg-[#FFF1F4] px-3 py-2 text-xs font-bold text-[#FE2C55] hover:bg-[#FE2C55] hover:text-white transition ${className}`}
      >
        <Smartphone className="h-3.5 w-3.5" />
        <span>Add to Home</span>
      </motion.button>

      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
            onClick={() => setShowGuide(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', damping: 24, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-card"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#111111]">
                  Install QRCoder on Your Phone
                </h3>
                <button
                  onClick={() => setShowGuide(false)}
                  className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs text-neutral-600 leading-relaxed">
                Add QRCoder to your home screen for instant app-like access:
              </p>
              <div className="mt-4 space-y-3 text-xs text-neutral-700">
                <div className="flex items-center gap-3 rounded-xl bg-[#FFF1F4]/60 p-3">
                  <Share className="h-4 w-4 shrink-0 text-[#FE2C55]" />
                  <span>
                    <strong>iPhone / Safari:</strong> Tap the{' '}
                    <strong>Share</strong> button, then tap{' '}
                    <strong>Add to Home Screen</strong>.
                  </span>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-neutral-50 p-3">
                  <Download className="h-4 w-4 shrink-0 text-[#FE2C55]" />
                  <span>
                    <strong>Android / Chrome:</strong> Tap the browser menu{' '}
                    <strong>(⋮)</strong> and select{' '}
                    <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#FE2C55] py-2.5 text-xs font-bold text-white shadow-pink"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function PWAInstallPrompt() {
  const { deferredPrompt, isStandalone, triggerInstall } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (!deferredPrompt || isStandalone || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-[#FE2C55]/20 bg-white p-4 shadow-card flex items-center gap-3"
      >
        <div className="flex-1">
          <p className="text-sm font-bold text-[#111111]">Install QRCoder App</p>
          <p className="text-xs text-neutral-600">
            Add QRCoder to your desktop or home screen for instant access.
          </p>
        </div>
        <button
          onClick={() => triggerInstall()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FE2C55] px-3 py-2 text-xs font-semibold text-white hover:bg-[#E02449] transition"
        >
          <Download className="h-3.5 w-3.5" />
          Install
        </button>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss install prompt"
          className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
        >
          <X className="h-4 w-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
