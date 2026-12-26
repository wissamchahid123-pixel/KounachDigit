import React, { useState } from 'react';
import { Download, Printer, Tag, Shield, Store, Plus } from 'lucide-react';
import type { Language, Offer, StoreData, UserAccount } from '../../types';
import { translations } from '../../i18n/translations';
import { exportClientsCsv, exportSalesCsv, exportStockCsv } from '../../utils/export';

interface OffersTabProps {
  data: StoreData;
  user: UserAccount;
  lang: Language;
  onUpdateStoreProfile: (name: string, phone: string, address: string) => void;
  onToggleCashierHideProfit: (hide: boolean) => void;
  onAddOffer: (offer: Offer) => void;
}

export const OffersTab: React.FC<OffersTabProps> = ({
  data,
  user,
  lang,
  onUpdateStoreProfile,
  onToggleCashierHideProfit,
  onAddOffer,
}) => {
  const t = translations[lang];
  const [storeName, setStoreName] = useState(data.profile.name);
  const [storePhone, setStorePhone] = useState(data.profile.phone);
  const [storeAddress, setStoreAddress] = useState(data.profile.address);
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDesc, setOfferDesc] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStoreProfile(storeName, storePhone, storeAddress);
  };

  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim()) return;
    onAddOffer({
      id: `off_${Date.now()}`,
      storeId: data.profile.id,
      title: offerTitle.trim(),
      description: offerDesc.trim(),
      active: true,
    });
    setOfferTitle('');
    setOfferDesc('');
  };

  return (
    <div className="space-y-6">
      {/* 1-Click Exports */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <Download className="w-4 h-4 text-teal-700" />
          {t.exportsTitle}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            onClick={() => exportClientsCsv(data.clients, data.sales)}
            className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-teal-700" />
            {t.exportClientsCsv}
          </button>
          <button
            onClick={() => exportSalesCsv(data.sales)}
            className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-teal-700" />
            {t.exportSalesCsv}
          </button>
          <button
            onClick={() => exportStockCsv(data.products)}
            className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-teal-700" />
            {t.exportStockCsv}
          </button>
          <button
            onClick={() => window.print()}
            className="py-2.5 px-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.exportMonthlyPdf}
          </button>
        </div>
      </div>

      {/* Active Offers */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <Tag className="w-4 h-4 text-teal-700" />
          {t.activeOffers}
        </h3>
        <form onSubmit={handleAddOffer} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            value={offerTitle}
            onChange={(e) => setOfferTitle(e.target.value)}
            placeholder={t.offerTitle}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
          />
          <input
            type="text"
            value={offerDesc}
            onChange={(e) => setOfferDesc(e.target.value)}
            placeholder={t.offerDesc}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
          />
          <button
            type="submit"
            className="py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.addOffer}
          </button>
        </form>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {data.offers.map((offer) => (
            <div key={offer.id} className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-100">
              <h4 className="font-bold text-teal-900 text-sm">{offer.title}</h4>
              <p className="text-xs text-teal-700 mt-1">{offer.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Store Profile & Role Settings (Owner only) */}
      {user.role === 'owner' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form onSubmit={handleSaveProfile} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Store className="w-4 h-4 text-teal-700" />
              {t.storeSettings}
            </h3>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder={t.storeNamePlaceholder}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
            />
            <input
              type="tel"
              value={storePhone}
              onChange={(e) => setStorePhone(e.target.value)}
              placeholder={t.phonePlaceholder}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
            />
            <input
              type="text"
              value={storeAddress}
              onChange={(e) => setStoreAddress(e.target.value)}
              placeholder={t.addressPlaceholder}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold cursor-pointer">
              {t.save}
            </button>
          </form>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Shield className="w-4 h-4 text-teal-700" />
              {t.cashierSettings}
            </h3>
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 cursor-pointer">
              <span className="text-xs font-medium text-slate-700">{t.hideProfitLabel}</span>
              <input
                type="checkbox"
                checked={user.hideNetProfitForCashier}
                onChange={(e) => onToggleCashierHideProfit(e.target.checked)}
                className="w-4 h-4 accent-teal-700"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
