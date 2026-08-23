import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from './storageKeys';
import {
  BusinessProfile,
  Customer,
  Invoice,
  AppSettings,
  DashboardStats,
} from '../types/models';
import { AppConfig } from '../constants/theme';

export const DEFAULT_SETTINGS: AppSettings = {
  currencyCode: AppConfig.defaultCurrency.code,
  currencySymbol: AppConfig.defaultCurrency.symbol,
  invoicePrefix: 'INV',
  nextInvoiceNumber: 1,
  includeTax: false,
  defaultTaxRate: 0,
  theme: 'light',
};

export const DEFAULT_BUSINESS_PROFILE: BusinessProfile = {
  name: '',
  currencyCode: AppConfig.defaultCurrency.code,
  currencySymbol: AppConfig.defaultCurrency.symbol,
};

class StorageService {
  /**
   * Generic safe get item from AsyncStorage with fallback
   */
  async getItem<T>(key: string, defaultValue: T): Promise<T> {
    try {
      const data = await AsyncStorage.getItem(key);
      if (data === null || data === undefined) {
        return defaultValue;
      }
      return JSON.parse(data) as T;
    } catch (error) {
      console.warn(`[BillZen Storage] Error reading key "${key}", using fallback:`, error);
      return defaultValue;
    }
  }

