import { useState, useCallback, useEffect } from 'react';
import { storageService } from '../storage';
import { DashboardStats, Invoice, BusinessProfile, AppSettings } from '../types/models';

export function useDashboardData() {
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalInvoices: 0,
    totalRevenue: 0,
    pendingAmount: 0,
    paidInvoicesCount: 0,
    pendingInvoicesCount: 0,
    totalCustomers: 0,
  });
  const [allInvoices, setAllInvoices] = useState<Invoice[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);

  const refreshData = useCallback(async () => {
    try {
      setLoading(true);
      const [fetchedStats, invoicesList, profile, appSettings] = await Promise.all([
        storageService.getDashboardStats(),
        storageService.getInvoices(),
        storageService.getBusinessProfile(),
        storageService.getAppSettings(),
      ]);

      setStats(fetchedStats);
      // Sort most recent first (newest first)
      const sorted = [...invoicesList].sort((a, b) => {
        const timeB = new Date(b.createdAt || b.issueDate).getTime();
        const timeA = new Date(a.createdAt || a.issueDate).getTime();
        return timeB - timeA;
      });
      setAllInvoices(sorted);
      setRecentInvoices(sorted.slice(0, 5));
      setBusinessProfile(profile);
      setSettings(appSettings);
    } catch (error) {
      console.error('[BillZen] Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return {
    loading,
    stats,
    allInvoices,
    recentInvoices,
    businessProfile,
    settings,
    refreshData,
  };
}
