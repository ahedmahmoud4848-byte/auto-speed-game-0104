
export type ThemePreset = "luxury-gold" | "royal-blue" | "emerald-dark" | "modern-rose";

export const THEME_PRESETS: Record<ThemePreset, { primary: string; bg: string; card: string; text: string; name: string }> = {
  "luxury-gold": { primary: "#d97706", bg: "#0f172a", card: "#1e293b", text: "#f8fafc", name: "الذهبي الملكي | Luxury Gold" },
  "royal-blue": { primary: "#2563eb", bg: "#f8fafc", card: "#ffffff", text: "#0f172a", name: "الأزرق الاحترافي | Royal Blue" },
  "emerald-dark": { primary: "#10b981", bg: "#064e3b", card: "#065f46", text: "#ecfdf5", name: "الزمردي الداكن | Emerald Dark" },
  "modern-rose": { primary: "#e11d48", bg: "#fff1f2", card: "#ffffff", text: "#881337", name: "الوردي العصري | Modern Rose" }
};

export function applyThemePreset(preset: ThemePreset) {
  const t = THEME_PRESETS[preset];
  document.documentElement.style.setProperty("--theme-primary", t.primary);
  document.documentElement.style.setProperty("--theme-bg", t.bg);
  document.documentElement.style.setProperty("--theme-card", t.card);
  document.documentElement.style.setProperty("--theme-text", t.text);
  localStorage.setItem("active_theme_preset", preset);
}
