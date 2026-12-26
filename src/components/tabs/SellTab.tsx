import React, { useMemo, useState } from 'react';
import { Search, Plus, Minus, Trash2, CheckCircle2, CreditCard, Banknote, ArrowRightLeft, Clock, ScanBarcode } from 'lucide-react';
import type { Language, PaymentMethod, Product, Sale, SaleItem, StoreData, UserAccount } from '../../types';
import { translations } from '../../i18n/translations';
import { BarcodeScannerModal } from '../BarcodeScannerModal';

interface SellTabProps {
  data: StoreData;
  user: UserAccount;
  lang: Language;
  onCompleteSale: (sale: Sale) => void;
}

export const SellTab: React.FC<SellTabProps> = ({ data, user, lang, onCompleteSale }) => {
  const t = translations[lang];
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [clientId, setClientId] = useState('');
  const [advancePaid, setAdvancePaid] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [scanFeedback, setScanFeedback] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data.products;
    return data.products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [data.products, search]);

  const totalAmount = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const parsedAdvance =
    paymentMethod === 'credit' ? Math.min(totalAmount, Math.max(0, Number(advancePaid) || 0)) : totalAmount;
  const remainingAmount = Math.max(0, totalAmount - parsedAdvance);

  const addToCart = (product: Product, variantId?: string, variantLabel?: string) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.variantId === variantId
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          variantId,
          variantLabel,
          sku: product.sku,
          quantity: 1,
          unitPrice: product.sellingPrice,
          purchasePrice: product.purchasePrice,
        },
      ];
    });
  };

  const updateQty = (idx: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === idx ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const selectedClient = data.clients.find((c) => c.id === clientId);
    const invoiceNumber = `FAC-${1000 + data.sales.length + 1}`;
    const newSale: Sale = {
      id: `sale_${Date.now()}`,
      invoiceNumber,
      storeId: data.profile.id,
      cashierId: user.id,
      cashierName: user.name,
      clientId: selectedClient?.id,
      clientName: selectedClient?.name,
      clientPhone: selectedClient?.phone,
      items: cart,
      totalAmount,
      paymentMethod,
      advancePaid: parsedAdvance,
      remainingAmount,
      dueDate: paymentMethod === 'credit' && dueDate ? dueDate : undefined,
      payments:
        parsedAdvance > 0
          ? [
              {
                id: `pay_${Date.now()}`,
                amount: parsedAdvance,
                date: new Date().toISOString(),
                method: paymentMethod === 'credit' ? 'cash' : paymentMethod,
                note: paymentMethod === 'credit' ? 'Avance' : 'Paiement complet',
              },
            ]
          : [],
      status: 'completed',
      createdAt: new Date().toISOString(),
    };
    onCompleteSale(newSale);
    setCart([]);
    setAdvancePaid('');
    setDueDate('');
    setClientId('');
    setPaymentMethod('cash');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Product Search & Grid */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute top-3.5 start-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchProductPlaceholder}
              className="w-full ps-10 pe-4 py-3 rounded-2xl bg-white border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none text-sm shadow-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowScanner(true)}
            className="px-4 py-3 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0"
          >
            <ScanBarcode className="w-4 h-4" />
            <span className="hidden sm:inline">{t.scanBarcode}</span>
          </button>
        </div>
        {scanFeedback && (
          <div className="text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-2 rounded-xl">
            {scanFeedback}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-bold text-slate-900 text-sm">{product.name}</h4>
                  <span className="text-xs font-bold text-teal-700 whitespace-nowrap">
                    {product.sellingPrice.toFixed(2)} {data.profile.currency}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {product.sku} · {t.stockQty}: {product.stock}
                </p>
              </div>

              {product.variants && product.variants.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => addToCart(product, v.id, v.label)}
                      className="px-2.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-medium transition cursor-pointer"
                    >
                      + {v.label} ({v.stock})
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  onClick={() => addToCart(product)}
                  className="w-full py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.tabSell}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Cart & Checkout */}
      <div className="lg:col-span-5">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 sticky top-4 space-y-4">
          {cart.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">{t.cartEmpty}</div>
          ) : (
            <>
              <div className="space-y-2.5 max-h-60 overflow-y-auto pe-1">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{item.productName}</p>
                      {item.variantLabel && <p className="text-[11px] text-slate-500">{item.variantLabel}</p>}
                      <p className="text-xs text-teal-700 font-semibold">
                        {(item.unitPrice * item.quantity).toFixed(2)} {data.profile.currency}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => updateQty(idx, -1)} className="p-1 rounded-lg bg-white border border-slate-200">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                      <button onClick={() => updateQty(idx, 1)} className="p-1 rounded-lg bg-white border border-slate-200">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => updateQty(idx, -item.quantity)} className="p-1 text-rose-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Payment Mode Quick Buttons */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">{t.paymentMethod}</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'cash', icon: Banknote, label: t.cash },
                      { id: 'card', icon: CreditCard, label: t.card },
                      { id: 'transfer', icon: ArrowRightLeft, label: t.transfer },
                      { id: 'credit', icon: Clock, label: t.credit },
                    ] as const
                  ).map(({ id, icon: Icon, label }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold flex flex-col items-center gap-1 border transition cursor-pointer ${
                        paymentMethod === id
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="truncate w-full text-center">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Client Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t.selectClient}</label>
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-teal-600"
                >
                  <option value="">{t.walkInClient}</option>
                  {data.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>

              {/* Credit Advance & Due Date */}
              {paymentMethod === 'credit' && (
                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-amber-50/70 border border-amber-200">
                  <div>
                    <label className="block text-[11px] font-semibold text-amber-900 mb-1">{t.advancePaid}</label>
                    <input
                      type="number"
                      min="0"
                      max={totalAmount}
                      value={advancePaid}
                      onChange={(e) => setAdvancePaid(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-2.5 py-2 rounded-xl border border-amber-200 bg-white text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-amber-900 mb-1">{t.dueDate}</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl border border-amber-200 bg-white text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Totals */}
              <div className="border-t border-slate-100 pt-3 space-y-1">
                <div className="flex justify-between text-base font-bold text-slate-900">
                  <span>{t.total}</span>
                  <span>{totalAmount.toFixed(2)} {data.profile.currency}</span>
                </div>
                {paymentMethod === 'credit' && (
                  <div className="flex justify-between text-xs font-semibold text-amber-700">
                    <span>{t.remaining}</span>
                    <span>{remainingAmount.toFixed(2)} {data.profile.currency}</span>
                  </div>
                )}
              </div>

              <button
                onClick={handleCheckout}
                className="w-full py-3.5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                {t.completeSale}
              </button>
            </>
          )}
        </div>
      </div>

      {showScanner && (
        <BarcodeScannerModal
          lang={lang}
          onClose={() => setShowScanner(false)}
          onDetected={(code) => {
            const match = data.products.find(
              (p) => p.sku.toLowerCase() === code.toLowerCase()
            );
            if (match) {
              addToCart(match);
              setScanFeedback(`${t.barcodeMatched} (${match.name})`);
            } else {
              setScanFeedback(`${t.barcodeNotFound}: ${code}`);
            }
            setShowScanner(false);
            setTimeout(() => setScanFeedback(''), 3000);
          }}
        />
      )}
    </div>
  );
};
