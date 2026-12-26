import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Package,
  Tag,
  Lock,
  LogOut,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { KounachLogo } from './components/KounachLogo';
import type {
  Client,
  Language,
  Offer,
  Product,
  Sale,
  StoreData,
  Supplier,
  SupplierPurchase,
  TabId,
  UserAccount,
} from './types';
import { translations } from './i18n/translations';
import {
  createEmptyStoreData,
  getSessionUser,
  getStoreData,
  saveSessionUser,
  saveStoreData,
} from './services/storage';
import { AuthScreen } from './components/AuthScreen';
import { PinLockModal } from './components/PinLockModal';
import { InvoiceModal } from './components/InvoiceModal';
import { ReceiptVerifyView } from './components/ReceiptVerifyView';
import { TodayTab } from './components/tabs/TodayTab';
import { ClientsTab } from './components/tabs/ClientsTab';
import { SellTab } from './components/tabs/SellTab';
import { StockTab } from './components/tabs/StockTab';
import { OffersTab } from './components/tabs/OffersTab';

export function App() {
  const [user, setUser] = useState<UserAccount | null>(() => getSessionUser());
  const [lang, setLang] = useState<Language>(
    () => (localStorage.getItem('kounach_lang_v1') as Language) || getSessionUser()?.preferredLanguage || 'ar'
  );
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [storeData, setStoreData] = useState<StoreData | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [activeInvoice, setActiveInvoice] = useState<Sale | null>(null);

  const receiptParam = new URLSearchParams(window.location.search).get('receipt');
  if (receiptParam && receiptParam.includes(':')) {
    const [rStoreId, rSaleId] = receiptParam.split(':');
    const rStore = getStoreData(rStoreId);
    const rSale = rStore?.sales.find((s) => s.id === rSaleId);
    if (rStore && rSale) {
      return (
        <ReceiptVerifyView
          sale={rSale}
          store={rStore.profile}
          lang={lang}
          onBack={() => {
            window.history.replaceState({}, '', window.location.pathname);
            window.location.reload();
          }}
        />
      );
    }
  }

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (user) {
      const loaded =
        getStoreData(user.storeId) ||
        createEmptyStoreData(user.storeId, 'Ma Boutique', '', '');
      setStoreData(loaded);
    } else {
      setStoreData(null);
    }
  }, [user]);

  const updateStore = (updater: (prev: StoreData) => StoreData) => {
    if (!storeData || !user) return;
    const next = updater(storeData);
    setStoreData(next);
    saveStoreData(user.storeId, next);
  };

  const handleChangeLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('kounach_lang_v1', newLang);
    document.documentElement.lang = newLang;
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    if (user) {
      const updatedUser = { ...user, preferredLanguage: newLang };
      setUser(updatedUser);
      saveSessionUser(updatedUser);
    }
  };

  const handleCompleteSale = (sale: Sale) => {
    updateStore((prev) => {
      const updatedProducts = prev.products.map((p) => {
        const soldItems = sale.items.filter((i) => i.productId === p.id);
        if (soldItems.length === 0) return p;
        const totalQty = soldItems.reduce((s, i) => s + i.quantity, 0);
        const updatedVariants = p.variants?.map((v) => {
          const vSold = soldItems
            .filter((i) => i.variantId === v.id)
            .reduce((s, i) => s + i.quantity, 0);
          return { ...v, stock: Math.max(0, v.stock - vSold) };
        });
        return {
          ...p,
          stock: Math.max(0, p.stock - totalQty),
          variants: updatedVariants,
        };
      });
      return {
        ...prev,
        products: updatedProducts,
        sales: [sale, ...prev.sales],
      };
    });
    setActiveInvoice(sale);
  };

  const handleCancelSale = (saleId: string) => {
    updateStore((prev) => {
      const target = prev.sales.find((s) => s.id === saleId);
      if (!target || target.status === 'cancelled') return prev;
      const updatedProducts = prev.products.map((p) => {
        const soldItems = target.items.filter((i) => i.productId === p.id);
        if (soldItems.length === 0) return p;
        const totalQty = soldItems.reduce((s, i) => s + i.quantity, 0);
        return { ...p, stock: p.stock + totalQty };
      });
      return {
        ...prev,
        products: updatedProducts,
        sales: prev.sales.map((s) => (s.id === saleId ? { ...s, status: 'cancelled' } : s)),
      };
    });
  };

  const handleRecordPayment = (saleId: string, amount: number) => {
    updateStore((prev) => ({
      ...prev,
      sales: prev.sales.map((s) => {
        if (s.id !== saleId) return s;
        const applied = Math.min(s.remainingAmount, amount);
        return {
          ...s,
          advancePaid: s.advancePaid + applied,
          remainingAmount: Math.max(0, s.remainingAmount - applied),
          payments: [
            ...s.payments,
            {
              id: `pay_${Date.now()}`,
              amount: applied,
              date: new Date().toISOString(),
              method: 'cash',
            },
          ],
        };
      }),
    }));
  };

  const handleAddClient = (client: Client) => {
    updateStore((prev) => ({ ...prev, clients: [client, ...prev.clients] }));
  };

  const handleAddSupplier = (supplier: Supplier) => {
    updateStore((prev) => ({
      ...prev,
      suppliers: [supplier, ...(prev.suppliers || [])],
    }));
  };

  const handleAddSupplierPurchase = (purchase: SupplierPurchase) => {
    updateStore((prev) => ({
      ...prev,
      supplierPurchases: [purchase, ...(prev.supplierPurchases || [])],
    }));
  };

  const handleRecordSupplierPayment = (purchaseId: string, amount: number) => {
    updateStore((prev) => ({
      ...prev,
      supplierPurchases: (prev.supplierPurchases || []).map((p) => {
        if (p.id !== purchaseId) return p;
        const applied = Math.min(p.remainingAmount, amount);
        return {
          ...p,
          advancePaid: p.advancePaid + applied,
          remainingAmount: Math.max(0, p.remainingAmount - applied),
          payments: [
            ...p.payments,
            { id: `spay_${Date.now()}`, amount: applied, date: new Date().toISOString(), method: 'cash' },
          ],
        };
      }),
    }));
  };

  const handleAddProduct = (product: Product) => {
    updateStore((prev) => ({ ...prev, products: [product, ...prev.products] }));
  };

  const handleDeleteProduct = (productId: string) => {
    updateStore((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
  };

  const handleAddOffer = (offer: Offer) => {
    updateStore((prev) => ({ ...prev, offers: [offer, ...prev.offers] }));
  };

  const handleUpdateStoreProfile = (name: string, phone: string, address: string) => {
    updateStore((prev) => ({
      ...prev,
      profile: { ...prev.profile, name, phone, address },
    }));
  };

  const handleToggleCashierHideProfit = (hide: boolean) => {
    if (!user) return;
    const updated = { ...user, hideNetProfitForCashier: hide };
    setUser(updated);
    saveSessionUser(updated);
  };

  const handleLogout = () => {
    saveSessionUser(null);
    setUser(null);
  };

  if (!user || !storeData) {
    return (
      <AuthScreen
        lang={lang}
        onChangeLang={handleChangeLang}
        onAuthenticated={(u) => {
          setUser(u);
          setLang(u.preferredLanguage);
        }}
      />
    );
  }

  const navItems: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'today', label: t.tabToday, icon: LayoutDashboard },
    { id: 'clients', label: t.tabClients, icon: Users },
    { id: 'sell', label: t.tabSell, icon: ShoppingBag },
    { id: 'stock', label: t.tabStock, icon: Package },
    { id: 'offers', label: t.tabOffers, icon: Tag },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* PC Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-e border-slate-200 p-4 justify-between no-print">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <KounachLogo className="w-10 h-10 shadow-xs" />
            <div className="min-w-0">
              <h1 className="font-bold text-slate-900 text-sm truncate">Kounach Digital</h1>
              <p className="text-[11px] text-slate-400 truncate">
                {t.storeTagline}
              </p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  activeTab === id
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-100">
          <button
            onClick={() => setIsLocked(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {t.lockScreen}
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {t.logout}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ps-64 flex flex-col min-h-screen pb-20 lg:pb-6">
        {/* Demo Banner */}
        {storeData.isDemo && (
          <div className="bg-amber-500 text-white text-xs font-semibold px-4 py-1.5 flex items-center justify-between no-print">
            <span>{t.demoBanner}</span>
            <button onClick={handleLogout} className="underline cursor-pointer">
              {t.exitDemo}
            </button>
          </div>
        )}

        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-30 no-print">
          <div className="flex items-center gap-2.5 lg:hidden">
            <KounachLogo className="w-8 h-8" />
            <span className="font-bold text-slate-900 text-sm truncate max-w-[140px]">
              Kounach Digital
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs">
            {isOnline ? (
              <span className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-medium">
                <Wifi className="w-3.5 h-3.5" /> {t.online}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full font-medium">
                <WifiOff className="w-3.5 h-3.5" /> {t.offline}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 rounded-xl p-0.5">
              {(['ar', 'fr', 'en'] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => handleChangeLang(l)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    lang === l ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsLocked(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700"
              title={t.lockScreen}
            >
              <Lock className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              className="lg:hidden p-2 rounded-xl bg-rose-50 text-rose-600"
              title={t.logout}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Tab Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">
          {activeTab === 'today' && (
            <TodayTab
              data={storeData}
              user={user}
              lang={lang}
              onViewInvoice={setActiveInvoice}
              onCancelSale={handleCancelSale}
            />
          )}
          {activeTab === 'clients' && (
            <ClientsTab
              data={storeData}
              lang={lang}
              onAddClient={handleAddClient}
              onRecordPayment={handleRecordPayment}
              onAddSupplier={handleAddSupplier}
              onAddSupplierPurchase={handleAddSupplierPurchase}
              onRecordSupplierPayment={handleRecordSupplierPayment}
            />
          )}
          {activeTab === 'sell' && (
            <SellTab
              data={storeData}
              user={user}
              lang={lang}
              onCompleteSale={handleCompleteSale}
            />
          )}
          {activeTab === 'stock' && (
            <StockTab
              data={storeData}
              user={user}
              lang={lang}
              onAddProduct={handleAddProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          )}
          {activeTab === 'offers' && (
            <OffersTab
              data={storeData}
              user={user}
              lang={lang}
              onUpdateStoreProfile={handleUpdateStoreProfile}
              onToggleCashierHideProfit={handleToggleCashierHideProfit}
              onAddOffer={handleAddOffer}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex justify-around items-center py-2 px-1 z-40 no-print">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold transition ${
              activeTab === id ? 'text-teal-700' : 'text-slate-400'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="truncate max-w-[60px]">{label.split('·')[0].trim()}</span>
          </button>
        ))}
      </nav>

      {isLocked && (
        <PinLockModal
          lang={lang}
          expectedPin={user.pinCode}
          onUnlock={() => setIsLocked(false)}
        />
      )}

      {activeInvoice && (
        <InvoiceModal
          sale={activeInvoice}
          store={storeData.profile}
          lang={lang}
          onClose={() => setActiveInvoice(null)}
        />
      )}
    </div>
  );
}

export default App;
