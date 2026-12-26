import React, { useState } from 'react';
import { X, MessageCircle, Printer, Link2, Check } from 'lucide-react';
import { KounachLogo } from './KounachLogo';
import type { Language, Sale, StoreProfile } from '../types';
import { translations } from '../i18n/translations';
import { buildInvoiceWhatsAppUrl } from '../utils/whatsapp';

interface InvoiceModalProps {
  sale: Sale;
  store: StoreProfile;
  lang: Language;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ sale, store, lang, onClose }) => {
  const t = translations[lang];
  const [copied, setCopied] = useState(false);
  const whatsappUrl = buildInvoiceWhatsAppUrl(sale, store, lang);
  const verifyUrl = `${window.location.origin}/?receipt=${encodeURIComponent(`${store.id}:${sale.id}`)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 no-print">
          <h3 className="font-bold text-slate-900">{t.invoiceTitle}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div className="text-center border-b border-dashed border-slate-200 pb-4">
            <KounachLogo className="w-11 h-11 mx-auto mb-2" />
            <h4 className="text-lg font-bold text-slate-900">{store.name}</h4>
            {store.address && <p className="text-xs text-slate-500">{store.address}</p>}
            {store.phone && <p className="text-xs text-slate-500">{store.phone}</p>}
            <div className="mt-2 flex justify-between text-xs text-slate-600">
              <span>{t.invoiceNo}: <strong>{sale.invoiceNumber}</strong></span>
              <span>{new Date(sale.createdAt).toLocaleDateString()}</span>
            </div>
            {sale.clientName && (
              <p className="text-xs text-slate-700 mt-1 font-medium">
                {t.clientName}: {sale.clientName}
              </p>
            )}
          </div>

          <div className="space-y-2">
            {sale.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start text-xs">
                <div>
                  <span className="font-medium text-slate-800">{item.productName}</span>
                  {item.variantLabel && <span className="text-slate-500"> ({item.variantLabel})</span>}
                  <div className="text-slate-400">
                    {item.quantity} × {item.unitPrice.toFixed(2)} {store.currency}
                  </div>
                </div>
                <span className="font-semibold text-slate-900">
                  {(item.quantity * item.unitPrice).toFixed(2)} {store.currency}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-200 pt-3 space-y-1.5">
            <div className="flex justify-between font-bold text-base text-slate-900">
              <span>{t.total}</span>
              <span>{sale.totalAmount.toFixed(2)} {store.currency}</span>
            </div>
            <div className="flex justify-between text-xs text-emerald-700">
              <span>{t.advancePaid}</span>
              <span>{sale.advancePaid.toFixed(2)} {store.currency}</span>
            </div>
            {sale.remainingAmount > 0 && (
              <div className="flex justify-between text-xs font-semibold text-amber-700">
                <span>{t.remaining}</span>
                <span>{sale.remainingAmount.toFixed(2)} {store.currency}</span>
              </div>
            )}
            {sale.dueDate && (
              <div className="flex justify-between text-xs text-slate-500">
                <span>{t.dueDate}</span>
                <span>{sale.dueDate}</span>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 pb-6 space-y-2 no-print">
          <div className="flex gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4" />
              {t.shareWhatsApp}
            </a>
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {t.printPdf}
            </button>
          </div>
          <button
            onClick={handleCopyLink}
            className="w-full py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
            {copied ? t.linkCopied : t.copyVerifyLink}
          </button>
        </div>
      </div>
    </div>
  );
};
