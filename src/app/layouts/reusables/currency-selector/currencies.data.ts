/**
 * Lista de monedas ISO 4217 con simbolos y nombres en espanol.
 * - code: codigo ISO 4217 (EUR, USD, ...)
 * - symbol: simbolo de la moneda (€, $, £, ...)
 * - name: nombre en espanol
 */
export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

export const CURRENCIES: Currency[] = [
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'USD', symbol: '$', name: 'Dólar estadounidense' },
  { code: 'GBP', symbol: '£', name: 'Libra esterlina' },
  { code: 'JPY', symbol: '¥', name: 'Yen japonés' },
  { code: 'CNY', symbol: '¥', name: 'Yuan chino' },
  { code: 'CHF', symbol: 'CHF', name: 'Franco suizo' },
  { code: 'CAD', symbol: 'CA$', name: 'Dólar canadiense' },
  { code: 'AUD', symbol: 'A$', name: 'Dólar australiano' },
  { code: 'INR', symbol: '₹', name: 'Rupia india' },
  { code: 'MXN', symbol: 'MX$', name: 'Peso mexicano' },
  { code: 'BRL', symbol: 'R$', name: 'Real brasileño' },
  { code: 'ARS', symbol: 'AR$', name: 'Peso argentino' },
  { code: 'CLP', symbol: 'CL$', name: 'Peso chileno' },
  { code: 'COP', symbol: 'CO$', name: 'Peso colombiano' },
  { code: 'PEN', symbol: 'S/', name: 'Sol peruano' },
  { code: 'UYU', symbol: '$U', name: 'Peso uruguayo' },
  { code: 'VES', symbol: 'Bs.', name: 'Bolívar venezolano' },
  { code: 'DOP', symbol: 'RD$', name: 'Peso dominicano' },
  { code: 'GTQ', symbol: 'Q', name: 'Quetzal guatemalteco' },
  { code: 'HNL', symbol: 'L', name: 'Lempira hondureña' },
  { code: 'NIO', symbol: 'C$', name: 'Córdoba nicaragüense' },
  { code: 'CRC', symbol: '₡', name: 'Colón costarricense' },
  { code: 'PAB', symbol: 'B/.', name: 'Balboa panameño' },
  { code: 'BOB', symbol: 'Bs.', name: 'Boliviano' },
  { code: 'PYG', symbol: '₲', name: 'Guaraní paraguayo' },
  { code: 'CUP', symbol: '₱', name: 'Peso cubano' },
  { code: 'KRW', symbol: '₩', name: 'Won surcoreano' },
  { code: 'SEK', symbol: 'kr', name: 'Corona sueca' },
  { code: 'NOK', symbol: 'kr', name: 'Corona noruega' },
  { code: 'DKK', symbol: 'kr', name: 'Corona danesa' },
  { code: 'PLN', symbol: 'zł', name: 'Zloty polaco' },
  { code: 'CZK', symbol: 'Kč', name: 'Corona checa' },
  { code: 'HUF', symbol: 'Ft', name: 'Forinto húngaro' },
  { code: 'RON', symbol: 'lei', name: 'Leu rumano' },
  { code: 'BGN', symbol: 'лв', name: 'Lev búlgaro' },
  { code: 'HRK', symbol: 'kn', name: 'Kuna croata' },
  { code: 'RUB', symbol: '₽', name: 'Rublo ruso' },
  { code: 'TRY', symbol: '₺', name: 'Lira turca' },
  { code: 'ILS', symbol: '₪', name: 'Séquel israelí' },
  { code: 'AED', symbol: 'د.إ', name: 'Dírham emiratí' },
  { code: 'SAR', symbol: 'ر.س', name: 'Riyal saudí' },
  { code: 'QAR', symbol: 'ر.ق', name: 'Riyal catarí' },
  { code: 'KWD', symbol: 'د.ك', name: 'Dinar kuwaití' },
  { code: 'MAD', symbol: 'د.م.', name: 'Dírham marroquí' },
  { code: 'EGP', symbol: 'E£', name: 'Libra egipcia' },
  { code: 'ZAR', symbol: 'R', name: 'Rand sudafricano' },
  { code: 'NGN', symbol: '₦', name: 'Naira nigeriana' },
  { code: 'KES', symbol: 'KSh', name: 'Chelín keniano' },
  { code: 'GHS', symbol: 'GH₵', name: 'Cedi ghanés' },
  { code: 'XOF', symbol: 'CFA', name: 'Franco CFA (BCEAO)' },
  { code: 'XAF', symbol: 'FCFA', name: 'Franco CFA (BEAC)' },
  { code: 'THB', symbol: '฿', name: 'Baht tailandés' },
  { code: 'MYR', symbol: 'RM', name: 'Ringgit malayo' },
  { code: 'SGD', symbol: 'S$', name: 'Dólar singapurense' },
  { code: 'IDR', symbol: 'Rp', name: 'Rupia indonesia' },
  { code: 'PHP', symbol: '₱', name: 'Peso filipino' },
  { code: 'VND', symbol: '₫', name: 'Dong vietnamita' },
  { code: 'TWD', symbol: 'NT$', name: 'Dólar taiwanés' },
  { code: 'NZD', symbol: 'NZ$', name: 'Dólar neozelandés' },
  { code: 'PKR', symbol: '₨', name: 'Rupia pakistaní' },
  { code: 'BDT', symbol: '৳', name: 'Taka bangladesí' },
  { code: 'UAH', symbol: '₴', name: 'Grivna ucraniana' },
  { code: 'GEL', symbol: '₾', name: 'Lari georgiano' }
];

/** Mapa para acceso rapido por codigo ISO */
export const CURRENCIES_BY_CODE: Record<string, Currency> = CURRENCIES.reduce(
  (acc, c) => {
    acc[c.code] = c;
    return acc;
  },
  {} as Record<string, Currency>
);
