import React, { useMemo, useState } from 'react';
import { X, ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { OccasionType, Product } from '../types/store';

interface SmartFinderModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSelectRecommendation: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

type BudgetRange = 'low' | 'mid' | 'high';

const OCCASION_OPTIONS: { id: OccasionType; label: string; sub: string }[] = [
  { id: 'gift', label: 'إهداء فاخر لشخص عزيز', sub: 'تغليف أنيق وحضور لافت' },
  { id: 'evening', label: 'مناسبات وسهرات رسمية', sub: 'ثبات عالٍ وطابع شرقي مهيب' },
  { id: 'daily', label: 'استخدام يومي راقٍ', sub: 'لمسة ناعمة ومتوازنة طوال اليوم' },
  { id: 'home', label: 'اقتناء للمنزل والمجلس', sub: 'تجهيز المجالس واستقبال الضيوف' },
];

const BUDGET_OPTIONS: { id: BudgetRange; label: string; sub: string }[] = [
  { id: 'low', label: 'أقل من ٤٥٠ ر.س', sub: 'اختيارات ذكية بأسعار ميسرة' },
  { id: 'mid', label: '٤٥٠ – ٦٠٠ ر.س', sub: 'توازن مثالي بين الفخامة والقيمة' },
  { id: 'high', label: 'أكثر من ٦٠٠ ر.س', sub: 'إصدارات النخبة والمجموعات الملكية' },
];

export const SmartFinderModal: React.FC<SmartFinderModalProps> = ({
  isOpen,
  products,
  onClose,
  onSelectRecommendation,
  onAddToCart,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [occasion, setOccasion] = useState<OccasionType>('gift');
  const [categoryPref, setCategoryPref] = useState<string>('الكل');
  const [budget, setBudget] = useState<BudgetRange>('mid');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['الكل', ...unique];
  }, [products]);

  const bestMatch = useMemo(() => {
    if (products.length === 0) return null;

    const scored = products.map((product) => {
      let score = 0;

      // Occasion match
      if (product.occasions?.includes(occasion)) {
        score += 40;
      } else {
        const text = `${product.name} ${product.description} ${product.category}`;
        if (occasion === 'gift' && /هدي|طقم|صندوق|فاخر/.test(text)) score += 30;
        if (occasion === 'evening' && /عود|ملكي|سهرة|مسك/.test(text)) score += 30;
        if (occasion === 'daily' && /يومي|مسك|شال/.test(text)) score += 30;
        if (occasion === 'home' && /مبخرة|رخام|صندوق/.test(text)) score += 30;
      }

      // Category preference match
      if (categoryPref !== 'الكل' && product.category === categoryPref) {
        score += 35;
      }

      // Budget match
      if (budget === 'low') {
        score += product.price < 450 ? 35 : Math.max(0, 20 - (product.price - 450) / 25);
      } else if (budget === 'mid') {
        score +=
          product.price >= 450 && product.price <= 600
            ? 35
            : Math.max(0, 20 - Math.abs(product.price - 525) / 25);
      } else {
        score += product.price > 600 ? 35 : Math.max(0, 20 - (600 - product.price) / 25);
      }

      if (product.badge) score += 5;

      return { product, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored[0]?.product || products[0];
  }, [products, occasion, categoryPref, budget]);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setStep(1);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="finder-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#FAF9F6] border border-[#0B2822]/15 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#0B2822] text-[#FAF9F6] px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#E2C078]">
              {step === 3 ? 'الترشيح الأنسب لك' : `الخطوة ${step} من ٢`}
            </p>
            <h2 id="finder-title" className="font-display text-xl font-bold mt-0.5">
              مساعد اختيار المنتج المثالي
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="إغلاق"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#FAF9F6]/75 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-[#0B2822] mb-3">
                  ١. ما هي المناسبة أو الغرض من الاقتناء؟
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {OCCASION_OPTIONS.map((opt) => {
                    const active = occasion === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setOccasion(opt.id)}
                        className={`text-right p-3.5 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0B2822] text-[#FAF9F6] border-[#0B2822]'
                            : 'bg-white text-[#10201C] border-[#0B2822]/12 hover:border-[#0B2822]/35'
                        }`}
                      >
                        <div className="text-sm font-semibold">{opt.label}</div>
                        <div
                          className={`text-xs mt-1 ${
                            active ? 'text-[#E2C078]' : 'text-[#4A5B56]'
                          }`}
                        >
                          {opt.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#0B2822] mb-2.5">
                  تفضيل الفئة (اختياري)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryPref(cat)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        categoryPref === cat
                          ? 'bg-[#E2C078]/25 border-[#C59B4F] text-[#0B2822] font-semibold'
                          : 'bg-white border-[#0B2822]/12 text-[#4A5B56] hover:text-[#0B2822]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full min-h-[48px] rounded-xl bg-[#0B2822] text-[#FAF9F6] text-sm font-semibold hover:bg-[#133A31] transition-colors cursor-pointer"
              >
                التالي: تحديد الميزانية
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-[#0B2822] mb-3">
                  ٢. ما هي الميزانية المناسبة لك؟
                </h3>
                <div className="space-y-2.5">
                  {BUDGET_OPTIONS.map((opt) => {
                    const active = budget === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setBudget(opt.id)}
                        className={`w-full text-right p-4 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                          active
                            ? 'bg-[#0B2822] text-[#FAF9F6] border-[#0B2822]'
                            : 'bg-white text-[#10201C] border-[#0B2822]/12 hover:border-[#0B2822]/35'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold">{opt.label}</div>
                          <div
                            className={`text-xs mt-0.5 ${
                              active ? 'text-[#E2C078]' : 'text-[#4A5B56]'
                            }`}
                          >
                            {opt.sub}
                          </div>
                        </div>
                        {active && <Check className="w-4 h-4 text-[#E2C078] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[48px] px-4 rounded-xl border border-[#0B2822]/15 text-sm font-medium text-[#0B2822] hover:bg-[#0B2822]/5 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>رجوع</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex-1 min-h-[48px] rounded-xl bg-[#0B2822] text-[#FAF9F6] text-sm font-semibold hover:bg-[#133A31] transition-colors cursor-pointer"
                >
                  اعرض الترشيح المثالي
                </button>
              </div>
            </div>
          )}

          {step === 3 && bestMatch && (
            <div className="space-y-5">
              <div className="rounded-xl bg-white border border-[#C59B4F] overflow-hidden flex flex-col sm:flex-row">
                <div className="sm:w-44 aspect-[4/3] sm:aspect-auto bg-[#F3F0EA] shrink-0">
                  <img
                    src={bestMatch.image}
                    alt={bestMatch.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#8C6321]">
                      موصى به لك · {bestMatch.category}
                    </div>
                    <h3 className="text-base font-bold text-[#0B2822] mt-1">{bestMatch.name}</h3>
                    <p className="text-xs text-[#4A5B56] mt-1 leading-relaxed line-clamp-2">
                      {bestMatch.description}
                    </p>
                  </div>
                  <div className="text-base font-bold text-[#0B2822] tabular-nums pt-1">
                    {bestMatch.price.toLocaleString('en-US')} {bestMatch.currency}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(bestMatch);
                    onSelectRecommendation(bestMatch);
                    resetAndClose();
                  }}
                  className="min-h-[48px] rounded-xl bg-[#0B2822] text-[#FAF9F6] text-sm font-semibold hover:bg-[#133A31] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-[#E2C078]" />
                  <span>أضف للحقيبة فوراً</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectRecommendation(bestMatch);
                    resetAndClose();
                  }}
                  className="min-h-[48px] rounded-xl border border-[#0B2822]/20 text-[#0B2822] text-sm font-medium hover:bg-[#0B2822]/5 cursor-pointer"
                >
                  تمييز في المتجر
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full text-center text-xs text-[#4A5B56] hover:text-[#0B2822] underline underline-offset-4 cursor-pointer"
              >
                إعادة الاختبار باختيارات أخرى
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
