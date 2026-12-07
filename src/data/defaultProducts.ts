import { Product, StoreConfig } from '../types/store';

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  storeName: 'لعبة تحدي السرعة',
  whatsappNumber: '966500000000',
  sheetCsvUrl: '',
  freeShippingThreshold: 500,
  bundleDiscountThreshold: 850,
  adminPin: '1234',
  currencyDefault: 'ر.س',
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'oud-al-sultan',
    name: 'عطر عود السلطان الملكي',
    price: 580,
    currency: 'ر.س',
    category: 'عطور فاخرة',
    image: '/src/assets/images/product_oud_sultan_1796512022295.jpg',
    description:
      'خلاصة عطرية مركزة ١٠٠ مل تجمع بين دهن العود الكمبودي المعتق والعنبر الملكي مع لمسة دافئة من الهيل والزعفران.',
    badge: 'الأكثر طلباً',
    occasions: ['evening', 'gift'],
    notes: 'عود كمبودي · عنبر ملكي · زعفران',
  },
  {
    id: 'amber-damascus-musk',
    name: 'مسك العنبر والزعفران',
    price: 420,
    currency: 'ر.س',
    category: 'عطور فاخرة',
    image: '/src/assets/images/product_amber_musk_1796512022691.jpg',
    description:
      'توليفة يومية راقية بعبير المسك الأبيض الصافي وخلاصة الزعفران الأحمر وخشب الصندل بثبات يدوم طوال اليوم.',
    badge: 'إصدار خاص',
    occasions: ['daily', 'evening', 'gift'],
    notes: 'مسك أبيض · زعفران · خشب الصندل',
  },
  {
    id: 'marble-brass-mabkhara',
    name: 'مبخرة الرخام الأخضر والنحاس',
    price: 340,
    currency: 'ر.س',
    category: 'مباخر وهدايا',
    image: '/src/assets/images/product_mabkhara_brass_1796512023014.jpg',
    description:
      'مبخرة معمارية فاخرة منحوتة من الرخام الأخضر الطبيعي ومزودة بشبكة نحاس مصقول بتصميم هندسي إسلامي معاصر.',
    badge: 'صناعة يدوية',
    occasions: ['home', 'gift'],
    notes: 'رخام طبيعي · نحاس مصقول',
  },
  {
    id: 'emerald-watch-box',
    name: 'صندوق ساعات جلد سافيانو',
    price: 490,
    currency: 'ر.س',
    category: 'إكسسوارات فاخرة',
    image: '/src/assets/images/product_watch_box_1796512022488.jpg',
    description:
      'صندوق فاخر لحفظ الساعات والمقتنيات من جلد السافيانو الزمردي المبطن بالمخمل مع قفل معدني مطلي بالذهب المطفي.',
    badge: 'هدية مثالية',
    occasions: ['gift', 'home'],
    notes: 'جلد إيطالي · بطانة مخملية',
  },
  {
    id: 'champagne-silk-shawl',
    name: 'شال كشمير وحرير مطرز',
    price: 650,
    currency: 'ر.س',
    category: 'إكسسوارات فاخرة',
    image: '/src/assets/images/product_silk_shawl_1796512023027.jpg',
    description:
      'شال شتوي وخريفي خفيف من الكشمير الطبيعي الممزوج بالحرير الخالص مع تطريز هندسي دقيق بخيوط الشامبين الذهبية.',
    badge: 'نسج يدوي',
    occasions: ['evening', 'gift', 'daily'],
    notes: 'كشمير طبيعي · حرير خالص',
  },
  {
    id: 'onyx-cufflinks-pen-set',
    name: 'طقم أزرار أونيكس وقلم مذهب',
    price: 790,
    currency: 'ر.س',
    category: 'إكسسوارات فاخرة',
    image: '/src/assets/images/product_cufflinks_set_1796512024065.jpg',
    description:
      'طقم رسمي يضم أزرار أكمام من حجر الأونيكس الأسود المؤطر بالذهب مع قلم حبر فاخر داخل صينية عرض جلدية أنيقة.',
    badge: 'مجموعة النخبة',
    occasions: ['evening', 'gift'],
    notes: 'أونيكس طبيعي · طلاء ذهب',
  },
];
