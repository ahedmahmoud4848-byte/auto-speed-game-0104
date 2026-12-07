
export type AppVertical = "ecommerce" | "restaurant" | "services";

export interface EnterpriseConfig {
  vertical: AppVertical;
  brandName: string;
  whatsapp: string;
  currency: string;
  lang: "ar" | "en";
  enableLoyalty: boolean;
  enableFlashSale: boolean;
  enableAiHelper: boolean;
}

export const DEFAULT_ENTERPRISE_CONFIG: EnterpriseConfig = {
  vertical: "ecommerce",
  brandName: "Enterprise Store",
  whatsapp: "966500000000",
  currency: "USD",
  lang: "ar",
  enableLoyalty: true,
  enableFlashSale: true,
  enableAiHelper: true,
};

export function getVerticalLabels(vertical: AppVertical, lang: "ar" | "en") {
  const map = {
    ecommerce: { ar: { cta: "أضف للسلة", action: "إتمام الشراء عبر واتساب" }, en: { cta: "Add to Cart", action: "Checkout via WhatsApp" } },
    restaurant: { ar: { cta: "اطلب الوجبة", action: "إرسال الطلب للمطبخ" }, en: { cta: "Order Dish", action: "Send Order to Kitchen" } },
    services: { ar: { cta: "احجز الخدمة", action: "تأكيد الحجز عبر واتساب" }, en: { cta: "Book Service", action: "Confirm Booking on WhatsApp" } },
  };
  return map[vertical][lang];
}
