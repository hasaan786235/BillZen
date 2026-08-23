import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Alert,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation, useIsFocused, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Edit3,
  Trash2,
  Calendar,
  User,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  Clock,
  FileEdit,
  Ban,
  X,
  Printer,
  Share2,
  FileDown,
  Check,
  Eye,
} from 'lucide-react-native';
import {
  ScreenContainer,
  Header,
  Card,
  Badge,
  Button,
  BottomActionBar,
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
import { Invoice, InvoiceStatus, BusinessProfile, AppSettings } from '../../types/models';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { RootStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type InvoiceDetailRouteProp = RouteProp<RootStackParamList, 'InvoiceDetail'>;

export const InvoiceDetailScreen: React.FC = () => {
  const route = useRoute<InvoiceDetailRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const { invoiceId } = route.params;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [currencySymbol, setCurrencySymbol] = useState('$');

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [generatedPdfUri, setGeneratedPdfUri] = useState<string | null>(null);

  const loadInvoice = useCallback(async () => {
    try {
      const [inv, profile, appSettings] = await Promise.all([
        storageService.getInvoiceById(invoiceId),
        storageService.getBusinessProfile(),
        storageService.getAppSettings(),
      ]);
      setInvoice(inv);
      setBusinessProfile(profile);
      setSettings(appSettings);
      if (appSettings?.currencySymbol) {
        setCurrencySymbol(appSettings.currencySymbol);
      }
    } catch (e) {
      console.error('[BillZen] Failed to load invoice details:', e);
    }
  }, [invoiceId]);

  useEffect(() => {
    if (isFocused) {
      loadInvoice();
    }
  }, [isFocused, loadInvoice]);

  const handleEdit = () => {
    navigation.navigate('CreateInvoice', { invoiceId });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Invoice',
      `Are you sure you want to delete invoice ${invoice?.invoiceNumber}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await storageService.deleteInvoice(invoiceId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleUpdateStatus = async (newStatus: InvoiceStatus) => {
    if (!invoice) return;
    try {
      const updated: Invoice = {
        ...invoice,
        status: newStatus,
        amountPaid: newStatus === 'paid' ? invoice.total : 0,
        balanceDue: newStatus === 'paid' ? 0 : invoice.total,
        updatedAt: new Date().toISOString(),
      };
      await storageService.updateInvoice(updated);
      setInvoice(updated);
      setShowStatusModal(false);
    } catch (e) {
      console.error('[BillZen] Failed to update status:', e);
      Alert.alert('Error', 'Could not update status.');
    }
  };

  /**
   * PDF Generation Handler
   */
  const handleGeneratePdf = async (): Promise<string | null> => {
    if (!invoice || isGeneratingPdf) return null;
    try {
      setIsGeneratingPdf(true);
      const result = await pdfService.generateInvoicePDF(
        invoice,
        businessProfile,
        settings
      );
      setGeneratedPdfUri(result.uri);
      return result.uri;
    } catch (error) {
      console.error('[BillZen] PDF generation failed:', error);
      Alert.alert(
        'PDF Generation Error',
        error instanceof Error ? error.message : 'Unable to create PDF file.'
      );
      return null;
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  /**
   * Print Preview Handler
   */
  const handlePrint = async () => {
    if (!invoice || isPrinting) return;
    try {
      setIsPrinting(true);
      await pdfService.printInvoice(invoice, businessProfile, settings);
    } catch (error) {
      console.error('[BillZen] Print preview error:', error);
      Alert.alert(
        'Print Error',
        error instanceof Error ? error.message : 'Could not open print preview.'
      );
    } finally {
      setIsPrinting(false);
    }
  };

  /**
   * System Share Handler (WhatsApp, Email, Drive, etc.)
   */
  const handleShare = async () => {
    if (!invoice || isSharing) return;
    try {
      setIsSharing(true);
      // Ensure PDF is generated
      let targetUri = generatedPdfUri;
      if (!targetUri) {
        const result = await pdfService.generateInvoicePDF(
          invoice,
          businessProfile,
          settings
        );
        targetUri = result.uri;
        setGeneratedPdfUri(result.uri);
      }

      if (targetUri) {
        await pdfService.sharePDF(targetUri, invoice.invoiceNumber);
      }
    } catch (error) {
      console.error('[BillZen] Sharing failed:', error);
      Alert.alert(
        'Share Notice',
        error instanceof Error ? error.message : 'Could not open share sheet.'
      );
    } finally {
      setIsSharing(false);
    }
  };

  const isBusy = isGeneratingPdf || isPrinting || isSharing;

  return (
    <ScreenContainer scrollable={false} backgroundColor={Colors.background}>
      <Header
        title={invoice?.invoiceNumber || 'Invoice Details'}
        subtitle="Offline bill record"
        leftAction={{
          onPress: () => navigation.goBack(),
        }}
        rightAction={{
          icon: <Trash2 size={20} color={Colors.danger} />,
          onPress: handleDelete,
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Summary Card */}
        <Card style={styles.headerCard}>
          <View style={styles.statusRow}>
            <Text style={styles.invNumber}>{invoice?.invoiceNumber || 'INV-0001'}</Text>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowStatusModal(true)}
              style={styles.statusBadgeTouchable}
            >
              <Badge status={invoice?.status || 'paid'} />
              <Text style={styles.changeStatusHint}>Tap to change</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.totalAmount}>
            {formatCurrency(invoice?.total || 0, currencySymbol)}
          </Text>

          <View style={styles.dateRow}>
            <Calendar size={14} color={Colors.slate400} style={{ marginRight: 4 }} />
            <Text style={styles.dateText}>
              Issued: {formatDate(invoice?.issueDate || new Date().toISOString())}
            </Text>
            {invoice?.dueDate && (
              <Text style={[styles.dateText, { marginLeft: 12 }]}>
                Due: {formatDate(invoice.dueDate)}
              </Text>
            )}
          </View>
        </Card>

        {/* PDF Status Notice Banner */}
        {generatedPdfUri && (
          <View style={styles.pdfReadyBanner}>
            <CheckCircle2 size={16} color={Colors.success} style={{ marginRight: 6 }} />
            <Text style={styles.pdfReadyText}>
              PDF Generated • BillZen_{invoice?.invoiceNumber || 'INV'}.pdf
            </Text>
          </View>
        )}

        {/* Customer Box */}
        <Card style={styles.sectionCard}>
          <Text style={styles.cardHeaderTitle}>Billed To</Text>
          <View style={styles.infoRow}>
            <User size={16} color={Colors.slate400} style={{ marginRight: 8 }} />
            <Text style={styles.infoText}>{invoice?.customerName || 'Walk-in Customer'}</Text>
          </View>
          {invoice?.customerPhone && (
            <View style={styles.infoRow}>
              <Phone size={16} color={Colors.slate400} style={{ marginRight: 8 }} />
              <Text style={styles.infoText}>{invoice.customerPhone}</Text>
            </View>
          )}
          {invoice?.customerEmail && (
            <View style={styles.infoRow}>
              <Mail size={16} color={Colors.slate400} style={{ marginRight: 8 }} />
              <Text style={styles.infoText}>{invoice.customerEmail}</Text>
            </View>
          )}
          {invoice?.customerAddress && (
            <View style={styles.infoRow}>
              <MapPin size={16} color={Colors.slate400} style={{ marginRight: 8 }} />
              <Text style={styles.infoText}>{invoice.customerAddress}</Text>
            </View>
          )}
        </Card>

        {/* Items Breakdown */}
        <Card style={styles.sectionCard}>
          <Text style={styles.cardHeaderTitle}>Items Breakdown</Text>
          {invoice?.items?.map((item, idx) => (
            <View key={item.id || idx} style={styles.itemRow}>
              <View style={{ flex: 1, paddingRight: Spacing.sm }}>
                <Text style={styles.itemDesc}>{item.name || item.description}</Text>
                <Text style={styles.itemQtyPrice}>
                  {item.quantity} x {formatCurrency(item.unitPrice, currencySymbol)}
                </Text>
              </View>
              <Text style={styles.itemTotal}>
                {formatCurrency(item.subtotal ?? (item.quantity * item.unitPrice), currencySymbol)}
              </Text>
            </View>
          ))}

          {/* Financial Breakdown */}
          <View style={styles.breakdownContainer}>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Subtotal</Text>
              <Text style={styles.breakdownValue}>
                {formatCurrency(invoice?.subtotal, currencySymbol)}
              </Text>
            </View>

            {(invoice?.discountAmount ?? 0) > 0 && (
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Discount ({invoice?.discount}%)</Text>
                <Text style={[styles.breakdownValue, { color: Colors.danger }]}>
                  -{formatCurrency(invoice?.discountAmount, currencySymbol)}
                </Text>
              </View>
            )}

            {(invoice?.taxAmount ?? 0) > 0 && (
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Tax ({invoice?.taxRate}%)</Text>
                <Text style={styles.breakdownValue}>
                  +{formatCurrency(invoice?.taxAmount, currencySymbol)}
                </Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>Grand Total</Text>
              <Text style={styles.grandTotalValue}>
                {formatCurrency(invoice?.total, currencySymbol)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Notes / Terms */}
        {invoice?.notes && (
          <Card style={styles.sectionCard}>
            <Text style={styles.cardHeaderTitle}>Notes / Terms</Text>
            <Text style={styles.notesText}>{invoice.notes}</Text>
          </Card>
        )}
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <BottomActionBar>
        <View style={styles.actionButtonsRow}>
          <Button
            title="Edit"
            onPress={handleEdit}
            variant="secondary"
            leftIcon={<Edit3 size={18} color={Colors.slate800} />}
            disabled={isBusy}
            style={{ width: 84, marginRight: Spacing.xs }}
          />

          <Button
            title={isPrinting ? 'Opening...' : 'Preview'}
            onPress={handlePrint}
            variant="secondary"
            leftIcon={<Printer size={18} color={Colors.primary} />}
            disabled={isBusy}
            style={{ flex: 1, marginRight: Spacing.xs }}
          />

          <Button
            title={
              isGeneratingPdf
                ? 'Generating...'
                : isSharing
                ? 'Sharing...'
                : 'Share PDF'
            }
            onPress={handleShare}
            variant="primary"
            leftIcon={
              isBusy ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Share2 size={18} color={Colors.white} />
              )
            }
            disabled={isBusy}
            style={{ flex: 1.3 }}
          />
        </View>
      </BottomActionBar>

      {/* Change Status Modal */}
      <Modal visible={showStatusModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Invoice Status</Text>
              <TouchableOpacity onPress={() => setShowStatusModal(false)}>
                <X size={20} color={Colors.slate500} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => handleUpdateStatus('paid')}
              style={[
                styles.statusOptionRow,
                invoice?.status === 'paid' && styles.statusOptionRowSelected,
              ]}
            >
              <View style={[styles.statusIconBox, { backgroundColor: Colors.successLight }]}>
                <CheckCircle2 size={18} color={Colors.success} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.statusOptionTitle}>Mark as Paid</Text>
                <Text style={styles.statusOptionSub}>Full amount collected</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleUpdateStatus('pending')}
              style={[
                styles.statusOptionRow,
                invoice?.status === 'pending' && styles.statusOptionRowSelected,
              ]}
            >
              <View style={[styles.statusIconBox, { backgroundColor: Colors.warningLight }]}>
                <Clock size={18} color={Colors.warning} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.statusOptionTitle}>Mark as Pending</Text>
                <Text style={styles.statusOptionSub}>Awaiting client payment</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleUpdateStatus('draft')}
              style={[
                styles.statusOptionRow,
                invoice?.status === 'draft' && styles.statusOptionRowSelected,
              ]}
            >
              <View style={[styles.statusIconBox, { backgroundColor: Colors.slate100 }]}>
                <FileEdit size={18} color={Colors.slate600} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.statusOptionTitle}>Mark as Draft</Text>
                <Text style={styles.statusOptionSub}>Work in progress</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleUpdateStatus('cancelled')}
              style={[
                styles.statusOptionRow,
                invoice?.status === 'cancelled' && styles.statusOptionRowSelected,
              ]}
            >
              <View style={[styles.statusIconBox, { backgroundColor: Colors.dangerLight }]}>
                <Ban size={18} color={Colors.danger} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.statusOptionTitle}>Mark as Cancelled</Text>
                <Text style={styles.statusOptionSub}>Voided invoice</Text>
              </View>
            </TouchableOpacity>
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
    paddingBottom: Spacing['4xl'],
  },
  headerCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  statusBadgeTouchable: {
    alignItems: 'flex-end',
  },
  changeStatusHint: {
    fontSize: 9,
    color: Colors.slate400,
    marginTop: 2,
  },
  invNumber: {
    fontSize: Typography.sizes.bodyLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  totalAmount: {
    fontSize: Typography.sizes.display,
    fontWeight: Typography.weights.heavy,
    color: Colors.slate900,
    marginVertical: Spacing.xs,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  dateText: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
  },
  pdfReadyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  pdfReadyText: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.semibold,
    color: '#065F46',
  },
  sectionCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cardHeaderTitle: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  infoText: {
    fontSize: Typography.sizes.bodySm,
    color: Colors.slate700,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
  },
  itemDesc: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate900,
  },
  itemQtyPrice: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 2,
  },
  itemTotal: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  breakdownContainer: {
    marginTop: Spacing.md,
    paddingTop: Spacing.xs,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  breakdownLabel: {
    fontSize: Typography.sizes.captionLg,
    color: Colors.slate600,
  },
  breakdownValue: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate900,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.slate200,
    marginVertical: Spacing.sm,
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  grandTotalLabel: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  grandTotalValue: {
    fontSize: Typography.sizes.sectionTitleLg,
    fontWeight: Typography.weights.heavy,
    color: Colors.primary,
  },
  notesText: {
    fontSize: Typography.sizes.bodySm,
    color: Colors.slate600,
    lineHeight: 20,
  },
  actionButtonsRow: {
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
    maxWidth: 380,
    ...Shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  statusOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  statusOptionRowSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryBg,
  },
  statusIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  statusOptionTitle: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  statusOptionSub: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 1,
  },
});
