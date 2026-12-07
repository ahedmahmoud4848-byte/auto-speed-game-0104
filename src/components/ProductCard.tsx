import React, { useState } from 'react';
import { Camera, ShoppingBag, Award } from 'lucide-react';
import { Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  isRecommended?: boolean;
  onAddToCart: (product: Product) => void;
  onQuickPreview: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isRecommended = false,
  onAddToCart,
  onQuickPreview,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <article
      id={`product-${product.id}`}
      className={`group flex flex-col bg-white rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 ${
        isRecommended
          ? 'ring-2 ring-[#C59B4F] border border-[#C59B4F]'
          : 'border border-[#0B2822]/10'
      }`}
    >
      {/* Product Image Area (~68% visual lead) */}
      <div className="relative aspect-[4/3] w-full bg-[#F3F0EA] overflow-hidden">
        {!imgError && product.image ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EFECE4] to-[#E3DEC9] text-[#0B2822]">
            <div className="w-12 h-12 rounded-xl border border-[#0B2822]/20 flex items-center justify-center mb-2">
              <ShoppingBag className="w-5 h-5 text-[#8C6321]" />
            </div>
            <span className="font-display text-base font-bold text-[#0B2822] line-clamp-1">
              {product.name}
            </span>
          </div>
        )}

        {/* Maximum 1 subtle top tag */}
        {isRecommended ? (
          <div className="absolute top-3 right-3 bg-[#0B2822] text-[#E2C078] px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 shadow-xs">
            <Award className="w-3.5 h-3.5" />
            <span>موصى به لك</span>
          </div>
        ) : product.badge ? (
          <div className="absolute top-3 right-3 bg-[#FAF9F6]/95 text-[#0B2822] border border-[#0B2822]/10 px-2.5 py-1 rounded-md text-xs font-medium">
            {product.badge}
          </div>
        ) : null}
      </div>

      {/* Card Body - Identical Field Order */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        {/* Clean unboxed metadata */}
        <div className="flex items-center gap-1.5 text-xs text-[#6B7B76] truncate">
          <span>{product.category}</span>
          {product.notes ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{product.notes}</span>
            </>
          ) : null}
        </div>

        <h3 className="text-base font-semibold text-[#10201C] leading-snug line-clamp-1">
          {product.name}
        </h3>

        <p className="text-xs sm:text-sm text-[#4A5B56] leading-relaxed line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="pt-2 border-t border-[#0B2822]/8 flex items-center justify-between gap-2">
          <div className="text-base font-bold text-[#0B2822] tabular-nums whitespace-nowrap">
            {product.price.toLocaleString('en-US')}{' '}
            <span className="text-xs font-medium text-[#4A5B56]">{product.currency}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#0B2822] text-[#FAF9F6] text-xs font-semibold hover:bg-[#133A31] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#E2C078] shrink-0" />
            <span>أضف للحقيبة</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickPreview(product)}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-[#0B2822]/15 text-[#0B2822] text-xs font-medium hover:bg-[#0B2822]/5 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-[#8C6321] shrink-0" />
            <span>معاينة سريعة</span>
          </button>
        </div>
      </div>
    </article>
  );
};
