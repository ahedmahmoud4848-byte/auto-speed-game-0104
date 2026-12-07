import { CartItem, OrderForm, Product, StoreConfig } from '../types/store';

export function encodeGroupCartUrl(items: CartItem[]): string {
  const compact = items.map((item) => ({
    p: item.productId,
    q: item.quantity,
    b: item.addedBy || '',
  }));
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const url = new URL(window.location.href);
  url.searchParams.set('groupCart', encoded);
  return url.toString();
}

export function decodeGroupCartParam(param: string): CartItem[] {
  try {
    const base64 = param.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Array<{ p: string; q: number; b?: string }>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => typeof entry.p === 'string' && typeof entry.q === 'number' && entry.q > 0)
      .map((entry) => ({
        productId: entry.p,
        quantity: Math.min(99, Math.round(entry.q)),
        addedBy: entry.b || 'صديق',
      }));
  } catch {
    return [];
  }
}

export interface CartTotals {
  subtotal: number;
  bundleDiscount: number;
  vipDiscount: number;
  shippingFee: number;
  finalTotal: number;
  isFreeShipping: boolean;
  isBundleUnlocked: boolean;
  isVipActive: boolean;
  currency: string;
}

export function calculateCartTotals(
  cart: CartItem[],
  products: Product[],
  config: StoreConfig,
  ordersCount: number,
  manualVipCode: boolean
): CartTotals {
  let subtotal = 0;
  let totalQty = 0;
  let currency = config.currencyDefault;

  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (product) {
      subtotal += product.price * item.quantity;
      totalQty += item.quantity;
      currency = product.currency || currency;
    }
  }

  const isBundleUnlocked = subtotal >= config.bundleDiscountThreshold || totalQty >= 3;
  const bundleDiscount = isBundleUnlocked ? Math.round(subtotal * 0.1) : 0;

  const isVipActive = ordersCount >= 1 || manualVipCode;
  const afterBundle = Math.max(0, subtotal - bundleDiscount);
  const vipDiscount = isVipActive ? Math.round(afterBundle * 0.15) : 0;

  const isFreeShipping = subtotal >= config.freeShippingThreshold || subtotal === 0;
  const shippingFee = isFreeShipping ? 0 : 35;

  const finalTotal = Math.max(0, afterBundle - vipDiscount + shippingFee);

  return {
    subtotal,
    bundleDiscount,
    vipDiscount,
    shippingFee,
    finalTotal,
    isFreeShipping,
    isBundleUnlocked,
    isVipActive,
    currency,
  };
}

export function buildWhatsAppOrder(
  cart: CartItem[],
  products: Product[],
  config: StoreConfig,
  totals: CartTotals,
  form: OrderForm,
  isGroupOrder: boolean
): { orderNumber: string; invoiceText: string; whatsappUrl: string } {
  const orderNumber = `DA-${Math.floor(1000 + Math.random() * 9000)}`;
  const lines: string[] = [
    `*طلب جديد — ${config.storeName}*`,
    `رقم الطلب: #${orderNumber}`,
    isGroupOrder ? 'نوع الطلب: طلب جماعي مشترك' : 'نوع الطلب: طلب فردي',
    '────────────────────',
    '*المنتجات المطلوبة:*',
  ];

  cart.forEach((item, index) => {
    const p = products.find((prod) => prod.id === item.productId);
    if (!p) return;
    const itemTotal = p.price * item.quantity;
    lines.push(
      `${index + 1}. ${p.name} × ${item.quantity} = ${itemTotal.toLocaleString('en-US')} ${p.currency}`
    );
  });

  lines.push('────────────────────');
  lines.push(`المجموع الفرعي: ${totals.subtotal.toLocaleString('en-US')} ${totals.currency}`);

  if (totals.bundleDiscount > 0) {
    lines.push(`خصم الباقة التلقائي (10%): -${totals.bundleDiscount.toLocaleString('en-US')} ${totals.currency}`);
  }
  if (totals.vipDiscount > 0) {
    lines.push(`خصم عضوية النخبة (VIP15 - 15%): -${totals.vipDiscount.toLocaleString('en-US')} ${totals.currency}`);
  }

  lines.push(
    totals.isFreeShipping
      ? 'الشحن: مجاني'
      : `الشحن: ${totals.shippingFee} ${totals.currency}`
  );
  lines.push(`*الإجمالي النهائي: ${totals.finalTotal.toLocaleString('en-US')} ${totals.currency}*`);
  lines.push('────────────────────');
  lines.push('*بيانات التوصيل:*');
  lines.push(`الاسم: ${form.customerName.trim()}`);
  lines.push(`الجوال: ${form.phone.trim()}`);
  lines.push(`المدينة والعنوان: ${form.cityAddress.trim()}`);

  if (form.gpsLink.trim()) {
    lines.push(`موقع التوصيل (GPS): ${form.gpsLink.trim()}`);
  }
  if (form.notes.trim()) {
    lines.push(`ملاحظات: ${form.notes.trim()}`);
  }

  const invoiceText = lines.join('\n');
  const cleanPhone = config.whatsappNumber.replace(/[^\d]/g, '') || '966500000000';
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(invoiceText)}`;

  return { orderNumber, invoiceText, whatsappUrl };
}
