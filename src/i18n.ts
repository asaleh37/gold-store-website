export type Lang = 'ar' | 'en'

export const strings = {
  ar: {
    brand: 'السعدني للمجوهرات',
    tagline: 'أناقة الذهب في كل قطعة',
    all: 'الكل',
    featured: 'مميز',
    karat: 'عيار',
    weight: 'الوزن',
    grams: 'جرام',
    perGram: 'سعر الجرام',
    karatTitle: 'أسعار الذهب حسب العيار',
    noKarat: 'لا توجد أسعار عيار متاحة حالياً',
    viewItems: 'القطع',
    viewKarat: 'أسعار العيار',
    loading: 'جارٍ تحميل الأسعار...',
    error: 'تعذر تحميل البيانات',
    updated: 'آخر تحديث',
    nextRefresh: 'التحديث التالي خلال',
    refreshNow: 'تحديث الآن',
    presentation: 'عرض تقديمي',
    exit: 'إنهاء العرض',
    previous: 'السابق',
    next: 'التالي',
    language: 'English',
    noImage: 'لا توجد صورة',
  },
  en: {
    brand: 'Al-Saadani Jewelry',
    tagline: 'Gold elegance in every piece',
    all: 'All',
    featured: 'Featured',
    karat: 'Karat',
    weight: 'Weight',
    grams: 'g',
    perGram: 'Per gram',
    karatTitle: 'Gold prices by karat',
    noKarat: 'No karat prices available right now',
    viewItems: 'Items',
    viewKarat: 'Karat prices',
    loading: 'Loading prices...',
    error: 'Could not load the data',
    updated: 'Last updated',
    nextRefresh: 'Next refresh in',
    refreshNow: 'Refresh now',
    presentation: 'Presentation',
    exit: 'Exit presentation',
    previous: 'Previous',
    next: 'Next',
    language: 'عربي',
    noImage: 'No image',
  },
} as const

export const categoryLabels: Record<string, Record<Lang, string>> = {
  ring: { ar: 'خواتم', en: 'Rings' },
  necklace: { ar: 'سلاسل', en: 'Necklaces' },
  bracelet: { ar: 'أساور', en: 'Bracelets' },
  earring: { ar: 'أقراط', en: 'Earrings' },
  coin: { ar: 'جنيهات', en: 'Coins' },
  bar: { ar: 'سبائك', en: 'Bars' },
}

export function categoryLabel(category: string, lang: Lang): string {
  return categoryLabels[category]?.[lang] ?? category
}

const LOCALES: Record<Lang, string> = { ar: 'ar-EG', en: 'en-US' }

const CURRENCY_SYMBOLS: Record<string, Record<Lang, string>> = {
  EGP: { ar: 'ج.م', en: 'EGP' },
  SAR: { ar: 'ر.س', en: 'SAR' },
  AED: { ar: 'د.إ', en: 'AED' },
  USD: { ar: '$', en: 'USD' },
  EUR: { ar: '€', en: 'EUR' },
}

/** Formats a number with the digits and separators of the given language (Arabic-Indic digits in Arabic). */
export function formatNumber(value: number, lang: Lang, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat(LOCALES[lang], { maximumFractionDigits }).format(value)
}

export function currencyLabel(currency: string, lang: Lang): string {
  return CURRENCY_SYMBOLS[currency]?.[lang] ?? currency
}

export function formatPrice(value: number | null, currency: string, lang: Lang): string {
  if (value == null) return '—'
  return `${formatNumber(value, lang)} ${currencyLabel(currency, lang)}`
}
