import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#0B2822]/20 text-xs font-medium text-[#0B2822] hover:bg-[#0B2822]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#0B2822]/20 text-xs font-medium text-[#0B2822] hover:bg-[#0B2822]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>تثبيت</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#FAF9F6] border border-[#0B2822]/15 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-[#0B2822]">تثبيت التطبيق على iPhone</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#4A5B56] hover:text-[#0B2822] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2.5 text-sm text-[#31423D] leading-relaxed">
                <li className="flex items-center gap-2">
                  <span className="font-bold text-[#8C6321]">١.</span>
                  <span>اضغط على زر المشاركة</span>
                  <Share className="w-4 h-4 text-[#0B2822] inline shrink-0" />
                  <span>في شريط سفاري.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-[#8C6321]">٢.</span>
                  <span>مرر للأسفل واختر «إضافة إلى الشاشة الرئيسية».</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#0B2822] text-sm font-medium text-[#FAF9F6] hover:bg-[#133A31] transition-colors cursor-pointer"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
