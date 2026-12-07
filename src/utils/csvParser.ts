import { Product, OccasionType } from '../types/store';

function splitCsvRows(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        row.push(field.trim());
        field = '';
      } else if (char === '\r' && next === '\n') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += char;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.length > 0));
}

export function normalizeGoogleSheetCsvUrl(inputUrl: string): string {
  const trimmed = inputUrl.trim();
  if (!trimmed) return '';

  // Convert standard Google Sheets edit link to direct CSV export link if needed
  const match = trimmed.match(/https:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && !trimmed.includes('output=csv') && !trimmed.includes('format=csv')) {
    const sheetId = match[1];
    const gidMatch = trimmed.match(/[?&#]gid=(\d+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
  }
  return trimmed;
}

function inferOccasions(category: string, description: string): OccasionType[] {
  const text = `${category} ${description}`;
  const list: OccasionType[] = [];
  if (/هدي|طقم|صندوق|فاخر/.test(text)) list.push('gift');
  if (/مساء|سهرة|عود|ملكي|رسمي/.test(text)) list.push('evening');
  if (/يومي|مسك|خفيف|شال/.test(text)) list.push('daily');
  if (/منزل|مبخر|ديكور|غرفة|صندوق/.test(text)) list.push('home');
  return list.length > 0 ? list : ['gift', 'daily'];
}

export function parseProductsFromCsv(csvText: string, fallbackCurrency = 'ر.س'): Product[] {
  const rows = splitCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('ملف CSV لا يحتوي على صفوف منتجات صالحة.');
  }

  const headers = rows[0].map((h) => h.toLowerCase().trim());

  const findIndex = (candidates: string[]) =>
    headers.findIndex((h) => candidates.some((c) => h === c || h.includes(c)));

  const nameIdx = findIndex(['name', 'الاسم', 'اسم المنتج', 'المنتج', 'title']);
  const priceIdx = findIndex(['price', 'السعر', 'سعر']);
  const currencyIdx = findIndex(['currency', 'العملة', 'عملة']);
  const categoryIdx = findIndex(['category', 'الفئة', 'التصنيف', 'القسم']);
  const imageIdx = findIndex(['image url', 'image_url', 'image', 'img', 'رابط الصورة', 'الصورة']);
  const descIdx = findIndex(['description', 'desc', 'الوصف', 'التفاصيل']);
  const badgeIdx = findIndex(['badge', 'الشارة', 'وسم', 'التمييز']);

  if (nameIdx === -1 || priceIdx === -1) {
    throw new Error('تأكد من وجود عمودي الاسم (Name) والسعر (Price) في الصف الأول من ملف Google Sheets.');
  }

  const products: Product[] = [];

  for (let i = 1; i < rows.length; i++) {
    const cols = rows[i];
    const name = cols[nameIdx]?.trim();
    if (!name) continue;

    const rawPrice = (cols[priceIdx] || '0').replace(/[^\d.]/g, '');
    const price = parseFloat(rawPrice);
    if (Number.isNaN(price) || price <= 0) continue;

    const currency = (currencyIdx !== -1 && cols[currencyIdx]?.trim()) || fallbackCurrency;
    const category = (categoryIdx !== -1 && cols[categoryIdx]?.trim()) || 'مقتنيات مختارة';
    const image = (imageIdx !== -1 && cols[imageIdx]?.trim()) || '';
    const description =
      (descIdx !== -1 && cols[descIdx]?.trim()) || 'منتج مختار بعناية من مجموعتنا الحصرية.';
    const badge = badgeIdx !== -1 ? cols[badgeIdx]?.trim() || undefined : undefined;

    products.push({
      id: `sheet-${i}-${name.slice(0, 12).replace(/\s+/g, '-')}`,
      name,
      price,
      currency,
      category,
      image,
      description,
      badge,
      occasions: inferOccasions(category, description),
    });
  }

  if (products.length === 0) {
    throw new Error('لم يتم العثور على منتجات صالحة بأسعار صحيحة في الملف.');
  }

  return products;
}
