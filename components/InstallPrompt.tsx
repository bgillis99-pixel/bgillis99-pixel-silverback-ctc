import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

export const InstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      return;
    }
    setIsVisible(false);
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the A2HS prompt');
    } else {
      console.log('User dismissed the A2HS prompt');
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-20 right-4 z-[200] bg-[#1f2833] border-2 border-[#66fcf1] rounded-2xl shadow-2xl p-4 max-w-sm animate-in fade-in slide-in-from-bottom-5">
      <div className="flex items-start gap-4">
        <div className="p-2 bg-black rounded-lg border border-[#333]">
           <Download size={24} className="text-[#66fcf1]" />
        </div>
        <div>
          <h3 className="text-sm font-black text-white uppercase tracking-wider">Install NORCAL HUD</h3>
          <p className="text-xs text-[#45a29e] mt-1">Add to home screen for quick orbital access.</p>
        </div>
        <button onClick={handleDismiss} className="ml-auto text-[#45a29e] hover:text-white">
           <X size={18} />
        </button>
      </div>
      <button 
        onClick={handleInstallClick} 
        className="w-full mt-4 py-2 bg-[#66fcf1] text-black rounded-lg font-black text-[10px] uppercase tracking-widest shadow-lg"
      >
        Install App
      </button>
    </div>
  );
};
