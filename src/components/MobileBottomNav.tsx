import React from 'react';
import { Store, SlidersHorizontal, Crown, ShoppingBag } from 'lucide-react';

interface MobileBottomNavProps {
  cartCount: number;
  onOpenFinder: () => void;
  onOpenCart: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  cartCount,
  onOpenFinder,
  onOpenCart,
}) => {
  return (
    <nav
      aria-label="التنقل السريع"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-t border-[#0B2822]/12 h-14 px-2 grid grid-cols-4 items-center"
    >
      <a
        href="#catalog"
        className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#0B2822]"
      >
        <Store className="w-5 h-5" />
        <span className="text-[10px] font-semibold">المتجر</span>
      </a>

      <button
        type="button"
        onClick={onOpenFinder}
        className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#4A5B56] hover:text-[#0B2822] cursor-pointer"
      >
        <SlidersHorizontal className="w-5 h-5" />
        <span className="text-[10px] font-medium">المساعد</span>
      </button>

      <a
        href="#vip-wallet"
        className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#4A5B56] hover:text-[#0B2822]"
      >
        <Crown className="w-5 h-5 text-[#8C6321]" />
        <span className="text-[10px] font-medium">النخبة VIP</span>
      </a>

      <button
        type="button"
        onClick={onOpenCart}
        className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#0B2822] relative cursor-pointer"
      >
        <div className="relative">
          <ShoppingBag className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -left-2 min-w-[16px] h-4 px-1 rounded-full bg-[#0B2822] text-[#E2C078] text-[10px] font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          )}
        </div>
        <span className="text-[10px] font-semibold">الحقيبة</span>
      </button>
    </nav>
  );
};
