import React, { useState } from 'react';
import { PackagePlus, AlertTriangle, Trash2, ScanBarcode } from 'lucide-react';
import type { Language, Product, ProductVariant, StoreData, UserAccount } from '../../types';
import { translations } from '../../i18n/translations';
import { BarcodeScannerModal } from '../BarcodeScannerModal';

interface StockTabProps {
  data: StoreData;
  user: UserAccount;
  lang: Language;
  onAddProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
}

export const StockTab: React.FC<StockTabProps> = ({
  data,
  user,
  lang,
  onAddProduct,
  onDeleteProduct,
}) => {
  const t = translations[lang];
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [minThreshold, setMinThreshold] = useState('3');
  const [variantLabel, setVariantLabel] = useState('');
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [showScanner, setShowScanner] = useState(false);

  const hideProfit = user.role === 'cashier' && user.hideNetProfitForCashier;

  const handleAddVariant = () => {
    if (!variantLabel.trim()) return;
    setVariants((prev) => [
      ...prev,
      { id: `var_${Date.now()}`, label: variantLabel.trim(), stock: Number(stock) || 5 },
    ]);
    setVariantLabel('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const totalVariantStock = variants.reduce((s, v) => s + v.stock, 0);
    onAddProduct({
      id: `prod_${Date.now()}`,
      storeId: data.profile.id,
      name: name.trim(),
      sku: sku.trim() || `SKU-${Date.now().toString().slice(-4)}`,
      category: category.trim() || 'Général',
      purchasePrice: Number(purchasePrice) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      stock: variants.length > 0 ? totalVariantStock : Number(stock) || 0,
      minThreshold: Number(minThreshold) || 3,
      variants: variants.length > 0 ? variants : undefined,
      updatedAt: new Date().toISOString(),
    });
    setName('');
    setSku('');
    setCategory('');
    setPurchasePrice('');
    setSellingPrice('');
    setVariants([]);
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">{t.tabStock}</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowScanner(true)}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <ScanBarcode className="w-4 h-4 text-teal-700" />
            {t.scanBarcode}
          </button>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <PackagePlus className="w-4 h-4" />
            {t.addProduct}
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleSave} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.productName}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-600"
            />
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder={t.sku}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-600"
            />
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={t.category}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-600"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input
              type="number"
              min="0"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
              placeholder={t.purchasePrice}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-600"
            />
            <input
              type="number"
              min="0"
              required
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              placeholder={t.sellingPrice}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-600"
            />
            <input
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder={t.stockQty}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-600"
            />
            <input
              type="number"
              min="0"
              value={minThreshold}
              onChange={(e) => setMinThreshold(e.target.value)}
              placeholder={t.minThreshold}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-600"
            />
          </div>

          {/* Simple Variants */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="text"
              value={variantLabel}
              onChange={(e) => setVariantLabel(e.target.value)}
              placeholder={t.variants}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none"
            />
            <button
              type="button"
              onClick={handleAddVariant}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              + {t.addVariant}
            </button>
            {variants.map((v) => (
              <span key={v.id} className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 text-xs">
                {v.label} ({v.stock})
              </span>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl text-xs text-slate-500">
              {t.cancel}
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold cursor-pointer">
              {t.save}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {data.products.map((product) => {
          const margin = product.sellingPrice - product.purchasePrice;
          const isLow = product.stock <= product.minThreshold;
          return (
            <div key={product.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-sm">{product.name}</h3>
                  {isLow && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> {t.lowStockBadge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {product.sku} · {product.category}
                </p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs">
                  <span className="font-semibold text-slate-800">
                    {t.sellingPrice}: {product.sellingPrice.toFixed(2)} {data.profile.currency}
                  </span>
                  {!hideProfit && (
                    <span className="text-emerald-700 font-semibold">
                      {t.netMargin}: +{margin.toFixed(2)} {data.profile.currency}
                    </span>
                  )}
                  <span className={`font-semibold ${isLow ? 'text-rose-600' : 'text-slate-600'}`}>
                    {t.stockQty}: {product.stock}
                  </span>
                </div>
              </div>
              {user.role === 'owner' && (
                <button
                  onClick={() => onDeleteProduct(product.id)}
                  className="p-2 h-fit rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  title={t.delete}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {showScanner && (
        <BarcodeScannerModal
          lang={lang}
          onClose={() => setShowScanner(false)}
          onDetected={(code) => {
            setSku(code);
            setShowAdd(true);
            setShowScanner(false);
          }}
        />
      )}
    </div>
  );
};
