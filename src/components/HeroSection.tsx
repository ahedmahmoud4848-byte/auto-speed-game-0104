import React from 'react';
import { SlidersHorizontal, ArrowDownLeft, Crown, CheckCircle2 } from 'lucide-react';
import { Product } from '../types/store';

interface HeroSectionProps {
  featuredProduct: Product;
  ordersCount: number;
  isVipActive: boolean;
  onOpenFinder: () => void;
  onQuickAddFeatured: (product: Product) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredProduct,
  ordersCount,
  isVipActive,
  onOpenFinder,
  onQuickAddFeatured,
}) => {
  return (
    <section id="top" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-8">
      {/* Split Luxury Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch bg-[#0B2822] text-[#FAF9F6] rounded-2xl overflow-hidden border border-[#C59B4F]/25">
        {/* Editorial Text Column */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-xs text-[#E2C078] tracking-wide">
              <span>تشكيلة الخليج ومصر الحصرية</span>
              <span aria-hidden="true">·</span>
              <span>توصيل فوري عبر واتساب</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.2] text-[#FAF9F6] [text-wrap:balance] max-w-xl">
              فخامة العود الأصيل والمقتنيات المصاغة بذائقة رفيعة
            </h1>

            <p className="text-sm sm:text-base text-[#D7E0DC] leading-relaxed max-w-lg">
              عطور مركزة من أندر خلاصات العود والعنبر وإكسسوارات يدوية فاخرة مع معاينة فورية بالواقع
              المعزز وطلب مشترك مع الأصدقاء بضغطة زر.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#catalog"
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#E2C078] text-[#0B2822] text-sm font-semibold hover:bg-[#ebd093] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>استكشف المجموعة</span>
              <ArrowDownLeft className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={onOpenFinder}
              className="min-h-[48px] px-5 py-3 rounded-xl border border-[#E2C078]/45 text-[#FAF9F6] text-sm font-medium hover:bg-white/10 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#E2C078]" />
              <span>مساعد اختيار المنتج المثالي</span>
            </button>
          </div>
        </div>

        {/* Visual Showcase Column */}
        <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] lg:min-h-full bg-[#133A31]">
          <img
            src={featuredProduct.image}
            alt={featuredProduct.name}
            referrerPolicy="no-referrer"
            className="w-full h-full lg:h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2822]/90 via-[#0B2822]/25 to-transparent flex flex-col justify-end p-5 sm:p-7">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#E2C078]">{featuredProduct.category}</p>
                <p className="text-base sm:text-lg font-semibold text-white mt-0.5">
                  {featuredProduct.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onQuickAddFeatured(featuredProduct)}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#FAF9F6] text-[#0B2822] text-xs font-semibold hover:bg-[#E2C078] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="tabular-nums">
                  {featuredProduct.price} {featuredProduct.currency}
                </span>
                {' · '}
                أضف الآن
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width VIP Loyalty Wallet Row below Hero */}
      <div
        id="vip-wallet"
        className="mt-5 rounded-xl bg-white border border-[#0B2822]/12 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#0B2822] text-[#E2C078] flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#0B2822]">
              <span>محفظة الولاء VIP</span>
              <span aria-hidden="true" className="text-[#8C6321]">·</span>
              <span className="tabular-nums text-[#8C6321]">
                عدد طلباتك السابقة: {ordersCount}
              </span>
            </div>
            <p className="text-xs text-[#4A5B56] mt-0.5 leading-relaxed">
              {isVipActive
                ? 'تم تفعيل عضوية النخبة! كود VIP15 (خصم ١٥٪ إضافي) مطبق تلقائياً في حقيبة التسوق.'
                : 'أتمم طلبك الأول الآن لترتقي تلقائياً لعضوية النخبة وتحصل على خصم VIP15 (١٥٪) على طلباتك القادمة.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isVipActive ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2822] bg-[#E2C078]/25 border border-[#C59B4F]/40 px-3.5 py-2 rounded-lg whitespace-nowrap">
              <CheckCircle2 className="w-4 h-4 text-[#0B2822]" />
              <span>كود VIP15 مفعل تلقائياً</span>
            </div>
          ) : (
            <div className="text-xs font-medium text-[#4A5B56] bg-[#FAF9F6] border border-[#0B2822]/10 px-3.5 py-2 rounded-lg whitespace-nowrap tabular-nums">
              متبقي طلب واحد لفتح VIP15
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
