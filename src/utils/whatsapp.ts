import type { Language, Sale, StoreProfile } from '../types';

function cleanPhone(phone: string): string {
  return phone.replace(/[^\d+]/g, '').replace(/^0/, '212');
}

export function buildInvoiceWhatsAppUrl(
  sale: Sale,
  store: StoreProfile,
  lang: Language
): string {
  const phone = sale.clientPhone ? cleanPhone(sale.clientPhone) : '';
  const itemsText = sale.items
    .map(
      (item) =>
        `• ${item.productName}${item.variantLabel ? ` (${item.variantLabel})` : ''} x${item.quantity} = ${(
          item.unitPrice * item.quantity
        ).toFixed(2)} ${store.currency}`
    )
    .join('\n');

  let msg = '';
  if (lang === 'ar') {
    msg = `السلام عليكم ${sale.clientName || 'زبوننا الكريم'}،\nشكراً لتسوقكم من *${store.name}*.\n\n*فاتورة رقم:* ${sale.invoiceNumber}\n${itemsText}\n\n*المجموع:* ${sale.totalAmount.toFixed(2)} ${store.currency}\n*التسبيق:* ${sale.advancePaid.toFixed(2)} ${store.currency}\n*الباقي:* ${sale.remainingAmount.toFixed(2)} ${store.currency}${
      sale.dueDate ? `\n*تاريخ الاستحقاق:* ${sale.dueDate}` : ''
    }\n\nمرحباً بكم دائماً!`;
  } else if (lang === 'en') {
    msg = `Hello ${sale.clientName || 'valued customer'},\nThank you for shopping at *${store.name}*.\n\n*Invoice #:* ${sale.invoiceNumber}\n${itemsText}\n\n*Total:* ${sale.totalAmount.toFixed(2)} ${store.currency}\n*Advance:* ${sale.advancePaid.toFixed(2)} ${store.currency}\n*Remaining:* ${sale.remainingAmount.toFixed(2)} ${store.currency}${
      sale.dueDate ? `\n*Due Date:* ${sale.dueDate}` : ''
    }\n\nSee you soon!`;
  } else {
    msg = `Bonjour ${sale.clientName || 'cher(e) client(e)'},\nMerci pour votre visite chez *${store.name}*.\n\n*Facture N°:* ${sale.invoiceNumber}\n${itemsText}\n\n*Total:* ${sale.totalAmount.toFixed(2)} ${store.currency}\n*Avance versée:* ${sale.advancePaid.toFixed(2)} ${store.currency}\n*Reste à payer:* ${sale.remainingAmount.toFixed(2)} ${store.currency}${
      sale.dueDate ? `\n*Échéance:* ${sale.dueDate}` : ''
    }\n\nÀ très bientôt !`;
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export function buildReminderWhatsAppUrl(
  clientName: string,
  clientPhone: string,
  remainingAmount: number,
  dueDate: string | undefined,
  store: StoreProfile,
  lang: Language
): string {
  const phone = cleanPhone(clientPhone);
  let msg = '';
  if (lang === 'ar') {
    msg = `السلام عليكم ${clientName}،\nنتمنى أن تكونوا بخير. تذكير لطيف من *${store.name}* بخصوص المبلغ المتبقي (${remainingAmount.toFixed(
      2
    )} ${store.currency})${dueDate ? ` المستحق بتاريخ ${dueDate}` : ''}.\nشكراً لتفهمكم وثقتكم!`;
  } else if (lang === 'en') {
    msg = `Hello ${clientName},\nHope you are doing well. A gentle reminder from *${store.name}* regarding the remaining balance of ${remainingAmount.toFixed(
      2
    )} ${store.currency}${dueDate ? ` due on ${dueDate}` : ''}.\nThank you for your trust!`;
  } else {
    msg = `Bonjour ${clientName},\nJ'espère que vous allez bien. Petit rappel amical de *${store.name}* concernant le reste à régler de ${remainingAmount.toFixed(
      2
    )} ${store.currency}${dueDate ? ` (échéance le ${dueDate})` : ''}.\nMerci beaucoup pour votre confiance !`;
  }
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}
