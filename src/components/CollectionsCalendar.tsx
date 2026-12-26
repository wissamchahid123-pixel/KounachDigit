import React, { useState } from 'react';
import { CalendarClock, MessageCircle } from 'lucide-react';
import type { Language, Sale, StoreData } from '../types';
import { translations } from '../i18n/translations';
import { buildReminderWhatsAppUrl } from '../utils/whatsapp';

interface CollectionsCalendarProps {
  data: StoreData;
  lang: Language;
}

type Bucket = 'today' | 'thisWeek' | 'overdue';

export const CollectionsCalendar: React.FC<CollectionsCalendarProps> = ({ data, lang }) => {
  const t = translations[lang];
  const [bucket, setBucket] = useState<Bucket>('today');

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekEnd = new Date(today.getTime() + 7 * 86400000);

  const creditSales = data.sales.filter(
    (s) => s.status === 'completed' && s.remainingAmount > 0 && s.dueDate
  );

  const categorized: Record<Bucket, Sale[]> = {
    today: [],
    thisWeek: [],
    overdue: [],
  };

  for (const sale of creditSales) {
    const due = new Date(sale.dueDate!);
    due.setHours(0, 0, 0, 0);
    if (due.getTime() < today.getTime()) {
      categorized.overdue.push(sale);
    } else if (due.getTime() === today.getTime()) {
      categorized.today.push(sale);
    } else if (due.getTime() <= weekEnd.getTime()) {
      categorized.thisWeek.push(sale);
    }
  }

  const totals: Record<Bucket, number> = {
    today: categorized.today.reduce((s, x) => s + x.remainingAmount, 0),
    thisWeek: categorized.thisWeek.reduce((s, x) => s + x.remainingAmount, 0),
    overdue: categorized.overdue.reduce((s, x) => s + x.remainingAmount, 0),
  };

  const tabs: { id: Bucket; label: string; badgeClass: string }[] = [
    { id: 'today', label: t.dueToday, badgeClass: 'bg-teal-100 text-teal-800' },
    { id: 'thisWeek', label: t.dueThisWeek, badgeClass: 'bg-amber-100 text-amber-800' },
    { id: 'overdue', label: t.dueOverdue, badgeClass: 'bg-rose-100 text-rose-800' },
  ];

  const activeList = categorized[bucket];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-teal-700" />
          {t.collectionsWeekTitle}
        </h3>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setBucket(tab.id)}
            className={`p-2.5 rounded-xl border text-start transition cursor-pointer ${
              bucket === tab.id
                ? 'border-teal-600 bg-teal-50/50'
                : 'border-slate-100 bg-slate-50 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-semibold text-slate-600 truncate">{tab.label}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${tab.badgeClass}`}>
                {categorized[tab.id].length}
              </span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1">
              {totals[tab.id].toFixed(2)} {data.profile.currency}
            </div>
          </button>
        ))}
      </div>

      {activeList.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-4">{t.noCollectionsDue}</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {activeList.map((sale) => (
            <div key={sale.id} className="py-2.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {sale.clientName || t.walkInClient} · <span className="text-slate-500">{sale.invoiceNumber}</span>
                </p>
                <p className="text-[11px] text-slate-500">
                  {t.dueDate}: {sale.dueDate} · {t.remaining}:{' '}
                  <strong className="text-amber-700">
                    {sale.remainingAmount.toFixed(2)} {data.profile.currency}
                  </strong>
                </p>
              </div>
              {sale.clientPhone && (
                <a
                  href={buildReminderWhatsAppUrl(
                    sale.clientName || '',
                    sale.clientPhone,
                    sale.remainingAmount,
                    sale.dueDate,
                    data.profile,
                    lang
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center gap-1 shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
