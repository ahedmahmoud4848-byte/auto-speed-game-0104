import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Users } from 'lucide-react';
import { DEFAULT_PRODUCTS, DEFAULT_STORE_CONFIG } from './data/defaultProducts';
import { CartItem, Product, StoreConfig } from './types/store';
import { decodeGroupCartParam } from './utils/storeLogic';
import { FlashSaleBar } from './components/FlashSaleBar';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductCard } from './components/ProductCard';
import { SmartFinderModal } from './components/SmartFinderModal';
import { QuickPreviewModal } from './components/QuickPreviewModal';
import { CartDrawer } from './components/CartDrawer';
import { AdminModal } from './components/AdminModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEYS = {
  CONFIG: 'dar_alasalah_config_v1',
  PRODUCTS: 'dar_alasalah_products_v1',
  CART: 'dar_alasalah_cart_v1',
  ORDERS_COUNT: 'dar_vip_orders_count',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [config, setConfig] = useState<StoreConfig>(() =>
    readJson<StoreConfig>(STORAGE_KEYS.CONFIG, DEFAULT_STORE_CONFIG)
  );
  const [customProducts, setCustomProducts] = useState<Product[] | null>(() =>
    readJson<Product[] | null>(STORAGE_KEYS.PRODUCTS, null)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readJson<CartItem[]>(STORAGE_KEYS.CART, [])
  );
  const [ordersCount, setOrdersCount] = useState<number>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS_COUNT);
    const num = raw ? parseInt(raw, 10) : 0;
    return Number.isNaN(num) ? 0 : num;
  });

  const [isGroupOrder, setIsGroupOrder] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [recommendedProductId, setRecommendedProductId] = useState<string | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isFinderOpen, setIsFinderOpen] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const products = customProducts && customProducts.length > 0 ? customProducts : DEFAULT_PRODUCTS;

  // Hydrate shared group cart from ?groupCart=... URL parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const groupParam = params.get('groupCart');
    if (groupParam) {
      const sharedItems = decodeGroupCartParam(groupParam);
      if (sharedItems.length > 0) {
        setIsGroupOrder(true);
        setCart((prev) => {
          const merged = [...prev];
          for (const shared of sharedItems) {
            const existing = merged.find((i) => i.productId === shared.productId);
            if (!existing) {
              merged.push(shared);
            }
          }
          return merged;
        });
        setIsCartOpen(true);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    if (customProducts) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(customProducts));
    } else {
      localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    }
  }, [customProducts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS_COUNT, String(ordersCount));
  }, [ordersCount]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['الكل', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'الكل' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isVipActive = ordersCount >= 1;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });
    showToast(`تمت إضافة «${product.name}» إلى الحقيبة`);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleSelectRecommendation = (product: Product) => {
    setRecommendedProductId(product.id);
    setSelectedCategory('الكل');
    setSearchQuery('');
    window.setTimeout(() => {
      const el = document.getElementById(`product-${product.id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#10201C] pb-16 md:pb-0">
      {/* 1. Slim Sticky Flash Sale Bar */}
      <FlashSaleBar
        freeShippingThreshold={config.freeShippingThreshold}
        currency={config.currencyDefault}
        onShopNow={() => {
          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* 2. Top Navigation Contract */}
      <Header
        storeName={config.storeName}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenFinder={() => setIsFinderOpen(true)}
      />

      {/* Shared Group Order Banner (if opened via friend link) */}
      {isGroupOrder && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="rounded-xl bg-[#E2C078]/20 border border-[#C59B4F]/45 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#0B2822]">
            <div className="flex items-center gap-2 font-medium">
              <Users className="w-4 h-4 text-[#8C6321] shrink-0" />
              <span>أنت تتصفح طلباً جماعياً مشتركاً — أضف اختياراتك وسوف تُجمع في نفس الفاتورة.</span>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="text-xs font-bold underline underline-offset-4 cursor-pointer"
            >
              عرض السلة المشتركة
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {/* 3. Hero + VIP Wallet */}
        <HeroSection
          featuredProduct={products[0]}
          ordersCount={ordersCount}
          isVipActive={isVipActive}
          onOpenFinder={() => setIsFinderOpen(true)}
          onQuickAddFeatured={handleAddToCart}
        />

        {/* 4. Curated Product Catalog */}
        <section
          id="catalog"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#0B2822]/10 pb-5">
            <div>
              <p className="text-xs font-medium text-[#8C6321]">مقتنيات مختارة بعناية</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2822] mt-1">
                المجموعة الفاخرة
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search Box */}
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#6B7B76] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن عطر أو إكسسوار..."
                  aria-label="بحث في المنتجات"
                  className="w-full sm:w-60 min-h-[42px] pr-9 pl-3 rounded-xl border border-[#0B2822]/12 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#0B2822]"
                />
              </div>

              <button
                type="button"
                onClick={() => setIsFinderOpen(true)}
                className="min-h-[42px] px-4 rounded-xl bg-white border border-[#0B2822]/15 text-xs font-semibold text-[#0B2822] hover:bg-[#0B2822]/5 inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#8C6321]" />
                <span>مساعد اختيار المنتج المثالي</span>
              </button>
            </div>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="تصنيفات المنتجات"
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B2822] text-[#FAF9F6]'
                      : 'bg-white border border-[#0B2822]/10 text-[#4A5B56] hover:text-[#0B2822]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#0B2822]/10 p-12 text-center space-y-3">
              <p className="text-base font-semibold text-[#0B2822]">
                لا توجد منتجات مطابقة لبحثك حالياً
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('الكل');
                  setSearchQuery('');
                }}
                className="min-h-[40px] px-4 rounded-lg bg-[#0B2822] text-white text-xs font-medium cursor-pointer"
              >
                عرض جميع المنتجات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isRecommended={product.id === recommendedProductId}
                  onAddToCart={handleAddToCart}
                  onQuickPreview={(prod) => setPreviewProduct(prod)}
                />
              ))}
            </div>
          )}
        </section>

        {/* 5. Craftsmanship & Trust Footer Band */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="rounded-2xl bg-[#F3F0EA] border border-[#0B2822]/10 p-6 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-6 text-right">
            <div>
              <h3 className="text-sm font-bold text-[#0B2822]">ضمان الأصالة والثبات</h3>
              <p className="text-xs text-[#4A5B56] mt-1.5 leading-relaxed">
                جميع العطور محضرة من زيوت عطرية نقية وخلاصات طبيعية معتقة بتركيز عالٍ يليق بذائقتك.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B2822]">توصيل سريع لدول الخليج ومصر</h3>
              <p className="text-xs text-[#4A5B56] mt-1.5 leading-relaxed">
                تجهيز فوري للطلبات عبر واتساب مع إمكانية مشاركة رابط الطلب الجماعي وإرفاق موقعك بدقة.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B2822]">مكافآت تلقائية للعملاء</h3>
              <p className="text-xs text-[#4A5B56] mt-1.5 leading-relaxed">
                خصم باقات ١٠٪ وتخفيض النخبة VIP15 بنسبة ١٥٪ يُطبقان تلقائياً دون أي تعقيد.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#0B2822]/10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#4A5B56]">
          <p>
            © {new Date().getFullYear()} {config.storeName} — جميع الحقوق محفوظة
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setIsFinderOpen(true)}
              className="hover:text-[#0B2822] cursor-pointer"
            >
              مساعد الاختيار
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="hover:text-[#0B2822] cursor-pointer"
            >
              حقيبة التسوق
            </button>
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="hover:text-[#0B2822] cursor-pointer"
            >
              إعدادات المتجر
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Ergonomic Bottom Tab Bar */}
      <MobileBottomNav
        cartCount={totalCartCount}
        onOpenFinder={() => setIsFinderOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Non-intrusive Add-to-Cart Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0B2822] text-[#FAF9F6] border border-[#E2C078]/40 px-4 py-2.5 rounded-xl text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}

      {/* Offline PWA Banner */}
      <OfflineIndicator />

      {/* Modals & Drawers */}
      <SmartFinderModal
        isOpen={isFinderOpen}
        products={products}
        onClose={() => setIsFinderOpen(false)}
        onSelectRecommendation={handleSelectRecommendation}
        onAddToCart={handleAddToCart}
      />

      <QuickPreviewModal
        product={previewProduct}
        onClose={() => setPreviewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        cart={cart}
        products={products}
        config={config}
        ordersCount={ordersCount}
        isGroupOrder={isGroupOrder}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        onOrderCompleted={() => setOrdersCount((c) => c + 1)}
      />

      <AdminModal
        isOpen={isAdminOpen}
        config={config}
        isCustomCatalog={!!customProducts}
        productCount={products.length}
        onClose={() => setIsAdminOpen(false)}
        onSaveConfig={(nextConfig) => setConfig(nextConfig)}
        onSyncProducts={(synced) => setCustomProducts(synced)}
        onResetProducts={() => setCustomProducts(null)}
      />
    </div>
  );
}