  /**
   * Generic safe set item in AsyncStorage
   */
  async setItem<T>(key: string, value: T): Promise<boolean> {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
      return true;
    } catch (error) {
      console.error(`[BillZen Storage] Error writing key "${key}":`, error);
      return false;
    }
  }

  /**
   * Generic safe remove item from AsyncStorage
   */
  async removeItem(key: string): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`[BillZen Storage] Error removing key "${key}":`, error);
      return false;
    }
  }

  /**
   * Clear all BillZen data
   */
  async clearAll(): Promise<boolean> {
    try {
      const keys = Object.values(STORAGE_KEYS);
      await AsyncStorage.multiRemove(keys);
      return true;
    } catch (error) {
      console.error('[BillZen Storage] Error clearing storage:', error);
      return false;
    }
  }

  // ==========================================
  // BUSINESS PROFILE
  // ==========================================

  async getBusinessProfile(): Promise<BusinessProfile> {
    const data = await this.getItem<BusinessProfile>(
      STORAGE_KEYS.BUSINESS_PROFILE,
      DEFAULT_BUSINESS_PROFILE
    );
    return data && typeof data === 'object' ? data : DEFAULT_BUSINESS_PROFILE;
  }

  async saveBusinessProfile(profile: BusinessProfile): Promise<boolean> {
    return this.setItem<BusinessProfile>(STORAGE_KEYS.BUSINESS_PROFILE, profile);
  }

  // ==========================================
  // APP SETTINGS
  // ==========================================

  async getAppSettings(): Promise<AppSettings> {
    const data = await this.getItem<AppSettings>(
      STORAGE_KEYS.APP_SETTINGS,
      DEFAULT_SETTINGS
    );
    return data && typeof data === 'object' ? { ...DEFAULT_SETTINGS, ...data } : DEFAULT_SETTINGS;
  }

  async saveAppSettings(settings: AppSettings): Promise<boolean> {
    return this.setItem<AppSettings>(STORAGE_KEYS.APP_SETTINGS, settings);
  }

  // ==========================================
  // CUSTOMERS
  // ==========================================

  async getCustomers(): Promise<Customer[]> {
    const data = await this.getItem<Customer[]>(STORAGE_KEYS.CUSTOMERS, []);
    return Array.isArray(data) ? data.filter((c) => c && c.id && c.name) : [];
  }

  async saveCustomers(customers: Customer[]): Promise<boolean> {
    return this.setItem<Customer[]>(STORAGE_KEYS.CUSTOMERS, customers);
  }

  async addCustomer(customer: Customer): Promise<boolean> {
    const customers = await this.getCustomers();
    const existingIndex = customers.findIndex((c) => c.id === customer.id);
    let updated: Customer[];
    if (existingIndex >= 0) {
      updated = [...customers];
      updated[existingIndex] = customer;
    } else {
      updated = [customer, ...customers];
    }
    return this.saveCustomers(updated);
  }

  async updateCustomer(customer: Customer): Promise<boolean> {
    const customers = await this.getCustomers();
    const updated = customers.map((c) => (c.id === customer.id ? customer : c));
    return this.saveCustomers(updated);
  }

  async deleteCustomer(id: string): Promise<boolean> {
    const customers = await this.getCustomers();
    const filtered = customers.filter((c) => c.id !== id);
    return this.saveCustomers(filtered);
  }

  // ==========================================
  // INVOICES
  // ==========================================

  async getInvoices(): Promise<Invoice[]> {
    const data = await this.getItem<Invoice[]>(STORAGE_KEYS.INVOICES, []);
    return Array.isArray(data) ? data.filter((inv) => inv && inv.id && inv.invoiceNumber) : [];
  }

  async saveInvoices(invoices: Invoice[]): Promise<boolean> {
    return this.setItem<Invoice[]>(STORAGE_KEYS.INVOICES, invoices);
  }

  async getInvoiceById(id: string): Promise<Invoice | null> {
    const invoices = await this.getInvoices();
    return invoices.find((inv) => inv.id === id) || null;
  }

  async addInvoice(invoice: Invoice, shouldIncrementCounter = true): Promise<boolean> {
    const invoices = await this.getInvoices();
    const existingIndex = invoices.findIndex((i) => i.id === invoice.id);
    let updated: Invoice[];

    if (existingIndex >= 0) {
      // If editing existing, update without incrementing counter
      updated = [...invoices];
      updated[existingIndex] = invoice;
    } else {
      // If new, prepend to list
      updated = [invoice, ...invoices];
      if (shouldIncrementCounter) {
        await this.incrementInvoiceCounter();
      }
    }
    return this.saveInvoices(updated);
  }

  async updateInvoice(invoice: Invoice): Promise<boolean> {
    const invoices = await this.getInvoices();
    const updated = invoices.map((inv) => (inv.id === invoice.id ? invoice : inv));
    return this.saveInvoices(updated);
  }

  async deleteInvoice(id: string): Promise<boolean> {
    const invoices = await this.getInvoices();
    const filtered = invoices.filter((inv) => inv.id !== id);
    return this.saveInvoices(filtered);
  }

  // ==========================================
  // INVOICE SEQUENCE COUNTER
  // ==========================================

  async getNextInvoiceNumber(customPrefix?: string): Promise<string> {
    const [counter, settings] = await Promise.all([
      this.getItem<number>(STORAGE_KEYS.INVOICE_COUNTER, 1),
      this.getAppSettings(),
    ]);
    const prefix = customPrefix || settings.invoicePrefix || 'INV';
    const safeCounter = typeof counter === 'number' && counter > 0 ? counter : 1;
    const padded = String(safeCounter).padStart(4, '0');
    return `${prefix}-${padded}`;
  }

  async incrementInvoiceCounter(): Promise<number> {
    const counter = await this.getItem<number>(STORAGE_KEYS.INVOICE_COUNTER, 1);
    const next = (typeof counter === 'number' && counter > 0 ? counter : 1) + 1;
    await this.setItem<number>(STORAGE_KEYS.INVOICE_COUNTER, next);
    return next;
  }

  // ==========================================
  // REAL DASHBOARD STATS (ZERO / REAL DATA ONLY)
  // ==========================================

  async getDashboardStats(): Promise<DashboardStats> {
    const invoices = await this.getInvoices();
    const customers = await this.getCustomers();

    const totalInvoices = invoices.length;
    const totalCustomers = customers.length;

    let totalRevenue = 0;
    let pendingAmount = 0;
    let paidInvoicesCount = 0;
    let pendingInvoicesCount = 0;

    for (const inv of invoices) {
      const invTotal = typeof inv.total === 'number' && !isNaN(inv.total) ? inv.total : 0;
      if (inv.status === 'paid') {
        paidInvoicesCount += 1;
        totalRevenue += invTotal;
      } else if (inv.status === 'pending' || inv.status === 'draft') {
        pendingInvoicesCount += 1;
        const due = typeof inv.balanceDue === 'number' && !isNaN(inv.balanceDue) ? inv.balanceDue : invTotal;
        pendingAmount += due;
      }
    }

    return {
      totalInvoices,
      totalRevenue: Math.round((totalRevenue + Number.EPSILON) * 100) / 100,
      pendingAmount: Math.round((pendingAmount + Number.EPSILON) * 100) / 100,
      paidInvoicesCount,
      pendingInvoicesCount,
      totalCustomers,
    };
  }
}

export const storageService = new StorageService();
export default storageService;
