import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation, useIsFocused, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Printer,
  Share2,
  CheckCircle2,
  TrendingUp,
  Receipt,
  RotateCcw,
  X,
  Check,
} from 'lucide-react-native';
import {
  ScreenContainer,
  Header,
  Card,
  Badge,
  Button,
  BottomActionBar,
  EmptyState,
  StatCard,
} from '../../components/common';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from '../../constants/theme';
import { storageService } from '../../storage';
import { pdfService } from '../../services';
import { Customer, Invoice, BusinessProfile, AppSettings } from '../../types/models';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { RootStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type CustomerLedgerRouteProp = RouteProp<RootStackParamList, 'CustomerLedger'>;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const CustomerLedgerScreen: React.FC = () => {
  const route = useRoute<CustomerLedgerRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const { customerId } = route.params;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [allInvoices, setAllInvoices] = useState<Invoice[]>([]);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [currencySymbol, setCurrencySymbol] = useState('$');

  // Selected Period State (Default to current Year & Month)
  const currentDate = useMemo(() => new Date(), []);
  const [selectedYear, setSelectedYear] = useState<number>(() => currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(() => currentDate.getMonth()); // 0-indexed (0=Jan, 11=Dec)

  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [pickerTempYear, setPickerTempYear] = useState<number>(selectedYear);

  // PDF Generation State
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [generatedPdfUri, setGeneratedPdfUri] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [customersList, invoicesList, profile, appSettings] = await Promise.all([
        storageService.getCustomers(),
        storageService.getInvoices(),
        storageService.getBusinessProfile(),
        storageService.getAppSettings(),
      ]);

      const foundCustomer = customersList.find((c) => c.id === customerId) || null;
      setCustomer(foundCustomer);
      setAllInvoices(invoicesList);
      setBusinessProfile(profile);
      setSettings(appSettings);
      if (appSettings?.currencySymbol) {
        setCurrencySymbol(appSettings.currencySymbol);
      }
    } catch (e) {
      console.error('[BillZen Ledger] Failed to load ledger data:', e);
    }
  }, [customerId]);

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused, loadData]);

  // Filter invoices for this specific customer
  const customerInvoices = useMemo(() => {
    if (!customer) return [];
    return allInvoices.filter((inv) => {
      if (inv.customerId && inv.customerId === customer.id) return true;
      if (customer.phone && inv.customerPhone === customer.phone) return true;
      if (customer.name && inv.customerName.trim().toLowerCase() === customer.name.trim().toLowerCase()) return true;
      return false;
    });
  }, [allInvoices, customer]);

  // Filter for the selected month & year
  const monthlyInvoices = useMemo(() => {
    return customerInvoices.filter((inv) => {
      const dateStr = inv.issueDate || inv.createdAt;
      if (!dateStr) return false;
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return false;
      return d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
    }).sort((a, b) => {
      const timeB = new Date(b.issueDate || b.createdAt).getTime();
      const timeA = new Date(a.issueDate || a.createdAt).getTime();
      return timeB - timeA;
    });
  }, [customerInvoices, selectedYear, selectedMonth]);

  // Calculate Ledger Summary for the selected month
  const ledgerSummary = useMemo(() => {
    let totalBilled = 0;
    let totalPaid = 0;
    let totalOutstanding = 0;

    for (const inv of monthlyInvoices) {
      const invTotal = typeof inv.total === 'number' && !isNaN(inv.total) ? inv.total : 0;
      totalBilled += invTotal;

      let paid = 0;
      if (inv.status === 'paid') {
        paid = invTotal;
      } else if (typeof inv.amountPaid === 'number' && !isNaN(inv.amountPaid)) {
        paid = inv.amountPaid;
      }
      totalPaid += paid;

      let balance = 0;
      if (inv.status === 'paid') {
        balance = 0;
      } else if (typeof inv.balanceDue === 'number' && !isNaN(inv.balanceDue)) {
        balance = inv.balanceDue;
      } else {
        balance = Math.max(0, invTotal - paid);
      }
      totalOutstanding += balance;
    }

    return {
      totalInvoices: monthlyInvoices.length,
      totalBilled: Math.round((totalBilled + Number.EPSILON) * 100) / 100,
      totalPaid: Math.round((totalPaid + Number.EPSILON) * 100) / 100,
      totalOutstanding: Math.round((totalOutstanding + Number.EPSILON) * 100) / 100,
    };
  }, [monthlyInvoices]);

  // Month navigation handlers
  const handlePrevMonth = () => {
    setGeneratedPdfUri(null);
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    setGeneratedPdfUri(null);
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((prev) => prev + 1);
    } else {
      setSelectedMonth((prev) => prev + 1);
    }
  };

  const handleResetToCurrentMonth = () => {
    setGeneratedPdfUri(null);
    setSelectedYear(currentDate.getFullYear());
    setSelectedMonth(currentDate.getMonth());
  };

  const handleSelectMonthFromPicker = (monthIndex: number) => {
    setGeneratedPdfUri(null);
    setSelectedMonth(monthIndex);
    setSelectedYear(pickerTempYear);
    setShowMonthPicker(false);
  };

  const isCurrentMonthSelected =
    selectedYear === currentDate.getFullYear() &&
    selectedMonth === currentDate.getMonth();

  const selectedMonthName = `${MONTH_NAMES[selectedMonth]} ${selectedYear}`;
  const startDateStr = `01 ${MONTH_NAMES[selectedMonth].substring(0, 3)} ${selectedYear}`;
  const lastDayOfMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const endDateStr = `${lastDayOfMonth} ${MONTH_NAMES[selectedMonth].substring(0, 3)} ${selectedYear}`;

  /**
   * PDF Statement Options Builder
   */
  const getStatementOptions = () => {
    if (!customer) throw new Error('Customer information not found.');
    return {
      customer,
      invoices: monthlyInvoices,
      summary: ledgerSummary,
      year: selectedYear,
      month: selectedMonth + 1,
      monthName: selectedMonthName,
      startDateStr,
      endDateStr,
      businessProfile,
      settings,
    };
  };

  /**
   * Print Preview Statement
   */
  const handlePrintStatement = async () => {
    if (!customer || isPrinting) return;
    try {
      setIsPrinting(true);
      await pdfService.printStatement(getStatementOptions());
    } catch (error) {
      console.error('[BillZen] Statement print preview failed:', error);
      Alert.alert(
        'Print Error',
        error instanceof Error ? error.message : 'Could not open print preview.'
      );
    } finally {
      setIsPrinting(false);
    }
  };

  /**
   * Share Statement PDF
   */
  const handleShareStatement = async () => {
    if (!customer || isSharing) return;
    try {
      setIsSharing(true);
      let targetUri = generatedPdfUri;
      if (!targetUri) {
        const result = await pdfService.generateStatementPDF(getStatementOptions());
        targetUri = result.uri;
        setGeneratedPdfUri(result.uri);
      }

      if (targetUri) {
        await pdfService.sharePDF(
          targetUri,
          `Statement ${customer.name} (${selectedMonthName})`
        );
      }
    } catch (error) {
      console.error('[BillZen] Statement share failed:', error);
      Alert.alert(
        'Share Error',
        error instanceof Error ? error.message : 'Could not generate and share statement PDF.'
      );
    } finally {
      setIsSharing(false);
    }
  };

  const isBusy = isGeneratingPdf || isPrinting || isSharing;

  return (
    <ScreenContainer scrollable={false} backgroundColor={Colors.background}>
      <Header
        title="Customer Ledger"
        subtitle={customer?.name || 'Monthly Account Statement'}
        leftAction={{
          onPress: () => navigation.goBack(),
        }}
        rightAction={{
          icon: <Printer size={20} color={Colors.primary} />,
          onPress: handlePrintStatement,
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* CUSTOMER IDENTITY CARD */}
        <Card style={styles.customerCard}>
          <View style={styles.customerHeaderRow}>
            <View style={styles.customerAvatar}>
              <Text style={styles.customerAvatarText}>
                {customer?.name ? customer.name.substring(0, 2).toUpperCase() : 'CU'}
              </Text>
            </View>
            <View style={styles.customerMainInfo}>
              <Text style={styles.customerNameText} numberOfLines={1}>
                {customer?.name || 'Customer'}
              </Text>
              <View style={styles.custIdBadge}>
                <Text style={styles.custIdBadgeText}>
                  ID: {customer?.id || 'CUST'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.customerDetailsGrid}>
            {customer?.phone && (
              <View style={styles.customerDetailItem}>
                <Phone size={13} color={Colors.slate400} style={{ marginRight: 6 }} />
                <Text style={styles.customerDetailText}>{customer.phone}</Text>
              </View>
            )}
            {customer?.email && (
              <View style={styles.customerDetailItem}>
                <Mail size={13} color={Colors.slate400} style={{ marginRight: 6 }} />
                <Text style={styles.customerDetailText} numberOfLines={1}>{customer.email}</Text>
              </View>
            )}
            {customer?.address && (
              <View style={styles.customerDetailItem}>
                <MapPin size={13} color={Colors.slate400} style={{ marginRight: 6 }} />
                <Text style={styles.customerDetailText} numberOfLines={1}>{customer.address}</Text>
              </View>
            )}
          </View>
        </Card>

        {/* MONTH SELECTOR BAR */}
        <Card style={styles.monthSelectorCard}>
          <View style={styles.monthSelectorRow}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handlePrevMonth}
              style={styles.monthNavBtn}
              accessibilityLabel="Previous month"
            >
              <ChevronLeft size={20} color={Colors.slate700} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setPickerTempYear(selectedYear);
                setShowMonthPicker(true);
              }}
              style={styles.monthTitleTouchable}
            >
              <Calendar size={16} color={Colors.primary} style={{ marginRight: 8 }} />
              <Text style={styles.monthTitleText}>{selectedMonthName}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleNextMonth}
              style={styles.monthNavBtn}
              accessibilityLabel="Next month"
            >
              <ChevronRight size={20} color={Colors.slate700} />
            </TouchableOpacity>
          </View>

          {!isCurrentMonthSelected && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleResetToCurrentMonth}
              style={styles.resetMonthBtn}
            >
              <RotateCcw size={12} color={Colors.primary} style={{ marginRight: 4 }} />
              <Text style={styles.resetMonthText}>Back to Current Month</Text>
            </TouchableOpacity>
          )}
        </Card>

        {/* LEDGER SUMMARY FINANCIAL CARDS */}
        <View style={styles.summaryGrid}>
          <StatCard
            title="Total Billed"
            value={formatCurrency(ledgerSummary.totalBilled, currencySymbol)}
            icon={<Receipt size={16} color={Colors.primary} />}
            iconBgColor={Colors.primaryBg}
            subtitle={`${ledgerSummary.totalInvoices} invoices in month`}
            style={styles.summaryGridItem}
          />
          <StatCard
            title="Total Paid"
            value={formatCurrency(ledgerSummary.totalPaid, currencySymbol)}
            icon={<CheckCircle2 size={16} color={Colors.success} />}
            iconBgColor={Colors.successLight}
            subtitle="Collected"
            style={styles.summaryGridItem}
          />
        </View>

        <Card style={styles.outstandingCard}>
          <View style={styles.outstandingRow}>
            <View>
              <Text style={styles.outstandingLabel}>Net Outstanding / Pending</Text>
              <Text style={styles.outstandingSub}>
                Period: {startDateStr} – {endDateStr}
              </Text>
            </View>
            <Text style={[
              styles.outstandingValue,
              ledgerSummary.totalOutstanding > 0 ? styles.outstandingValuePending : styles.outstandingValueClear
            ]}>
              {formatCurrency(ledgerSummary.totalOutstanding, currencySymbol)}
            </Text>
          </View>
        </Card>

        {/* MONTHLY INVOICES LIST */}
        <View style={styles.invoicesSectionHeader}>
          <Text style={styles.invoicesSectionTitle}>
            Transactions ({monthlyInvoices.length})
          </Text>
          <Text style={styles.invoicesSectionSub}>
            Filtered for {selectedMonthName}
          </Text>
        </View>

        {monthlyInvoices.length === 0 ? (
          <EmptyState
            icon={<Receipt size={32} color={Colors.slate400} />}
            title="No transactions found"
            description={`No invoices were issued to ${customer?.name || 'this customer'} in ${selectedMonthName}.`}
            actionTitle={!isCurrentMonthSelected ? 'Go to Current Month' : undefined}
            actionIcon={!isCurrentMonthSelected ? <RotateCcw size={14} color={Colors.slate700} /> : undefined}
            onActionPress={!isCurrentMonthSelected ? handleResetToCurrentMonth : undefined}
            style={styles.emptyContainer}
          />
        ) : (
          <View style={styles.invoicesList}>
            {monthlyInvoices.map((inv) => (
              <TouchableOpacity
                key={inv.id}
                activeOpacity={0.75}
                onPress={() => navigation.navigate('InvoiceDetail', { invoiceId: inv.id })}
              >
                <Card style={styles.invoiceItemCard}>
                  <View style={styles.invoiceItemTopRow}>
                    <View style={styles.invoiceNumBadge}>
                      <Text style={styles.invoiceNumText}>{inv.invoiceNumber}</Text>
                    </View>
                    <Badge status={inv.status} size="sm" />
                  </View>

                  <View style={styles.invoiceItemBottomRow}>
                    <View>
                      <Text style={styles.invoiceDateText}>
                        Issued: {formatDate(inv.issueDate)}
                      </Text>
                      {inv.dueDate && (
                        <Text style={styles.invoiceDueDateText}>
                          Due: {formatDate(inv.dueDate)}
                        </Text>
                      )}
                    </View>
                    <Text style={styles.invoiceAmountText}>
                      {formatCurrency(inv.total, currencySymbol)}
                    </Text>
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* STICKY BOTTOM ACTIONS */}
      <BottomActionBar>
        <View style={styles.bottomButtonsRow}>
          <Button
            title={isPrinting ? 'Opening...' : 'Preview'}
            onPress={handlePrintStatement}
            variant="secondary"
            leftIcon={<Printer size={18} color={Colors.primary} />}
            disabled={isBusy}
            style={{ flex: 1, marginRight: Spacing.sm }}
          />

          <Button
            title={
              isGeneratingPdf
                ? 'Generating...'
                : isSharing
                ? 'Sharing...'
                : 'Share Statement PDF'
            }
            onPress={handleShareStatement}
            variant="primary"
            leftIcon={
              isBusy ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Share2 size={18} color={Colors.white} />
              )
            }
            disabled={isBusy}
            style={{ flex: 1.5 }}
          />
        </View>
      </BottomActionBar>

      {/* MONTH / YEAR PICKER MODAL */}
      <Modal visible={showMonthPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalHeaderTitle}>Select Statement Period</Text>
              <TouchableOpacity onPress={() => setShowMonthPicker(false)}>
                <X size={20} color={Colors.slate500} />
              </TouchableOpacity>
            </View>

            {/* Year Selector */}
            <View style={styles.yearSelectorRow}>
              <TouchableOpacity
                onPress={() => setPickerTempYear((y) => y - 1)}
                style={styles.yearNavBtn}
              >
                <ChevronLeft size={20} color={Colors.slate700} />
              </TouchableOpacity>
              <Text style={styles.yearTitleText}>{pickerTempYear}</Text>
              <TouchableOpacity
                onPress={() => setPickerTempYear((y) => y + 1)}
                style={styles.yearNavBtn}
              >
                <ChevronRight size={20} color={Colors.slate700} />
              </TouchableOpacity>
            </View>

            {/* 12 Months Grid */}
            <View style={styles.monthsGrid}>
              {MONTH_NAMES.map((name, idx) => {
                const isSelected =
                  selectedMonth === idx && selectedYear === pickerTempYear;
                return (
                  <TouchableOpacity
                    key={name}
                    onPress={() => handleSelectMonthFromPicker(idx)}
                    style={[
                      styles.monthGridItem,
                      isSelected && styles.monthGridItemSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.monthGridItemText,
                        isSelected && styles.monthGridItemTextSelected,
                      ]}
                    >
                      {name.substring(0, 3)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing['5xl'],
  },
  customerCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  customerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  customerAvatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  customerAvatarText: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  customerMainInfo: {
    flex: 1,
  },
  customerNameText: {
    fontSize: Typography.sizes.bodyLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  custIdBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.slate100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginTop: 2,
  },
  custIdBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate600,
  },
  customerDetailsGrid: {
    borderTopWidth: 1,
    borderTopColor: Colors.slate100,
    paddingTop: Spacing.sm,
    gap: 4,
  },
  customerDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customerDetailText: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate600,
  },
  monthSelectorCard: {
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  monthSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthNavBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.slate100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitleTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  monthTitleText: {
    fontSize: Typography.sizes.bodyLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  resetMonthBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xs,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.slate100,
  },
  resetMonthText: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.semibold,
    color: Colors.primary,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  summaryGridItem: {
    flex: 1,
  },
  outstandingCard: {
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  outstandingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  outstandingLabel: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.bold,
    color: '#92400E',
  },
  outstandingSub: {
    fontSize: Typography.sizes.caption,
    color: '#B45309',
    marginTop: 2,
  },
  outstandingValue: {
    fontSize: Typography.sizes.sectionTitleLg,
    fontWeight: Typography.weights.heavy,
  },
  outstandingValuePending: {
    color: '#DC2626',
  },
  outstandingValueClear: {
    color: '#059669',
  },
  invoicesSectionHeader: {
    marginBottom: Spacing.sm,
  },
  invoicesSectionTitle: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  invoicesSectionSub: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 1,
  },
  emptyContainer: {
    marginTop: Spacing.sm,
  },
  invoicesList: {
    gap: Spacing.sm,
  },
  invoiceItemCard: {
    padding: Spacing.md,
  },
  invoiceItemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  invoiceNumBadge: {
    backgroundColor: Colors.slate100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  invoiceNumText: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  invoiceItemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  invoiceDateText: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
  },
  invoiceDueDateText: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate400,
    marginTop: 1,
  },
  invoiceAmountText: {
    fontSize: Typography.sizes.bodyLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  bottomButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    width: '100%',
    maxWidth: 360,
    ...Shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  modalHeaderTitle: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  yearSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.slate100,
    borderRadius: BorderRadius.md,
    padding: Spacing.xs,
    marginBottom: Spacing.md,
  },
  yearNavBtn: {
    padding: Spacing.xs + 2,
  },
  yearTitleText: {
    fontSize: Typography.sizes.bodyLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  monthsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  monthGridItem: {
    width: '30%',
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.slate50,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  monthGridItemSelected: {
    backgroundColor: Colors.primaryBg,
    borderColor: Colors.primary,
  },
  monthGridItemText: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate700,
  },
  monthGridItemTextSelected: {
    color: Colors.primary,
    fontWeight: Typography.weights.bold,
  },
});
