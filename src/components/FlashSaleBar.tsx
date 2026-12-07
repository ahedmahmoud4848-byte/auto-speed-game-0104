import React, { useEffect, useState } from 'react';
import { X, Clock } from 'lucide-react';

interface FlashSaleBarProps {
  freeShippingThreshold: number;
  currency: string;
  onShopNow: () => void;
}

export const FlashSaleBar: React.FC<FlashSaleBarProps> = ({
  freeShippingThreshold,
  currency,
  onShopNow,
}) => {
  const [dismissed, setDismissed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(2 * 60 * 60); // 02:00:00

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 2 * 60 * 60));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (dismissed) return null;

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="sticky top-0 z-40 h-9 bg-[#0B2822] text-[#FAF9F6] border-b border-[#C59B4F]/25 px-3 sm:px-6 flex items-center justify-between text-xs">
      <div className="w-8 shrink-0 hidden sm:block" />

      <div className="flex items-center justify-center gap-2 sm:gap-3 overflow-hidden min-w-0">
        <Clock className="w-3.5 h-3.5 text-[#E2C078] shrink-0" aria-hidden="true" />
        <button
          type="button"
          onClick={onShopNow}
          className="truncate text-right hover:text-[#E2C078] transition-colors cursor-pointer"
        >
          شحن مجاني فوق {freeShippingThreshold} {currency} وخصم باقات تلقائي ١٠٪
        </button>
        <span
          dir="ltr"
          className="tabular-nums font-semibold text-[#E2C078] whitespace-nowrap shrink-0"
          aria-label="الوقت المتبقي للعرض"
        >
          {hours}:{minutes}:{seconds}
        </span>
      </div>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="إغلاق شريط العرض"
        className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#FAF9F6]/70 hover:text-white transition-colors shrink-0 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
