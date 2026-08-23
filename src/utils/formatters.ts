/**
 * BillZen Utility Formatters
 * Clean, predictable, centralized formatting for currency, dates, and identifiers.
 */

import { AppConfig } from '../constants/theme';

export interface CurrencyItem {
  code: string;
  symbol: string;
  name: string;
}

export const SUPPORTED_CURRENCIES: CurrencyItem[] = AppConfig.supportedCurrencies;

/**
 * Resolve currency info or fallback symbol from currency code or symbol string
 */
export function getCurrencyInfo(codeOrSymbol?: string): CurrencyItem {
  if (!codeOrSymbol) {
    return AppConfig.defaultCurrency;
  }
  const clean = codeOrSymbol.trim();
  const byCode = SUPPORTED_CURRENCIES.find(
    (c) => c.code.toUpperCase() === clean.toUpperCase()
  );
  if (byCode) return byCode;

  const bySymbol = SUPPORTED_CURRENCIES.find(
    (c) => c.symbol.toUpperCase() === clean.toUpperCase()
  );
  if (bySymbol) return bySymbol;

  return {
    code: clean.toUpperCase(),
    symbol: clean,
    name: clean,
  };
}

/**
 * Format numbers as localized currency with correct spacing and decimal places.
 * Works seamlessly with symbols ($ , ₹, €, £, ¥, CA$, A$) and letter codes (Rs, AED, SAR, PKR, USD).
 */
export function formatCurrency(
  amount: number | undefined | null,
  symbolOrCode = '$'
): string {
  const value = typeof amount === 'number' && !isNaN(amount) && isFinite(amount) ? amount : 0;
  
  // Format with thousands separator and two decimal places (e.g. 1,250.00)
  const formattedNumber = value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const rawSymbol = symbolOrCode ? String(symbolOrCode).trim() : '$';
  if (!rawSymbol) return formattedNumber;

  // Add space after letter-based symbols like "Rs", "AED", "SAR", "PKR", "USD"
  const isLetterCode = /^[A-Za-z]+$/.test(rawSymbol);
  const separator = isLetterCode ? ' ' : '';

  return `${rawSymbol}${separator}${formattedNumber}`;
}

/**
 * Format an ISO date or date string into readable text (e.g., "Aug 23, 2026")
 */
export function formatDate(dateInput?: string | Date): string {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Generate a unique random ID (offline-safe)
 */
export function generateUniqueId(prefix = 'bz'): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}_${randomStr}`;
}

/**
 * Format invoice number with zero padding
 */
export function formatInvoiceNumber(sequence: number, prefix = 'INV'): string {
  const padded = String(Math.max(1, sequence)).padStart(4, '0');
  return `${prefix}-${padded}`;
}
