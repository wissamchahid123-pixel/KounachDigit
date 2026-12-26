import React, { useState } from 'react';
import { Truck, Plus, Banknote, ChevronDown, ChevronUp } from 'lucide-react';
import type { Language, StoreData, Supplier, SupplierPurchase } from '../types';
import { translations } from '../i18n/translations';

interface SuppliersSectionProps {
  data: StoreData;
  lang: Language;
  onAddSupplier: (supplier: Supplier) => void;
  onAddSupplierPurchase: (purchase: SupplierPurchase) => void;
  onRecordSupplierPayment: (purchaseId: string, amount: number) => void;
}

export const SuppliersSection: React.FC<SuppliersSectionProps> = ({
  data,
  lang,
  onAddSupplier,
  onAddSupplierPurchase,
  onRecordSupplierPayment,
}) => {
  const t = translations[lang];
  const suppliers = data.suppliers || [];
  const purchases = data.supplierPurchases || [];

  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [desc, setDesc] = useState('');
  const [total, setTotal] = useState('');
  const [advance, setAdvance] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [payInputs, setPayInputs] = useState<Record<string, string>>({});

  const handleCreateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddSupplier({
      id: `sup_${Date.now()}`,
      storeId: data.profile.id,
      name: name.trim(),
      phone: phone.trim(),
      createdAt: new Date().toISOString(),
    });
    setName('');
    setPhone('');
    setShowAddSupplier(false);
  };

  const handleCreatePurchase = (supplier: Supplier, e: React.FormEvent) => {
    e.preventDefault();
    const tot = Number(total) || 0;
    const adv = Math.min(tot, Math.max(0, Number(advance) || 0));
    if (tot <= 0) return;

    onAddSupplierPurchase({
      id: `sp_${Date.now()}`,
      reference: `ACH-${100 + purchases.length + 1}`,
      storeId: data.profile.id,
      supplierId: supplier.id,
      supplierName: supplier.name,
      description: desc.trim() || 'Stock',
      totalAmount: tot,
      advancePaid: adv,
      remainingAmount: Math.max(0, tot - adv),
      dueDate: dueDate || undefined,
      payments:
        adv > 0
          ? [{ id: `spay_${Date.now()}`, amount: adv, date: new Date().toISOString(), method: 'cash' }]
          : [],
      createdAt: new Date().toISOString(),
    });
    setDesc('');
    setTotal('');
    setAdvance('');
    setDueDate('');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Truck className="w-4 h-4 text-teal-700" />
          {t.suppliersSubTab}
        </h3>
        <button
          onClick={() => setShowAddSupplier(!showAddSupplier)}
          className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t.addSupplier}
        </button>
      </div>

      {showAddSupplier && (
        <form onSubmit={handleCreateSupplier} className="bg-white p-4 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.supplierName}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.clientPhone}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
          />
          <button type="submit" className="py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold cursor-pointer">
            {t.save}
          </button>
        </form>
      )}

      {suppliers.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-400 border border-slate-100">
          {t.noSuppliers}
        </div>
      ) : (
        <div className="space-y-3">
          {suppliers.map((sup) => {
            const supPurchases = purchases.filter((p) => p.supplierId === sup.id);
            const debt = supPurchases.reduce((s, p) => s + p.remainingAmount, 0);
            const isExpanded = expandedId === sup.id;

            return (
              <div key={sup.id} className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                <div
                  onClick={() => setExpandedId(isExpanded ? null : sup.id)}
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/60"
                >
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{sup.name}</h4>
                    <p className="text-xs text-slate-500">{sup.phone}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-end">
                      <div className="text-[11px] text-slate-400">{t.outgoingDebt}</div>
                      <div className={`font-bold text-sm ${debt > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {debt.toFixed(2)} {data.profile.currency}
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 p-4 bg-slate-50/50 space-y-4">
                    <form onSubmit={(e) => handleCreatePurchase(sup, e)} className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                      <div className="text-xs font-bold text-slate-700">{t.newSupplierPurchase}</div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          required
                          value={desc}
                          onChange={(e) => setDesc(e.target.value)}
                          placeholder={t.purchaseDesc}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs outline-none"
                        />
                        <input
                          type="number"
                          required
                          min="1"
                          value={total}
                          onChange={(e) => setTotal(e.target.value)}
                          placeholder={t.total}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs outline-none"
                        />
                        <input
                          type="number"
                          min="0"
                          value={advance}
                          onChange={(e) => setAdvance(e.target.value)}
                          placeholder={t.advancePaid}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs outline-none"
                        />
                        <input
                          type="date"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs outline-none"
                        />
                      </div>
                      <button type="submit" className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold cursor-pointer">
                        {t.save}
                      </button>
                    </form>

                    <div className="space-y-2">
                      {supPurchases.map((p) => (
                        <div key={p.id} className="bg-white p-3 rounded-xl border border-slate-200/70 space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-800">{p.reference} · {p.description}</span>
                            <span className="text-slate-400">{p.createdAt.slice(0, 10)}</span>
                          </div>
                          <div className="flex flex-wrap gap-3 text-xs">
                            <span>{t.total}: <strong>{p.totalAmount.toFixed(2)}</strong></span>
                            <span className="text-emerald-700">{t.advancePaid}: <strong>{p.advancePaid.toFixed(2)}</strong></span>
                            <span className="text-rose-600">{t.remaining}: <strong>{p.remainingAmount.toFixed(2)}</strong></span>
                            {p.dueDate && <span className="text-slate-500">{t.dueDate}: {p.dueDate}</span>}
                          </div>
                          {p.remainingAmount > 0 && (
                            <div className="flex gap-2 pt-1">
                              <input
                                type="number"
                                min="1"
                                max={p.remainingAmount}
                                value={payInputs[p.id] || ''}
                                onChange={(e) => setPayInputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                                placeholder={t.amountToPay}
                                className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs outline-none"
                              />
                              <button
                                onClick={() => {
                                  const amt = Number(payInputs[p.id]);
                                  if (amt > 0) {
                                    onRecordSupplierPayment(p.id, amt);
                                    setPayInputs((prev) => ({ ...prev, [p.id]: '' }));
                                  }
                                }}
                                className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                              >
                                <Banknote className="w-3.5 h-3.5" />
                                {t.recordPayment}
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
