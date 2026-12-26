import type { Client, Product, Sale } from '../types';

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportClientsCsv(clients: Client[], sales: Sale[]) {
  const headers = ['ID', 'Nom', 'Téléphone', 'Plafond Crédit (MAD)', 'Reste à payer (MAD)'];
  const rows = clients.map((c) => {
    const debt = sales
      .filter((s) => s.status === 'completed' && s.clientId === c.id)
      .reduce((sum, s) => sum + s.remainingAmount, 0);
    return [c.id, c.name, c.phone, c.creditLimit, debt.toFixed(2)];
  });
  downloadCsv(`kounach-clients-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
}

export function exportSalesCsv(sales: Sale[]) {
  const headers = [
    'Facture',
    'Date',
    'Client',
    'Mode',
    'Total (MAD)',
    'Avance (MAD)',
    'Reste (MAD)',
    'Statut',
  ];
  const rows = sales.map((s) => [
    s.invoiceNumber,
    s.createdAt.slice(0, 16).replace('T', ' '),
    s.clientName || 'Passage',
    s.paymentMethod,
    s.totalAmount.toFixed(2),
    s.advancePaid.toFixed(2),
    s.remainingAmount.toFixed(2),
    s.status,
  ]);
  downloadCsv(`kounach-ventes-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
}

export function exportStockCsv(products: Product[]) {
  const headers = [
    'SKU',
    'Produit',
    'Catégorie',
    'Prix Achat (MAD)',
    'Prix Vente (MAD)',
    'Marge (MAD)',
    'Stock',
    'Seuil Min',
  ];
  const rows = products.map((p) => [
    p.sku,
    p.name,
    p.category,
    p.purchasePrice.toFixed(2),
    p.sellingPrice.toFixed(2),
    (p.sellingPrice - p.purchasePrice).toFixed(2),
    p.stock,
    p.minThreshold,
  ]);
  downloadCsv(`kounach-stock-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
}
