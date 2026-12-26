import React, { useState } from 'react';
import { UserPlus, AlertTriangle, MessageCircle, Banknote, ChevronDown, ChevronUp } from 'lucide-react';
import type { Client, Language, StoreData, Supplier, SupplierPurchase } from '../../types';
import { translations } from '../../i18n/translations';
import { buildReminderWhatsAppUrl } from '../../utils/whatsapp';
import { SuppliersSection } from '../SuppliersSection';

interface ClientsTabProps {
  data: StoreData;
  lang: Language;
  onAddClient: (client: Client) => void;
  onRecordPayment: (saleId: string, amount: number) => void;
  onAddSupplier: (supplier: Supplier) => void;
  onAddSupplierPurchase: (purchase: SupplierPurchase) => void;
  onRecordSupplierPayment: (purchaseId: string, amount: number) => void;
}

export const ClientsTab: React.FC<ClientsTabProps> = ({
  data,
  lang,
  onAddClient,
  onRecordPayment,
  onAddSupplier,
  onAddSupplierPurchase,
  onRecordSupplierPayment,
}) => {
  const t = translations[lang];
  const [subTab, setSubTab] = useState<'clients' | 'suppliers'>('clients');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [creditLimit, setCreditLimit] = useState('1000');
  const [expandedClient, setExpandedClient] = useState<string | null>(null);
  const [paymentInputs, setPaymentInputs] = useState<Record<string, string>>({});

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddClient({
      id: `cli_${Date.now()}`,
      storeId: data.profile.id,
      name: name.trim(),
      phone: phone.trim(),
      creditLimit: Number(creditLimit) || 0,
      createdAt: new Date().toISOString(),
    });
    setName('');
    setPhone('');
    setCreditLimit('1000');
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl w-fit">
        <button
          onClick={() => setSubTab('clients')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            subTab === 'clients' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-500'
          }`}
        >
          {t.clientsSubTab}
        </button>
        <button
          onClick={() => setSubTab('suppliers')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            subTab === 'suppliers' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-500'
          }`}
        >
          {t.suppliersSubTab}
        </button>
      </div>

      {subTab === 'suppliers' ? (
        <SuppliersSection
          data={data}
          lang={lang}
          onAddSupplier={onAddSupplier}
          onAddSupplierPurchase={onAddSupplierPurchase}
          onRecordSupplierPayment={onRecordSupplierPayment}
        />
      ) : (
        <>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">{t.tabClients}</h2>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          {t.addClient}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.clientName}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-600"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.clientPhone}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-600"
          />
          <input
            type="number"
            min="0"
            value={creditLimit}
            onChange={(e) => setCreditLimit(e.target.value)}
            placeholder={t.creditLimit}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-600"
          />
          <button
            type="submit"
            className="py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 cursor-pointer"
          >
            {t.save}
          </button>
        </form>
      )}

      {data.clients.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-400 border border-slate-100">
          {t.noClients}
        </div>
      ) : (
        <div className="space-y-3">
          {data.clients.map((client) => {
            const clientSales = data.sales.filter(
              (s) => s.status === 'completed' && s.clientId === client.id
            );
            const totalDebt = clientSales.reduce((sum, s) => sum + s.remainingAmount, 0);
            const isExceeded = client.creditLimit > 0 && totalDebt > client.creditLimit;
            const isNear = !isExceeded && client.creditLimit > 0 && totalDebt >= client.creditLimit * 0.8;
            const isExpanded = expandedClient === client.id;
            const nextDue = clientSales.find((s) => s.remainingAmount > 0 && s.dueDate)?.dueDate;

            return (
              <div key={client.id} className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                <div
                  onClick={() => setExpandedClient(isExpanded ? null : client.id)}
                  className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/60"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-slate-900 text-sm">{client.name}</h3>
                      {isExceeded && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> {t.limitExceeded}
                        </span>
                      )}
                      {isNear && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          {t.limitNear}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {client.phone} · {t.creditLimit}: {client.creditLimit} {data.profile.currency}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-end">
                      <div className="text-xs text-slate-400">{t.currentDebt}</div>
                      <div className={`font-bold text-sm ${totalDebt > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                        {totalDebt.toFixed(2)} {data.profile.currency}
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 p-4 bg-slate-50/50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">{t.creditHistory}</span>
                      {totalDebt > 0 && client.phone && (
                        <a
                          href={buildReminderWhatsAppUrl(
                            client.name,
                            client.phone,
                            totalDebt,
                            nextDue,
                            data.profile,
                            lang
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {t.sendReminder}
                        </a>
                      )}
                    </div>

                    {clientSales.length === 0 ? (
                      <p className="text-xs text-slate-400">{t.noSalesToday}</p>
                    ) : (
                      <div className="space-y-2">
                        {clientSales.map((sale) => (
                          <div key={sale.id} className="bg-white p-3 rounded-xl border border-slate-200/70 space-y-2">
                            <div className="flex justify-between text-xs">
                              <span className="font-bold text-slate-800">{sale.invoiceNumber}</span>
                              <span className="text-slate-400">{sale.createdAt.slice(0, 10)}</span>
                            </div>
                            <div className="text-[11px] text-slate-600">
                              {sale.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}
                            </div>
                            <div className="flex flex-wrap gap-3 text-xs pt-1">
                              <span>{t.total}: <strong>{sale.totalAmount.toFixed(2)}</strong></span>
                              <span className="text-emerald-700">{t.advancePaid}: <strong>{sale.advancePaid.toFixed(2)}</strong></span>
                              <span className="text-amber-700">{t.remaining}: <strong>{sale.remainingAmount.toFixed(2)}</strong></span>
                              {sale.dueDate && <span className="text-slate-500">{t.dueDate}: {sale.dueDate}</span>}
                            </div>

                            {sale.remainingAmount > 0 && (
                              <div className="flex gap-2 pt-2">
                                <input
                                  type="number"
                                  min="1"
                                  max={sale.remainingAmount}
                                  value={paymentInputs[sale.id] || ''}
                                  onChange={(e) =>
                                    setPaymentInputs((prev) => ({ ...prev, [sale.id]: e.target.value }))
                                  }
                                  placeholder={t.amountToPay}
                                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white outline-none"
                                />
                                <button
                                  onClick={() => {
                                    const amt = Number(paymentInputs[sale.id]);
                                    if (amt > 0) {
                                      onRecordPayment(sale.id, amt);
                                      setPaymentInputs((prev) => ({ ...prev, [sale.id]: '' }));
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
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
        </>
      )}
    </div>
  );
};
