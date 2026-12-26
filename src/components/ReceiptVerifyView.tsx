import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { KounachLogo } from './KounachLogo';
import type { Language, Sale, StoreProfile } from '../types';
import { translations } from '../i18n/translations';

interface ReceiptVerifyViewProps {
  sale: Sale;
  store: StoreProfile;
  lang: Language;
  onBack?: () => void;
}

export const ReceiptVerifyView: React.FC<ReceiptVerifyViewProps> = ({
  sale,
  store,
  lang,
  onBack,
}) => {
  const t = translations[lang];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-6 space-y-5">
        <div className="text-center border-b border-dashed border-slate-200 pb-4">
          <KounachLogo className="w-12 h-12 mx-auto mb-2" />
          <h1 className="text-lg font-bold text-slate-900">{store.name}</h1>
          {store.phone && <p className="text-xs text-slate-500">{store.phone}</p>}
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {t.verifiedReceiptTitle}
          </div>
        </div>

        <div className="flex justify-between text-xs text-slate-600">
          <span>
            {t.invoiceNo}: <strong className="text-slate-900">{sale.invoiceNumber}</strong>
          </span>
          <span>{new Date(sale.createdAt).toLocaleDateString()}</span>
        </div>

        <div className="space-y-2 border-b border-dashed border-slate-200 pb-4">
          {sale.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-xs">
              <span>
                {item.productName}
                {item.variantLabel ? ` (${item.variantLabel})` : ''} ×{item.quantity}
              </span>
              <span className="font-semibold">
                {(item.unitPrice * item.quantity).toFixed(2)} {store.currency}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between font-bold text-slate-900">
            <span>{t.total}</span>
            <span>{sale.totalAmount.toFixed(2)} {store.currency}</span>
          </div>
          <div className="flex justify-between text-xs text-emerald-700">
            <span>{t.advancePaid}</span>
            <span>{sale.advancePaid.toFixed(2)} {store.currency}</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-amber-700">
            <span>{t.remaining}</span>
            <span>{sale.remainingAmount.toFixed(2)} {store.currency}</span>
          </div>
        </div>

        {sale.payments.length > 0 && (
          <div className="bg-slate-50 rounded-2xl p-3.5 space-y-2">
            <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-700" />
              {t.paymentHistory}
            </div>
            {sale.payments.map((p) => (
              <div key={p.id} className="flex justify-between text-xs text-slate-600">
                <span>{new Date(p.date).toLocaleDateString()}</span>
                <span className="font-semibold text-emerald-700">
                  +{p.amount.toFixed(2)} {store.currency}
                </span>
              </div>
            ))}
          </div>
        )}

        {onBack && (
          <button
            onClick={onBack}
            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            {t.appName}
          </button>
        )}
      </div>
    </div>
  );
};
