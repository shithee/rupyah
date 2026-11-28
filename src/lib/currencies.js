// Top 25 countries by economic relevance, with their primary currency.
export const COUNTRIES = [
  { country: "India", code: "IN", currency: "INR", symbol: "₹", locale: "en-IN" },
  { country: "United States", code: "US", currency: "USD", symbol: "$", locale: "en-US" },
  { country: "United Kingdom", code: "GB", currency: "GBP", symbol: "£", locale: "en-GB" },
  { country: "Germany", code: "DE", currency: "EUR", symbol: "€", locale: "de-DE" },
  { country: "France", code: "FR", currency: "EUR", symbol: "€", locale: "fr-FR" },
  { country: "Canada", code: "CA", currency: "CAD", symbol: "$", locale: "en-CA" },
  { country: "Australia", code: "AU", currency: "AUD", symbol: "$", locale: "en-AU" },
  { country: "Japan", code: "JP", currency: "JPY", symbol: "¥", locale: "ja-JP" },
  { country: "China", code: "CN", currency: "CNY", symbol: "¥", locale: "zh-CN" },
  { country: "Brazil", code: "BR", currency: "BRL", symbol: "R$", locale: "pt-BR" },
  { country: "Mexico", code: "MX", currency: "MXN", symbol: "$", locale: "es-MX" },
  { country: "Italy", code: "IT", currency: "EUR", symbol: "€", locale: "it-IT" },
  { country: "Spain", code: "ES", currency: "EUR", symbol: "€", locale: "es-ES" },
  { country: "Netherlands", code: "NL", currency: "EUR", symbol: "€", locale: "nl-NL" },
  { country: "Russia", code: "RU", currency: "RUB", symbol: "₽", locale: "ru-RU" },
  { country: "South Korea", code: "KR", currency: "KRW", symbol: "₩", locale: "ko-KR" },
  { country: "Indonesia", code: "ID", currency: "IDR", symbol: "Rp", locale: "id-ID" },
  { country: "Saudi Arabia", code: "SA", currency: "SAR", symbol: "﷼", locale: "ar-SA" },
  { country: "United Arab Emirates", code: "AE", currency: "AED", symbol: "د.إ", locale: "ar-AE" },
  { country: "Singapore", code: "SG", currency: "SGD", symbol: "$", locale: "en-SG" },
  { country: "South Africa", code: "ZA", currency: "ZAR", symbol: "R", locale: "en-ZA" },
  { country: "Switzerland", code: "CH", currency: "CHF", symbol: "CHF", locale: "de-CH" },
  { country: "Sweden", code: "SE", currency: "SEK", symbol: "kr", locale: "sv-SE" },
  { country: "New Zealand", code: "NZ", currency: "NZD", symbol: "$", locale: "en-NZ" },
  { country: "Nigeria", code: "NG", currency: "NGN", symbol: "₦", locale: "en-NG" },
];

export const DEFAULT_COUNTRY = COUNTRIES[0]; // India

export function findCountry(code) {
  return COUNTRIES.find((c) => c.code === code) || DEFAULT_COUNTRY;
}

export function currencySymbol(currencyCode, locale) {
  try {
    const parts = new Intl.NumberFormat(locale || "en-US", {
      style: "currency",
      currency: currencyCode || "USD",
    }).formatToParts(0);
    const part = parts.find((p) => p.type === "currency");
    return part ? part.value : currencyCode;
  } catch {
    return currencyCode;
  }
}

export function formatAmount(amount, currency, locale) {
  const value = Number(amount) || 0;
  try {
    return new Intl.NumberFormat(locale || "en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)}`;
  }
}
