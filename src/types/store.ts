export type OccasionType = 'gift' | 'daily' | 'evening' | 'home';

export interface Product {
  id: string;
  name: string;
  price: number;
  currency: string;
  category: string;
  image: string;
  description: string;
  badge?: string;
  occasions?: OccasionType[];
  notes?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  addedBy?: string;
}

export interface StoreConfig {
  storeName: string;
  whatsappNumber: string;
  sheetCsvUrl: string;
  freeShippingThreshold: number;
  bundleDiscountThreshold: number;
  adminPin: string;
  currencyDefault: string;
}

export interface OrderForm {
  customerName: string;
  phone: string;
  cityAddress: string;
  gpsLink: string;
  notes: string;
}

export interface OrderReceipt {
  orderNumber: string;
  invoiceText: string;
  whatsappUrl: string;
  total: number;
  currency: string;
  unlockedVipNow: boolean;
}
