import React, { useRef, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Users,
  Check,
  MapPin,
  Send,
  Truck,
  Crown,
  Copy,
  ShoppingBag,
} from 'lucide-react';
import { CartItem, OrderForm, OrderReceipt, Product, StoreConfig } from '../types/store';
import {
  buildWhatsAppOrder,
  calculateCartTotals,
  encodeGroupCartUrl,
} from '../utils/storeLogic';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  products: Product[];
  config: StoreConfig;
  ordersCount: number;
  isGroupOrder: boolean;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOrderCompleted: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  cart,
  products,
  config,
  ordersCount,
  isGroupOrder,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderCompleted,
}) => {
  const [manualVipCode, setManualVipCode] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [invoiceCopied, setInvoiceCopied] = useState(false);

  const waAnchorRef = useRef<HTMLAnchorElement | null>(null);

  const [form, setForm] = useState<OrderForm>({
    customerName: '',
    phone: '',
    cityAddress: '',
    gpsLink: '',
    notes: '',
  });

  if (!isOpen) return null;

  const totals = calculateCartTotals(cart, products, config, ordersCount, manualVipCode);
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  const shippingProgress = Math.min(
    100,
    Math.round((totals.subtotal / Math.max(1, config.freeShippingThreshold)) * 100)
  );
  const remainingForFreeShipping = Math.max(0, config.freeShippingThreshold - totals.subtotal);

  const bundleProgress = Math.min(
    100,
    Math.round((totals.subtotal / Math.max(1, config.bundleDiscountThreshold)) * 100)
  );
  const remainingForBundle = Math.max(0, config.bundleDiscountThreshold - totals.subtotal);

  const handleShareGroupOrder = async () => {
    if (cart.length === 0) return;
    const shareUrl = encodeGroupCartUrl(cart);
    try {
      if (navigator.share) {
        await navigator.share({
          title: `طلب مشترك — ${config.storeName}`,
          text: 'أضفت منتجات إلى حقيبة التسوق، يمكنك إضافة اختياراتك إلى نفس الطلب:',
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 3000);
    } catch {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl).catch(() => undefined);
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 3000);
      }
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'VIP15') {
      if (ordersCount >= 1) {
        setPromoMsg('خصم VIP15 مفعل تلقائياً لعضويتك.');
      } else {
        setPromoMsg('كود VIP15 يتفعل تلقائياً بعد إتمام طلبك الأول!');
      }
    } else if (!code) {
      setPromoMsg(null);
    } else {
      setPromoMsg('الكود غير صحيح. أتمم طلبك الأول لتفعيل VIP15 تلقائياً.');
    }
  };

  const handleLocateGps = () => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('المتصفح لا يدعم تحديد الموقع الجغرافي.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        setForm((prev) => ({
          ...prev,
          gpsLink: `https://maps.google.com/?q=${lat},${lng}`,
        }));
        setLocating(false);
      },
      () => {
        setGpsError('تعذر الحصول على الموقع. يمكنك كتابة العنوان يدوياً.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.customerName.trim() || !form.phone.trim() || !form.cityAddress.trim()) {
      setFormError('يرجى إدخال الاسم ورقم الجوال والمدينة لإتمام الطلب.');
      return;
    }

    const { orderNumber, invoiceText, whatsappUrl } = buildWhatsAppOrder(
      cart,
      products,
      config,
      totals,
      form,
      isGroupOrder
    );

    const unlockedVipNow = ordersCount === 0;
    onOrderCompleted();
    onClearCart();
    setReceipt({
      orderNumber,
      invoiceText,
      whatsappUrl,
      total: totals.finalTotal,
      currency: totals.currency,
      unlockedVipNow,
    });
    setShowCheckout(false);

    // Trigger anchor navigation cleanly after receipt state update
    window.setTimeout(() => {
      waAnchorRef.current?.click();
    }, 80);
  };

  const handleCopyInvoice = async () => {
    if (!receipt || !navigator.clipboard) return;
    await navigator.clipboard.writeText(receipt.invoiceText);
    setInvoiceCopied(true);
    window.setTimeout(() => setInvoiceCopied(false), 2500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
    >
      {/* Backdrop click close */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      {/* Drawer Panel */}
      <aside className="w-full max-w-md bg-[#FAF9F6] h-full shadow-2xl border-r border-[#0B2822]/15 flex flex-col">
        {/* Top Bar */}
        <div className="px-5 py-4 bg-[#0B2822] text-[#FAF9F6] flex items-center justify-between">
          <div>
            <h2 id="cart-drawer-title" className="font-display text-xl font-bold">
              حقيبة التسوق
            </h2>
            <p className="text-xs text-[#E2C078] tabular-nums">
              {totalQty} {totalQty === 1 ? 'قطعة مختارة' : 'قطع مختارة'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              onClose();
            }}
            aria-label="إغلاق حقيبة التسوق"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#FAF9F6]/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Post-Order Receipt View */}
          {receipt ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-white border border-[#0B2822]/15 p-5 space-y-3">
                <div className="flex items-center gap-2.5 text-[#0B2822]">
                  <div className="w-9 h-9 rounded-full bg-[#0B2822] text-[#E2C078] flex items-center justify-center shrink-0">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold">
                      تم تجهيز الطلب #{receipt.orderNumber}
                    </h3>
                    <p className="text-xs text-[#4A5B56]">
                      الإجمالي: <span className="tabular-nums font-semibold">{receipt.total} {receipt.currency}</span>
                    </p>
                  </div>
                </div>

                {receipt.unlockedVipNow && (
                  <div className="rounded-xl bg-[#E2C078]/20 border border-[#C59B4F]/40 p-3 text-xs text-[#0B2822] font-medium flex items-center gap-2">
                    <Crown className="w-4 h-4 text-[#8C6321] shrink-0" />
                    <span>مبارك! تم فتح عضوية النخبة (VIP15) تلقائياً لطلبك القادم بخصم ١٥٪.</span>
                  </div>
                )}

                <pre className="bg-[#FAF9F6] border border-[#0B2822]/10 rounded-xl p-3 text-xs text-[#31423D] whitespace-pre-wrap font-sans leading-relaxed max-h-56 overflow-y-auto">
                  {receipt.invoiceText}
                </pre>

                <div className="flex flex-col gap-2 pt-1">
                  <a
                    ref={waAnchorRef}
                    href={receipt.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[48px] rounded-xl bg-[#0B2822] text-[#FAF9F6] text-sm font-semibold hover:bg-[#133A31] inline-flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4 text-[#E2C078]" />
                    <span>فتح واتساب لإرسال الفاتورة</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyInvoice}
                    className="w-full min-h-[44px] rounded-xl border border-[#0B2822]/15 text-xs font-medium text-[#0B2822] hover:bg-[#0B2822]/5 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{invoiceCopied ? 'تم نسخ الفاتورة' : 'نسخ نص الفاتورة'}</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  onClose();
                }}
                className="w-full min-h-[44px] rounded-xl border border-[#0B2822]/15 text-sm font-medium text-[#0B2822] hover:bg-white cursor-pointer"
              >
                متابعة التسوق
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0B2822]/5 flex items-center justify-center text-[#0B2822]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#0B2822]">حقيبة التسوق فارغة</h3>
              <p className="text-xs text-[#4A5B56] max-w-xs mx-auto leading-relaxed">
                اختر من تشكيلتنا الفاخرة من العطور والمباخر أو استعن بمساعد الاختيار لاقتناء الأنسب.
              </p>
            </div>
          ) : (
            <>
              {/* Shared Group Order Indicator */}
              {isGroupOrder && (
                <div className="rounded-xl bg-[#E2C078]/20 border border-[#C59B4F]/45 px-4 py-3 text-xs text-[#0B2822] flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-[#8C6321] shrink-0" />
                  <span>
                    طلب جماعي مشترك — يمكنك إضافة منتجاتك أو تعديل الكميات ثم إتمام الطلب معاً.
                  </span>
                </div>
              )}

              {/* Dynamic Offer Progress Bars */}
              <div className="rounded-xl bg-white border border-[#0B2822]/10 p-4 space-y-3.5">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#0B2822]">
                      <Truck className="w-3.5 h-3.5 text-[#8C6321]" />
                      {totals.isFreeShipping
                        ? 'تهانينا! حصلت على الشحن المجاني'
                        : `متبقي ${remainingForFreeShipping} ${totals.currency} للشحن المجاني`}
                    </span>
                    <span className="tabular-nums font-semibold text-[#8C6321]">
                      {shippingProgress}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EFECE4] overflow-hidden">
                    <div
                      className="h-full bg-[#0B2822] transition-all duration-300"
                      style={{ width: `${shippingProgress}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#31423D]">
                      {totals.isBundleUnlocked
                        ? 'تم تفعيل خصم الباقات التلقائي (١٠٪)'
                        : `أضف ${remainingForBundle} ${totals.currency} أو ٣ قطع لخصم ١٠٪`}
                    </span>
                    <span className="tabular-nums font-semibold text-[#8C6321]">
                      {totals.isBundleUnlocked ? 'مفعل' : `${bundleProgress}%`}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EFECE4] overflow-hidden">
                    <div
                      className="h-full bg-[#C59B4F] transition-all duration-300"
                      style={{ width: `${totals.isBundleUnlocked ? 100 : bundleProgress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Cart Items List */}
              <div className="space-y-3">
                {cart.map((item) => {
                  const product = products.find((p) => p.id === item.productId);
                  if (!product) return null;
                  return (
                    <div
                      key={item.productId}
                      className="flex gap-3 bg-white border border-[#0B2822]/10 rounded-xl p-3"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-lg object-cover bg-[#F3F0EA] shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-[#10201C] truncate">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#4A5B56] tabular-nums mt-0.5">
                              {product.price.toLocaleString('en-US')} {product.currency}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`حذف ${product.name}`}
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#6B7B76] hover:text-red-700 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <div className="inline-flex items-center border border-[#0B2822]/15 rounded-lg bg-[#FAF9F6]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, -1)}
                              aria-label="تقليل الكمية"
                              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#0B2822] hover:bg-[#0B2822]/5 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, 1)}
                              aria-label="زيادة الكمية"
                              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#0B2822] hover:bg-[#0B2822]/5 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[#0B2822] tabular-nums">
                            {(product.price * item.quantity).toLocaleString('en-US')}{' '}
                            {product.currency}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Group Order Share Button */}
              <button
                type="button"
                onClick={handleShareGroupOrder}
                className="w-full min-h-[44px] rounded-xl border border-[#0B2822]/20 bg-white text-[#0B2822] text-xs sm:text-sm font-semibold hover:bg-[#0B2822]/5 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {shareCopied ? (
                  <>
                    <Check className="w-4 h-4 text-[#0B2822]" />
                    <span>تم نسخ رابط الطلب المشترك — أرسله لأصدقائك</span>
                  </>
                ) : (
                  <>
                    <Users className="w-4 h-4 text-[#8C6321]" />
                    <span>اطلب مع أصدقائك (مشاركة رابط السلة)</span>
                  </>
                )}
              </button>

              {/* VIP15 Loyalty Status / Promo */}
              <div className="rounded-xl bg-white border border-[#0B2822]/10 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B2822]">
                    <Crown className="w-4 h-4 text-[#8C6321]" />
                    <span>خصم النخبة VIP15 (١٥٪)</span>
                  </span>
                  {totals.isVipActive ? (
                    <span className="text-[#0B2822] font-semibold">مفعل تلقائياً</span>
                  ) : (
                    <span className="text-[#6B7B76]">يتفعل بعد الطلب الأول</span>
                  )}
                </div>

                {!totals.isVipActive && (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value);
                        if (e.target.value.trim().toUpperCase() === 'VIP15' && ordersCount >= 1) {
                          setManualVipCode(true);
                        }
                      }}
                      placeholder="أدخل كود الخصم (VIP15 للعملاء المتكررين)"
                      className="flex-1 min-h-[40px] px-3 rounded-lg border border-[#0B2822]/15 text-xs bg-[#FAF9F6] focus:outline-none focus:border-[#0B2822]"
                    />
                    <button
                      type="submit"
                      className="min-h-[40px] px-3.5 rounded-lg bg-[#0B2822]/10 text-[#0B2822] text-xs font-semibold hover:bg-[#0B2822]/15 cursor-pointer"
                    >
                      تحقق
                    </button>
                  </form>
                )}
                {promoMsg && <p className="text-xs text-[#8C6321]">{promoMsg}</p>}
              </div>

              {/* Totals Summary */}
              <div className="rounded-xl bg-white border border-[#0B2822]/10 p-4 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-[#4A5B56]">
                  <span>المجموع الفرعي</span>
                  <span className="tabular-nums">
                    {totals.subtotal.toLocaleString('en-US')} {totals.currency}
                  </span>
                </div>

                {totals.bundleDiscount > 0 && (
                  <div className="flex justify-between text-[#0B2822] font-medium">
                    <span>خصم الباقة التلقائي (١٠٪)</span>
                    <span className="tabular-nums">
                      -{totals.bundleDiscount.toLocaleString('en-US')} {totals.currency}
                    </span>
                  </div>
                )}

                {totals.vipDiscount > 0 && (
                  <div className="flex justify-between text-[#8C6321] font-semibold">
                    <span>خصم عضوية النخبة VIP15 (١٥٪)</span>
                    <span className="tabular-nums">
                      -{totals.vipDiscount.toLocaleString('en-US')} {totals.currency}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[#4A5B56]">
                  <span>التوصيل</span>
                  <span className="tabular-nums">
                    {totals.isFreeShipping ? 'مجاني' : `${totals.shippingFee} ${totals.currency}`}
                  </span>
                </div>

                <div className="pt-2 border-t border-[#0B2822]/10 flex justify-between text-base font-bold text-[#0B2822]">
                  <span>الإجمالي</span>
                  <span className="tabular-nums">
                    {totals.finalTotal.toLocaleString('en-US')} {totals.currency}
                  </span>
                </div>
              </div>

              {/* Checkout Form */}
              {showCheckout ? (
                <form
                  onSubmit={handleCheckoutSubmit}
                  className="rounded-xl bg-white border border-[#0B2822]/15 p-4 space-y-3"
                >
                  <h3 className="text-sm font-bold text-[#0B2822]">بيانات التوصيل السريع</h3>

                  <div>
                    <label className="block text-xs font-medium text-[#31423D] mb-1">
                      الاسم الكامل *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="مثال: عبد الله السبيعي"
                      className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B2822]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0B2822]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#31423D] mb-1">
                      رقم الجوال (واتساب) *
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+966 5X XXX XXXX"
                      className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B2822]/15 bg-[#FAF9F6] text-sm text-right focus:outline-none focus:border-[#0B2822]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#31423D] mb-1">
                      المدينة والحي والعنوان *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.cityAddress}
                      onChange={(e) => setForm({ ...form, cityAddress: e.target.value })}
                      placeholder="الرياض، حي العليا / القاهرة، الزمالك..."
                      className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B2822]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0B2822]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-[#31423D]">
                        رابط الموقع عبر GPS (اختياري)
                      </label>
                      <button
                        type="button"
                        onClick={handleLocateGps}
                        disabled={locating}
                        className="text-xs font-semibold text-[#8C6321] hover:text-[#0B2822] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{locating ? 'جاري التحديد...' : 'تحديد موقعي الآن'}</span>
                      </button>
                    </div>
                    <input
                      type="url"
                      dir="ltr"
                      value={form.gpsLink}
                      onChange={(e) => setForm({ ...form, gpsLink: e.target.value })}
                      placeholder="https://maps.google.com/?q=..."
                      className="w-full min-h-[40px] px-3 rounded-lg border border-[#0B2822]/15 bg-[#FAF9F6] text-xs text-right focus:outline-none focus:border-[#0B2822]"
                    />
                    {gpsError && <p className="text-xs text-red-700 mt-1">{gpsError}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#31423D] mb-1">
                      ملاحظات التوصيل أو بطاقة الإهداء (اختياري)
                    </label>
                    <input
                      type="text"
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="تغليف هدية أو وقت التوصيل المفضل"
                      className="w-full min-h-[40px] px-3 rounded-lg border border-[#0B2822]/15 bg-[#FAF9F6] text-xs focus:outline-none focus:border-[#0B2822]"
                    />
                  </div>

                  {formError && <p className="text-xs text-red-700 font-medium">{formError}</p>}

                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#0B2822] text-[#FAF9F6] text-sm font-semibold hover:bg-[#133A31] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-[#E2C078]" />
                    <span>إتمام الطلب عبر واتساب</span>
                  </button>
                </form>
              ) : null}
            </>
          )}
        </div>

        {/* Drawer Sticky Bottom CTA */}
        {!receipt && cart.length > 0 && !showCheckout && (
          <div className="p-4 bg-white border-t border-[#0B2822]/10">
            <button
              type="button"
              onClick={() => setShowCheckout(true)}
              className="w-full min-h-[48px] rounded-xl bg-[#0B2822] text-[#FAF9F6] text-sm font-semibold hover:bg-[#133A31] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>متابعة لإتمام الطلب عبر واتساب</span>
              <span className="tabular-nums text-[#E2C078]">
                ({totals.finalTotal.toLocaleString('en-US')} {totals.currency})
              </span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
