export type Language = 'ar' | 'fr' | 'en';
export type UserRole = 'owner' | 'cashier';
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'credit';
export type TabId = 'today' | 'clients' | 'sell' | 'stock' | 'offers';

export interface StoreProfile {
  id: string;
  name: string;
  logoUrl?: string;
  phone: string;
  address: string;
  currency: string; // default 'MAD'
}

export interface UserAccount {
  id: string;
  storeId: string;
  name: string;
  identifier: string; // email or phone
  passwordHash: string;
  role: UserRole;
  pinCode: string; // 4-digit PIN for quick lock
  hideNetProfitForCashier: boolean;
  preferredLanguage: Language;
}

export interface ProductVariant {
  id: string;
  label: string; // e.g. "M / Noir" or "42 / Blanc"
  stock: number;
  sku?: string;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  sku: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minThreshold: number;
  variants?: ProductVariant[];
  updatedAt: string;
}

export interface Client {
  id: string;
  storeId: string;
  name: string;
  phone: string;
  creditLimit: number; // 0 = no limit or configured ceiling
  notes?: string;
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  variantId?: string;
  variantLabel?: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  purchasePrice: number;
}

export interface CreditPayment {
  id: string;
  amount: number;
  date: string;
  method: Exclude<PaymentMethod, 'credit'>;
  note?: string;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  storeId: string;
  cashierId: string;
  cashierName: string;
  clientId?: string;
  clientName?: string;
  clientPhone?: string;
  items: SaleItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  advancePaid: number;
  remainingAmount: number;
  dueDate?: string; // ISO date for credit promise
  payments: CreditPayment[];
  status: 'completed' | 'cancelled';
  createdAt: string;
}

export interface Offer {
  id: string;
  storeId: string;
  title: string;
  description: string;
  discountPercent?: number;
  active: boolean;
  validUntil?: string;
}

export interface Supplier {
  id: string;
  storeId: string;
  name: string;
  phone: string;
  notes?: string;
  createdAt: string;
}

export interface SupplierPurchase {
  id: string;
  reference: string;
  storeId: string;
  supplierId: string;
  supplierName: string;
  description: string;
  totalAmount: number;
  advancePaid: number;
  remainingAmount: number;
  dueDate?: string;
  payments: CreditPayment[];
  createdAt: string;
}

export interface StoreData {
  profile: StoreProfile;
  products: Product[];
  clients: Client[];
  sales: Sale[];
  suppliers?: Supplier[];
  supplierPurchases?: SupplierPurchase[];
  offers: Offer[];
  isDemo?: boolean;
  lastSyncedAt: string;
}
