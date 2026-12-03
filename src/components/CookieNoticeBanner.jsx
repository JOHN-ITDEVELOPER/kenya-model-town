import React, { useState, useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';

const STORAGE_KEY = 'kmtb_notice_accepted_v1';

export default function CookieNoticeBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const accepted = window.localStorage.getItem(STORAGE_KEY);
      if (!accepted) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const handleAccept = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Cookie and Terms Notice"
      className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-md z-40 rounded-2xl border border-emerald-700/60 bg-slate-900/95 backdrop-blur-md p-4 shadow-2xl text-xs text-slate-200"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-2.5 flex-1">
          <p className="leading-relaxed text-slate-300">
            We use essential browser storage for sign-in and site preferences (no advertising
            cookies). By continuing to use this site, you agree to our{' '}
            <a
              href="/terms"
              className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200 font-medium"
            >
              Terms of Use
            </a>{' '}
            and{' '}
            <a
              href="/privacy-policy"
              className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200 font-medium"
            >
              Privacy Policy
            </a>
            .
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleAccept}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition cursor-pointer"
            >
              Accept &amp; Continue
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
