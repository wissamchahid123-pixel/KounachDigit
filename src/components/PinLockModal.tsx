import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import type { Language } from '../types';
import { translations } from '../i18n/translations';

interface PinLockModalProps {
  lang: Language;
  expectedPin: string;
  onUnlock: () => void;
}

export const PinLockModal: React.FC<PinLockModalProps> = ({ lang, expectedPin, onUnlock }) => {
  const t = translations[lang];
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === expectedPin) {
      onUnlock();
    } else {
      setError(true);
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 w-full max-w-xs text-center shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center mx-auto mb-3">
          <Lock className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">{t.unlockTitle}</h3>
        {error && <p className="text-xs text-rose-600 mb-2">{t.wrongPin}</p>}
        <form onSubmit={handleSubmit} className="space-y-3 mt-4">
          <input
            type="password"
            maxLength={4}
            autoFocus
            value={pin}
            onChange={(e) => {
              setError(false);
              setPin(e.target.value.replace(/\D/g, ''));
            }}
            placeholder="••••"
            className="w-full text-center text-2xl tracking-[0.6em] py-3 rounded-xl border border-slate-200 focus:border-teal-600 outline-none"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-teal-700 text-white font-semibold text-sm hover:bg-teal-800 transition cursor-pointer"
          >
            {t.unlockBtn}
          </button>
        </form>
      </div>
    </div>
  );
};
