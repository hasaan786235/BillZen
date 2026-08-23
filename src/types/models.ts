/**
 * BillZen Core Data Models
 * Offline-first TypeScript definitions
 */

export interface BusinessProfile {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  taxNumber?: string; // GST / VAT / Tax ID
  currencySymbol: string;
  currencyCode: string;
  logoUri?: string;
  defaultPaymentTerms?: string;
  defaultNotes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  taxNumber?: string;
  notes?: string;
  createdAt: string; // ISO 8601 string
  updatedAt: string;
}

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number; // quantity * unitPrice
  description?: string; // Optional detailed description
}

export type InvoiceStatus = 'paid' | 'pending' | 'draft' | 'cancelled';

export interface Invoice {
  id: string;
  invoiceNumber: string; // e.g. "INV-0001"
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  customerAddress?: string;
  issueDate: string; // YYYY-MM-DD
  dueDate?: string; // YYYY-MM-DD
  items: InvoiceItem[];
  subtotal: number; // Sum of items subtotal
  discount: number; // Discount value (e.g. 5 for 5%)
  discountType?: 'percentage' | 'fixed';
  discountAmount: number; // Calculated discount in currency
  taxRate: number; // Tax percentage (e.g. 16 for 16%)
  taxAmount: number; // Calculated tax on (subtotal - discountAmount)
  total: number; // Grand total: (subtotal - discountAmount) + taxAmount
  amountPaid?: number;
  balanceDue?: number;
  status: InvoiceStatus;
  notes?: string;
  paymentTerms?: string;
  createdAt: string; // ISO 8601
  updatedAt: string;
}

export interface AppSettings {
  currencyCode: string;
  currencySymbol: string;
  invoicePrefix: string;
  nextInvoiceNumber: number;
  includeTax: boolean;
  defaultTaxRate: number;
  theme: 'light' | 'dark' | 'system';
}

export interface DashboardStats {
  totalInvoices: number;
  totalRevenue: number;
  pendingAmount: number;
  paidInvoicesCount: number;
  pendingInvoicesCount: number;
  totalCustomers: number;
}
