import { InvoiceItem, Invoice } from '../types/models';

/**
 * Safely parse any input into a valid non-NaN number
 */
export function safeNumber(value: unknown, fallback = 0): number {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }
  const parsed = typeof value === 'number' ? value : parseFloat(String(value));
  if (isNaN(parsed) || !isFinite(parsed)) {
    return fallback;
  }
  return parsed;
}

/**
 * Round a number to 2 decimal places cleanly
 */
export function round2(value: number): number {
  const safe = safeNumber(value, 0);
  return Math.round((safe + Number.EPSILON) * 100) / 100;
}

/**
 * Calculate line item subtotal: quantity * unit price
 */
export function calculateItemSubtotal(
  quantity: number | string,
  unitPrice: number | string
): number {
  const q = Math.max(0, safeNumber(quantity, 0));
  const p = Math.max(0, safeNumber(unitPrice, 0));
  return round2(q * p);
}

export interface CalculationInput {
  items: Array<{
    quantity: number | string;
    unitPrice: number | string;
  }>;
  discount?: number | string;
  discountType?: 'percentage' | 'fixed';
  taxRate?: number | string;
}

export interface CalculationResult {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  total: number;
}

/**
 * Centralized Calculation Engine for BillZen
 * Follows exact accounting logic:
 * 1. Subtotal = sum of (quantity * unitPrice) for all items
 * 2. Discount Amount = (Subtotal * discount%) or fixed discount
 * 3. Taxable Amount = Math.max(0, Subtotal - Discount Amount)
 * 4. Tax Amount = Taxable Amount * (taxRate / 100)
 * 5. Grand Total = Taxable Amount + Tax Amount
 * 
 * Example:
 * Subtotal: 35000
 * Discount 5%: 1750 (Taxable = 33250)
 * Tax 16% on 33250: 5320
 * Grand Total: 38570
 */
export function calculateInvoiceTotals(input: CalculationInput): CalculationResult {
  const items = Array.isArray(input.items) ? input.items : [];

  // 1. Calculate subtotal
  let rawSubtotal = 0;
  for (const item of items) {
    const itemSub = calculateItemSubtotal(item.quantity, item.unitPrice);
    rawSubtotal += itemSub;
  }
  const subtotal = round2(rawSubtotal);

  // 2. Calculate discount amount
  const rawDiscount = safeNumber(input.discount, 0);
  const discountType = input.discountType || 'percentage';

  let rawDiscountAmount = 0;
  if (discountType === 'percentage') {
    const rate = Math.min(100, Math.max(0, rawDiscount));
    rawDiscountAmount = (subtotal * rate) / 100;
  } else {
    rawDiscountAmount = Math.min(subtotal, Math.max(0, rawDiscount));
  }
  const discountAmount = round2(rawDiscountAmount);

  // 3. Taxable amount
  const taxableAmount = round2(Math.max(0, subtotal - discountAmount));

  // 4. Tax amount (applied on taxable amount)
  const rawTaxRate = Math.max(0, safeNumber(input.taxRate, 0));
  const rawTaxAmount = (taxableAmount * rawTaxRate) / 100;
  const taxAmount = round2(rawTaxAmount);

  // 5. Grand Total
  const total = round2(taxableAmount + taxAmount);

  return {
    subtotal,
    discountAmount,
    taxableAmount,
    taxAmount,
    total,
  };
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Strict offline invoice validation
 */
export function validateInvoiceData(data: {
  customerName?: string;
  invoiceNumber?: string;
  items?: Array<{ name?: string; description?: string; quantity?: unknown; unitPrice?: unknown }>;
}): ValidationResult {
  const errors: string[] = [];

  // Customer Name
  if (!data.customerName || !data.customerName.trim()) {
    errors.push('Customer Name is required.');
  }

  // Invoice Number
  if (!data.invoiceNumber || !data.invoiceNumber.trim()) {
    errors.push('Invoice Number is required.');
  }

  // Items
  const items = Array.isArray(data.items) ? data.items : [];
  if (items.length === 0) {
    errors.push('At least one line item is required.');
  } else {
    items.forEach((item, index) => {
      const itemName = (item.name || item.description || '').trim();
      if (!itemName) {
        errors.push(`Item #${index + 1} requires a name/description.`);
      }
      const qty = safeNumber(item.quantity, 0);
      if (qty <= 0) {
        errors.push(`Item #${index + 1} (${itemName || 'unnamed'}) must have a quantity greater than 0.`);
      }
      const price = safeNumber(item.unitPrice, -1);
      if (price < 0) {
        errors.push(`Item #${index + 1} (${itemName || 'unnamed'}) must have a valid price (>= 0).`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
