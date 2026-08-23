/**
 * Centralized AsyncStorage Keys for BillZen
 * Namespace with @billzen prefix to avoid key collisions
 */

export const STORAGE_KEYS = {
  BUSINESS_PROFILE: '@billzen_business_profile',
  CUSTOMERS: '@billzen_customers',
  INVOICES: '@billzen_invoices',
  INVOICE_COUNTER: '@billzen_invoice_counter',
  APP_SETTINGS: '@billzen_app_settings',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
