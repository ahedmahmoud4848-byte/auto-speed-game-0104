import React, { useState } from 'react';
import { X, Lock, RefreshCw, RotateCcw, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { Product, StoreConfig } from '../types/store';
import { normalizeGoogleSheetCsvUrl, parseProductsFromCsv } from '../utils/csvParser';

interface AdminModalProps {
  isOpen: boolean;
  config: StoreConfig;
  isCustomCatalog: boolean;
  productCount: number;
  onClose: () => void;
  onSaveConfig: (nextConfig: StoreConfig) => void;
  onSyncProducts: (products: Product[]) => void;
  onResetProducts: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  config,
  isCustomCatalog,
  productCount,
  onClose,
  onSaveConfig,
  onSyncProducts,
  onResetProducts,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const [draft, setDraft] = useState<StoreConfig>(config);
  const [syncing, setSyncing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === config.adminPin) {
      setUnlocked(true);
      setPinError(null);
      setDraft(config);
      setPinInput('');
    } else {
      setPinError('رمز المرور غير صحيح (الرمز الافتراضي: 1234).');
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(draft);
    setStatusMsg({ type: 'ok', text: 'تم حفظ إعدادات المتجر بنجاح.' });
  };

  const handleSyncCsv = async () => {
    setStatusMsg(null);
    const normalizedUrl = normalizeGoogleSheetCsvUrl(draft.sheetCsvUrl);
    if (!normalizedUrl) {
      setStatusMsg({ type: 'err', text: 'يرجى لصق رابط Google Sheets CSV أولاً.' });
      return;
    }

    setSyncing(true);
    try {
      const response = await fetch(normalizedUrl);
      if (!response.ok) {
        throw new Error(`تعذر تحميل الملف (${response.status}). تأكد من نشر الورقة للويب بصيغة CSV.`);
      }
      const csvText = await response.text();
      const parsedProducts = parseProductsFromCsv(csvText, draft.currencyDefault);
      onSaveConfig({ ...draft, sheetCsvUrl: normalizedUrl });
      onSyncProducts(parsedProducts);
      setStatusMsg({
        type: 'ok',
        text: `تمت المزامنة بنجاح! تم تحميل ${parsedProducts.length} منتج من Google Sheets.`,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء الاتصال بملف Google Sheets. تأكد من صلاحية الرابط.';
      setStatusMsg({ type: 'err', text: message });
    } finally {
      setSyncing(false);
    }
  };

  const handleDownloadSampleCsv = () => {
    const sample =
      '\uFEFFName,Price,Currency,Category,Image URL,Description,Badge\n' +
      'عود ملكي معتق,620,ر.س,عطور فاخرة,https://example.com/oud.jpg,دهن عود كمبودي فاخر يدوم طويلاً,جديد\n' +
      'مبخرة ذهبية فاخرة,380,ر.س,مباخر وهدايا,https://example.com/mabkhara.jpg,تصميم أنيق للمجالس الراقية,الأكثر مبيعاً\n';
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dar-alasalah-catalog-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#FAF9F6] border border-[#0B2822]/15 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="bg-[#0B2822] text-[#FAF9F6] px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#E2C078]">إدارة المتجر والكتالوج</p>
            <h2 id="admin-modal-title" className="font-display text-xl font-bold">
              لوحة إعدادات المتجر
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق لوحة التحكم"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#FAF9F6]/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!unlocked ? (
            <form onSubmit={handleUnlock} className="max-w-xs mx-auto py-6 space-y-4 text-center">
              <div className="w-12 h-12 mx-auto rounded-xl bg-[#0B2822]/10 text-[#0B2822] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0B2822]">دخول المالك</h3>
                <p className="text-xs text-[#4A5B56] mt-1">
                  أدخل رمز الإدارة لتعديل رقم الواتساب أو ربط Google Sheets (الافتراضي: 1234)
                </p>
              </div>
              <input
                type="password"
                inputMode="numeric"
                dir="ltr"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="1234"
                className="w-full min-h-[44px] px-4 rounded-xl border border-[#0B2822]/20 bg-white text-center text-base tracking-[0.35em] focus:outline-none focus:border-[#0B2822]"
              />
              {pinError && <p className="text-xs text-red-700">{pinError}</p>}
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-xl bg-[#0B2822] text-[#FAF9F6] text-sm font-semibold hover:bg-[#133A31] cursor-pointer"
              >
                فتح لوحة الإعدادات
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {statusMsg && (
                <div
                  className={`rounded-xl px-4 py-3 text-xs font-medium flex items-center gap-2 ${
                    statusMsg.type === 'ok'
                      ? 'bg-emerald-50 text-[#0B2822] border border-[#0B2822]/20'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {statusMsg.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              {/* Google Sheets CSV Sync Section */}
              <div className="rounded-xl bg-white border border-[#0B2822]/12 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#0B2822]">
                      ربط المنتجات عبر Google Sheets CSV
                    </h3>
                    <p className="text-xs text-[#4A5B56] mt-0.5">
                      المنتجات الحالية: <span className="tabular-nums font-semibold">{productCount}</span>{' '}
                      ({isCustomCatalog ? 'مزامنة من Google Sheets' : 'الكتالوج الافتراضي'})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadSampleCsv}
                    className="text-xs font-semibold text-[#8C6321] hover:text-[#0B2822] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>نموذج CSV</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#31423D] mb-1">
                    رابط CSV المنشور (File → Share → Publish to web → CSV)
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={draft.sheetCsvUrl}
                    onChange={(e) => setDraft({ ...draft, sheetCsvUrl: e.target.value })}
                    placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B2822]/15 bg-[#FAF9F6] text-xs text-right focus:outline-none focus:border-[#0B2822]"
                  />
                  <p className="text-[11px] text-[#6B7B76] mt-1">
                    الأعمدة المدعومة: Name, Price, Currency, Category, Image URL, Description, Badge (أو بالعربية).
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleSyncCsv}
                    disabled={syncing}
                    className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#0B2822] text-[#FAF9F6] text-xs font-semibold hover:bg-[#133A31] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                    <span>{syncing ? 'جاري المزامنة...' : 'تحديث المنتجات من الجدول'}</span>
                  </button>

                  {isCustomCatalog && (
                    <button
                      type="button"
                      onClick={() => {
                        onResetProducts();
                        setStatusMsg({ type: 'ok', text: 'تمت استعادة المنتجات الافتراضية.' });
                      }}
                      className="min-h-[42px] px-3.5 rounded-xl border border-[#0B2822]/15 text-xs font-medium text-[#0B2822] hover:bg-[#0B2822]/5 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>استعادة الافتراضي</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Store Settings Form */}
              <form onSubmit={handleSaveSettings} className="space-y-3.5">
                <h3 className="text-sm font-bold text-[#0B2822]">بيانات المتجر والواتساب</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#31423D] mb-1">
                      اسم المتجر
                    </label>
                    <input
                      type="text"
                      value={draft.storeName}
                      onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
                      className="w-full min-h-[40px] px-3 rounded-lg border border-[#0B2822]/15 bg-white text-sm focus:outline-none focus:border-[#0B2822]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#31423D] mb-1">
                      رقم واتساب لاستقبال الطلبات (مع رمز الدولة)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.whatsappNumber}
                      onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                      placeholder="966500000000"
                      className="w-full min-h-[40px] px-3 rounded-lg border border-[#0B2822]/15 bg-white text-sm text-right focus:outline-none focus:border-[#0B2822]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#31423D] mb-1">
                      حد الشحن المجاني
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={draft.freeShippingThreshold}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          freeShippingThreshold: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg border border-[#0B2822]/15 bg-white text-sm tabular-nums focus:outline-none focus:border-[#0B2822]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#31423D] mb-1">
                      رمز PIN للإدارة
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.adminPin}
                      onChange={(e) => setDraft({ ...draft, adminPin: e.target.value })}
                      className="w-full min-h-[40px] px-3 rounded-lg border border-[#0B2822]/15 bg-white text-sm text-right focus:outline-none focus:border-[#0B2822]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-[#0B2822] text-[#FAF9F6] text-sm font-semibold hover:bg-[#133A31] cursor-pointer"
                >
                  حفظ الإعدادات
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
