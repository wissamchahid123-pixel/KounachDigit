import type { StoreData, UserAccount } from '../types';

const USERS_KEY = 'kounach_users_v1';
const SESSION_KEY = 'kounach_session_v1';
const STORE_PREFIX = 'kounach_store_v1_';

export function getUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveUsers(users: UserAccount[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSessionUser(): UserAccount | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSessionUser(user: UserAccount | null): void {
  if (!user) {
    localStorage.removeItem(SESSION_KEY);
  } else {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
}

export function getStoreData(storeId: string): StoreData | null {
  try {
    const raw = localStorage.getItem(`${STORE_PREFIX}${storeId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStoreData(storeId: string, data: StoreData): void {
  const updated: StoreData = {
    ...data,
    lastSyncedAt: new Date().toISOString(),
  };
  localStorage.setItem(`${STORE_PREFIX}${storeId}`, JSON.stringify(updated));
}

export function createEmptyStoreData(
  storeId: string,
  name: string,
  phone: string,
  address: string
): StoreData {
  return {
    profile: {
      id: storeId,
      name,
      phone,
      address,
      currency: 'MAD',
    },
    products: [],
    clients: [],
    sales: [],
    offers: [],
    isDemo: false,
    lastSyncedAt: new Date().toISOString(),
  };
}

export function createDemoData(storeId: string): StoreData {
  const now = new Date();
  const todayIso = now.toISOString();
  const nextWeek = new Date(now.getTime() + 7 * 86400000).toISOString().split('T')[0];

  return {
    profile: {
      id: storeId,
      name: 'Boutique Atlas — Démo',
      phone: '+212 6 61 00 00 00',
      address: 'Quartier Maarif, Casablanca',
      currency: 'MAD',
    },
    isDemo: true,
    lastSyncedAt: todayIso,
    products: [
      {
        id: 'p1',
        storeId,
        name: 'Veste Lin Premium',
        sku: 'VST-001',
        category: 'Prêt-à-porter',
        purchasePrice: 180,
        sellingPrice: 320,
        stock: 12,
        minThreshold: 3,
        variants: [
          { id: 'v1', label: 'M / Beige', stock: 6, sku: 'VST-001-MB' },
          { id: 'v2', label: 'L / Noir', stock: 6, sku: 'VST-001-LN' },
        ],
        updatedAt: todayIso,
      },
      {
        id: 'p2',
        storeId,
        name: 'Sac Cuir Artisanat',
        sku: 'SAC-014',
        category: 'Maroquinerie',
        purchasePrice: 220,
        sellingPrice: 450,
        stock: 2,
        minThreshold: 3,
        updatedAt: todayIso,
      },
      {
        id: 'p3',
        storeId,
        name: 'Parfum Oud Royal 50ml',
        sku: 'PRF-009',
        category: 'Parfumerie',
        purchasePrice: 95,
        sellingPrice: 190,
        stock: 18,
        minThreshold: 4,
        updatedAt: todayIso,
      },
    ],
    clients: [
      {
        id: 'c1',
        storeId,
        name: 'Salma Bennani',
        phone: '+212661223344',
        creditLimit: 1000,
        createdAt: todayIso,
      },
      {
        id: 'c2',
        storeId,
        name: 'Youssef El Amrani',
        phone: '+212662556677',
        creditLimit: 500,
        createdAt: todayIso,
      },
    ],
    sales: [
      {
        id: 's1',
        invoiceNumber: 'FAC-1001',
        storeId,
        cashierId: 'demo-owner',
        cashierName: 'Propriétaire',
        clientId: 'c1',
        clientName: 'Salma Bennani',
        clientPhone: '+212661223344',
        items: [
          {
            productId: 'p1',
            productName: 'Veste Lin Premium',
            variantId: 'v1',
            variantLabel: 'M / Beige',
            sku: 'VST-001-MB',
            quantity: 1,
            unitPrice: 320,
            purchasePrice: 180,
          },
        ],
        totalAmount: 320,
        paymentMethod: 'credit',
        advancePaid: 120,
        remainingAmount: 200,
        dueDate: nextWeek,
        payments: [
          { id: 'pay1', amount: 120, date: todayIso, method: 'cash', note: 'Avance initiale' },
        ],
        status: 'completed',
        createdAt: todayIso,
      },
    ],
    offers: [
      {
        id: 'o1',
        storeId,
        title: '-15% Pack Weekend',
        description: 'Réduction sur la collection Lin & Maroquinerie ce weekend.',
        discountPercent: 15,
        active: true,
      },
    ],
  };
}
