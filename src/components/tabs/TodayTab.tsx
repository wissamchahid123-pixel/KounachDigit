import React from 'react';
import {
  TrendingUp,
  Wallet,
  AlertTriangle,
  Clock,
  Receipt,
  RotateCcw,
  EyeOff,
} from 'lucide-react';
import type { Language, Sale, StoreData, UserAccount } from '../../types';
import { translations } from '../../i18n/translations';
import { CollectionsCalendar } from '../CollectionsCalendar';

interface TodayTabProps {
  data: StoreData;
  user: UserAccount;
  lang: Language;
  onViewInvoice: (sale: Sale) => void;
  onCancelSale: (saleId: string) => void;
}

export const TodayTab: React.FC<TodayTabProps> = ({
  data,
  user,
  lang,
  onViewInvoice,
  onCancelSale,
}) => {
  const t = translations[lang];
  const todayStr = new Date().toISOString().slice(0, 10);
  const activeSales = data.sales.filter((s) => s.status === 'completed');
  const todaySales = activeSales.filter((s) => s.createdAt.startsWith(todayStr));

  const todayRevenue = todaySales.reduce((sum, s) => sum + s.totalAmount, 0);
  const todayProfit = todaySales.reduce((sum, s) => {
    const cost = s.items.reduce((c, item) => c + item.purchasePrice * item.quantity, 0);
    return sum + (s.totalAmount - cost);
  }, 0);

  const totalReceivables = activeSales.reduce((sum, s) => sum + s.remainingAmount, 0);
  const totalSupplierDebt = (data.supplierPurchases || []).reduce((sum, p) => sum + p.remainingAmount, 0);
  const lowStockProducts = data.products.filter((p) => p.stock <= p.minThreshold);

  const byMethod = {
    cash: todaySales.filter((s) => s.paymentMethod === 'cash').reduce((a, b) => a + b.advancePaid, 0),
    card: todaySales.filter((s) => s.paymentMethod === 'card').reduce((a, b) => a + b.advancePaid, 0),
    transfer: todaySales.filter((s) => s.paymentMethod === 'transfer').reduce((a, b) => a + b.advancePaid, 0),
    credit: todaySales.filter((s) => s.paymentMethod === 'credit').reduce((a, b) => a + b.remainingAmount, 0),
  };

  const hideProfit = user.role === 'cashier' && user.hideNetProfitForCashier;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>{t.todayRevenue}</span>
            <TrendingUp className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900">
            {todayRevenue.toFixed(2)} <span className="text-xs font-medium text-slate-400">{data.profile.currency}</span>
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>{t.todayProfit}</span>
            {hideProfit ? <EyeOff className="w-4 h-4 text-slate-400" /> : <Wallet className="w-4 h-4 text-emerald-600" />}
          </div>
          {hideProfit ? (
            <p className="text-sm font-medium text-slate-400 italic">{t.hiddenProfit}</p>
          ) : (
            <p className="text-xl sm:text-2xl font-bold text-emerald-700">
              {todayProfit.toFixed(2)} <span className="text-xs font-medium text-slate-400">{data.profile.currency}</span>
            </p>
          )}
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>{t.receivablesDue}</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-amber-700">
            {totalReceivables.toFixed(2)} <span className="text-xs font-medium text-slate-400">{data.profile.currency}</span>
          </p>
          {totalSupplierDebt > 0 && (
            <p className="text-[11px] text-rose-600 font-medium mt-1">
              {t.outgoingDebt}: {totalSupplierDebt.toFixed(2)} {data.profile.currency}
            </p>
          )}
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>{t.lowStockAlerts}</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-rose-600">{lowStockProducts.length}</p>
        </div>
      </div>

      {/* Payment Breakdown */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-xs">
        <h3 className="text-sm font-bold text-slate-800 mb-3">{t.paymentBreakdown}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(['cash', 'card', 'transfer', 'credit'] as const).map((m) => (
            <div key={m} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-xs text-slate-500 mb-1">{t[m]}</div>
              <div className="font-bold text-slate-900 text-sm">
                {byMethod[m].toFixed(2)} {data.profile.currency}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Collections Calendar: Today / This Week / Overdue */}
      <CollectionsCalendar data={data} lang={lang} />

      {/* Low Stock Discrete Alert List */}
      {lowStockProducts.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm mb-2">
            <AlertTriangle className="w-4 h-4" />
            <span>{t.lowStockAlerts}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStockProducts.map((p) => (
              <span
                key={p.id}
                className="px-3 py-1 rounded-full bg-white border border-amber-200 text-xs font-medium text-amber-900"
              >
                {p.name} ({p.stock})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Sales */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">{t.recentSales}</h3>
          <span className="text-xs text-slate-400">{data.sales.length}</span>
        </div>
        {data.sales.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">{t.noSalesToday}</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.sales.slice(0, 10).map((sale) => (
              <div key={sale.id} className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/60">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900">{sale.invoiceNumber}</span>
                    {sale.status === 'cancelled' && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-semibold">
                        {t.cancelled}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {sale.clientName || t.walkInClient} · {new Date(sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-end">
                    <div className="font-bold text-sm text-slate-900">
                      {sale.totalAmount.toFixed(2)} {data.profile.currency}
                    </div>
                    {sale.remainingAmount > 0 && sale.status === 'completed' && (
                      <div className="text-[11px] text-amber-700 font-medium">
                        {t.remaining}: {sale.remainingAmount.toFixed(2)}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => onViewInvoice(sale)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 transition cursor-pointer"
                    title={t.invoiceTitle}
                  >
                    <Receipt className="w-4 h-4" />
                  </button>
                  {sale.status === 'completed' && user.role === 'owner' && (
                    <button
                      onClick={() => onCancelSale(sale.id)}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition cursor-pointer"
                      title={t.cancelSale}
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
