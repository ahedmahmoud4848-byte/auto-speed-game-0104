import React from 'react';
import { ShoppingBag, Settings } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  storeName: string;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  onOpenFinder: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  storeName,
  cartCount,
  onOpenCart,
  onOpenAdmin,
  onOpenFinder,
}) => {
  return (
    <header className="bg-[#FAF9F6]/95 md:sticky md:top-9 z-30 border-b border-[#0B2822]/10 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-bold tracking-tight text-[#0B2822] whitespace-nowrap shrink-0"
        >
          {storeName}
        </a>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#3B4C47]">
          <a
            href="#top"
            className="hover:text-[#0B2822] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            الرئيسية
          </a>
          <a
            href="#catalog"
            className="hover:text-[#0B2822] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            المجموعة
          </a>
          <button
            type="button"
            onClick={onOpenFinder}
            className="hover:text-[#0B2822] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            مساعد الاختيار
          </button>
          <a
            href="#vip-wallet"
            className="hover:text-[#0B2822] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            محفظة النخبة
          </a>
        </nav>

        {/* Zone 3: Primary Cart CTA + subtle admin gear + optional PWA install */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />

          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="إعدادات المتجر ولوحة التحكم"
            title="إعدادات المتجر"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#4A5B56] hover:text-[#0B2822] hover:bg-[#0B2822]/5 transition-colors shrink-0 cursor-pointer"
          >
            <Settings className="w-4.5 h-4.5" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0B2822] text-[#FAF9F6] text-xs sm:text-sm font-medium hover:bg-[#133A31] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#E2C078]" />
            <span>الحقيبة</span>
            <span className="tabular-nums text-[#E2C078] font-semibold">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
};
