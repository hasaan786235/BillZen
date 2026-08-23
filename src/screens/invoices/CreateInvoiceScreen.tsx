import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  User,
  Phone,
  Mail,
  Calendar,
  Hash,
  Plus,
  Trash2,
  Users,
  Percent,
  FileText,
  DollarSign,
  X,
  Check,
  CheckCircle2,
  Clock,
  FileEdit,
  Ban,
} from 'lucide-react-native';
import {
  ScreenContainer,
  Header,
  Button,
  Card,
  Input,
  BottomActionBar,
  Badge,
} from '../../components/common';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from '../../constants/theme';
import { InvoiceItem, Customer, Invoice, InvoiceStatus } from '../../types/models';
import { storageService } from '../../storage';
import {
  formatCurrency,
  generateUniqueId,
} from '../../utils/formatters';
import {
  calculateInvoiceTotals,
  calculateItemSubtotal,
  validateInvoiceData,
  safeNumber,
} from '../../utils/calculations';
import { RootStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type CreateInvoiceRouteProp = RouteProp<RootStackParamList, 'CreateInvoice'>;

export const CreateInvoiceScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<CreateInvoiceRouteProp>();
  const editInvoiceId = route.params?.invoiceId;
  const isEditing = Boolean(editInvoiceId);

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | undefined>();

  const [invoiceNumber, setInvoiceNumber] = useState('INV-0001');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<InvoiceStatus>('paid');
  const [notes, setNotes] = useState('');

  const [currencySymbol, setCurrencySymbol] = useState('$');
  const [taxRate, setTaxRate] = useState('0');
  const [discountRate, setDiscountRate] = useState('0');
  const [isSaving, setIsSaving] = useState(false);
  const [createdAtDate, setCreatedAtDate] = useState<string>('');

  // Items State
  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: generateUniqueId('item'),
      name: '',
      quantity: 1,
      unitPrice: 0,
      subtotal: 0,
    },
  ]);

  // Modals
  const [savedCustomers, setSavedCustomers] = useState<Customer[]>([]);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('1');
  const [newItemPrice, setNewItemPrice] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [settings, customers] = await Promise.all([
          storageService.getAppSettings(),
          storageService.getCustomers(),
        ]);
        if (settings?.currencySymbol) {
          setCurrencySymbol(settings.currencySymbol);
        }
        setSavedCustomers(customers);

        if (isEditing && editInvoiceId) {
          // Load existing invoice to edit
          const existing = await storageService.getInvoiceById(editInvoiceId);
          if (existing) {
            setCustomerName(existing.customerName || '');
            setCustomerPhone(existing.customerPhone || '');
            setCustomerEmail(existing.customerEmail || '');
            setCustomerAddress(existing.customerAddress || '');
            setSelectedCustomerId(existing.customerId);
            setInvoiceNumber(existing.invoiceNumber);
            setIssueDate(existing.issueDate);
            setDueDate(existing.dueDate || '');
            setStatus(existing.status || 'paid');
            setNotes(existing.notes || '');
            setDiscountRate(String(existing.discount || 0));
            setTaxRate(String(existing.taxRate || 0));
            setCreatedAtDate(existing.createdAt);

            if (existing.items && existing.items.length > 0) {
              setItems(
                existing.items.map((i) => ({
                  id: i.id || generateUniqueId('item'),
                  name: i.name || (i as any).description || '',
                  quantity: i.quantity,
                  unitPrice: i.unitPrice,
                  subtotal: i.subtotal ?? (i.quantity * i.unitPrice),
                }))
              );
            }
          }
        } else {
          // New Invoice: get next number and default tax rate
          const nextInvNumber = await storageService.getNextInvoiceNumber(settings?.invoicePrefix);
          setInvoiceNumber(nextInvNumber);
          if (settings?.defaultTaxRate) {
            setTaxRate(String(settings.defaultTaxRate));
          }
        }
      } catch (e) {
        console.error('Failed to load invoice data', e);
      }
    }
    loadData();
  }, [isEditing, editInvoiceId]);

  // Centralized calculations
  const totals = calculateInvoiceTotals({
    items: items.map((i) => ({ quantity: i.quantity, unitPrice: i.unitPrice })),
    discount: discountRate,
    discountType: 'percentage',
    taxRate: taxRate,
  });

  // Handlers for Items
  const handleAddItem = () => {
    if (!newItemName.trim()) {
      Alert.alert('Item Name Required', 'Please enter a name for this line item.');
      return;
    }
    const qty = Math.max(1, safeNumber(newItemQty, 1));
    const price = Math.max(0, safeNumber(newItemPrice, 0));

    const newItem: InvoiceItem = {
      id: generateUniqueId('item'),
      name: newItemName.trim(),
      quantity: qty,
      unitPrice: price,
      subtotal: calculateItemSubtotal(qty, price),
    };

    // Replace the first blank placeholder if empty, or append
    if (items.length === 1 && !items[0].name && items[0].unitPrice === 0) {
      setItems([newItem]);
    } else {
      setItems([...items, newItem]);
    }

    setNewItemName('');
    setNewItemQty('1');
    setNewItemPrice('');
    setShowAddItemModal(false);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length === 1) {
      setItems([{
        id: generateUniqueId('item'),
        name: '',
        quantity: 1,
        unitPrice: 0,
        subtotal: 0,
      }]);
    } else {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomerId(customer.id);
    setCustomerName(customer.name);
    setCustomerPhone(customer.phone || '');
    setCustomerEmail(customer.email || '');
    setCustomerAddress(customer.address || '');
    setShowCustomerModal(false);
  };

  const handleSaveInvoice = async () => {
    // 1. Validation
    const validation = validateInvoiceData({
      customerName,
      invoiceNumber,
      items: items.map((i) => ({ name: i.name, quantity: i.quantity, unitPrice: i.unitPrice })),
    });

    if (!validation.isValid) {
      Alert.alert('Validation Error', validation.errors.join('\n'));
      return;
    }

    try {
      setIsSaving(true);
      const now = new Date().toISOString();

      if (isEditing && editInvoiceId) {
        // Update existing invoice (preserve ID and number, do NOT increment counter)
        const updatedInvoice: Invoice = {
          id: editInvoiceId,
          invoiceNumber: invoiceNumber.trim(),
          customerId: selectedCustomerId,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim() || undefined,
          customerEmail: customerEmail.trim() || undefined,
          customerAddress: customerAddress.trim() || undefined,
          issueDate: issueDate.trim() || now.split('T')[0],
          dueDate: dueDate.trim() || undefined,
          items: items.filter((i) => i.name.trim().length > 0),
          subtotal: totals.subtotal,
          discount: safeNumber(discountRate, 0),
          discountType: 'percentage',
          discountAmount: totals.discountAmount,
          taxRate: safeNumber(taxRate, 0),
          taxAmount: totals.taxAmount,
          total: totals.total,
          amountPaid: status === 'paid' ? totals.total : 0,
          balanceDue: status === 'paid' ? 0 : totals.total,
          status: status,
          notes: notes.trim() || undefined,
          createdAt: createdAtDate || now,
          updatedAt: now,
        };

        await storageService.updateInvoice(updatedInvoice);

        Alert.alert(
          'Invoice Updated',
          `Changes to invoice ${updatedInvoice.invoiceNumber} have been saved.`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        // Create new invoice
        const newInvoice: Invoice = {
          id: generateUniqueId('inv'),
          invoiceNumber: invoiceNumber.trim(),
          customerId: selectedCustomerId,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim() || undefined,
          customerEmail: customerEmail.trim() || undefined,
          customerAddress: customerAddress.trim() || undefined,
          issueDate: issueDate.trim() || now.split('T')[0],
          dueDate: dueDate.trim() || undefined,
          items: items.filter((i) => i.name.trim().length > 0),
          subtotal: totals.subtotal,
          discount: safeNumber(discountRate, 0),
          discountType: 'percentage',
          discountAmount: totals.discountAmount,
          taxRate: safeNumber(taxRate, 0),
          taxAmount: totals.taxAmount,
          total: totals.total,
          amountPaid: status === 'paid' ? totals.total : 0,
          balanceDue: status === 'paid' ? 0 : totals.total,
          status: status,
          notes: notes.trim() || undefined,
          createdAt: now,
          updatedAt: now,
        };

        // Save to AsyncStorage and increment counter
        await storageService.addInvoice(newInvoice, true);

        // Auto-save new customer if not selected from directory
        if (!selectedCustomerId && customerName.trim()) {
          const existingCust = savedCustomers.find(
            (c) => c.name.toLowerCase() === customerName.trim().toLowerCase()
          );
          if (!existingCust) {
            const autoCustomer: Customer = {
              id: generateUniqueId('cust'),
              name: customerName.trim(),
              phone: customerPhone.trim() || undefined,
              email: customerEmail.trim() || undefined,
              address: customerAddress.trim() || undefined,
              createdAt: now,
              updatedAt: now,
            };
            await storageService.addCustomer(autoCustomer);
          }
        }

        Alert.alert(
          'Invoice Created',
          `Invoice ${newInvoice.invoiceNumber} for ${newInvoice.customerName} has been saved offline.`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (e) {
      console.error('Failed to save invoice', e);
      Alert.alert('Save Error', 'Could not save invoice to offline storage.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScreenContainer scrollable={false} backgroundColor={Colors.background}>
      <Header
        title={isEditing ? 'Edit Invoice' : 'Create Invoice'}
        subtitle={isEditing ? `Editing ${invoiceNumber}` : 'Offline bill & receipt builder'}
        leftAction={{
          onPress: () => navigation.goBack(),
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* SECTION 1: Customer Details */}
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>1. Customer Details</Text>
              <Text style={styles.sectionSubtitle}>Client or buyer information</Text>
            </View>
            {savedCustomers.length > 0 && !isEditing && (
              <Button
                title="Select Existing"
                size="sm"
                variant="secondary"
                leftIcon={<Users size={14} color={Colors.primary} />}
                onPress={() => setShowCustomerModal(true)}
              />
            )}
          </View>

          <Card style={styles.sectionCard}>
            <Input
              label="Customer / Client Name"
              placeholder="e.g. Acme Corp / John Doe"
              value={customerName}
              onChangeText={setCustomerName}
              required
              leftIcon={<User size={18} color={Colors.slate400} />}
            />

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: Spacing.sm }}>
                <Input
                  label="Phone Number"
                  placeholder="e.g. +1 555-0199"
                  value={customerPhone}
                  onChangeText={setCustomerPhone}
                  keyboardType="phone-pad"
                  leftIcon={<Phone size={18} color={Colors.slate400} />}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Email Address"
                  placeholder="client@email.com"
                  value={customerEmail}
                  onChangeText={setCustomerEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon={<Mail size={18} color={Colors.slate400} />}
                />
              </View>
            </View>
          </Card>

          {/* SECTION 2: Invoice Details & Status */}
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>2. Invoice Details</Text>
              <Text style={styles.sectionSubtitle}>Bill number, date & payment status</Text>
            </View>
          </View>

          <Card style={styles.sectionCard}>
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: Spacing.sm }}>
                <Input
                  label="Invoice Number"
                  value={invoiceNumber}
                  onChangeText={setInvoiceNumber}
                  required
                  editable={!isEditing} // Preserve invoice number when editing
                  leftIcon={<Hash size={18} color={Colors.slate400} />}
                  helperText={isEditing ? 'Invoice number is preserved during edit' : undefined}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Issue Date"
                  value={issueDate}
                  onChangeText={setIssueDate}
                  placeholder="YYYY-MM-DD"
                  leftIcon={<Calendar size={18} color={Colors.slate400} />}
                />
              </View>
            </View>

            {/* Payment Status Selector */}
            <Text style={styles.fieldLabel}>Payment Status</Text>
            <View style={styles.statusButtonsRow}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => setStatus('paid')}
                style={[
                  styles.statusBtn,
                  status === 'paid' && styles.statusBtnPaidActive,
                ]}
              >
                <CheckCircle2
                  size={16}
                  color={status === 'paid' ? Colors.white : Colors.success}
                />
                <Text
                  style={[
                    styles.statusBtnText,
                    status === 'paid' && styles.statusBtnTextActive,
                  ]}
                >
                  Paid
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => setStatus('pending')}
                style={[
                  styles.statusBtn,
                  status === 'pending' && styles.statusBtnPendingActive,
                ]}
              >
                <Clock
                  size={16}
                  color={status === 'pending' ? Colors.white : Colors.warning}
                />
                <Text
                  style={[
                    styles.statusBtnText,
                    status === 'pending' && styles.statusBtnTextActive,
                  ]}
                >
                  Pending
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => setStatus('draft')}
                style={[
                  styles.statusBtn,
                  status === 'draft' && styles.statusBtnDraftActive,
                ]}
              >
                <FileEdit
                  size={16}
                  color={status === 'draft' ? Colors.white : Colors.slate500}
                />
                <Text
                  style={[
                    styles.statusBtnText,
                    status === 'draft' && styles.statusBtnTextActive,
                  ]}
                >
                  Draft
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => setStatus('cancelled')}
                style={[
                  styles.statusBtn,
                  status === 'cancelled' && styles.statusBtnCancelledActive,
                ]}
              >
                <Ban
                  size={16}
                  color={status === 'cancelled' ? Colors.white : Colors.danger}
                />
                <Text
                  style={[
                    styles.statusBtnText,
                    status === 'cancelled' && styles.statusBtnTextActive,
                  ]}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* SECTION 3: Line Items */}
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>3. Line Items</Text>
              <Text style={styles.sectionSubtitle}>Products or services billed</Text>
            </View>
            <Button
              title="+ Add Item"
              size="sm"
              variant="secondary"
              leftIcon={<Plus size={14} color={Colors.primary} />}
              onPress={() => setShowAddItemModal(true)}
            />
          </View>

          <View style={styles.itemsContainer}>
            {items.map((item, index) => (
              <Card key={item.id} style={styles.itemCard}>
                <View style={styles.itemCardHeader}>
                  <View style={styles.itemIndexPill}>
                    <Text style={styles.itemIndexText}>#{index + 1}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleRemoveItem(item.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Trash2 size={16} color={Colors.danger} />
                  </TouchableOpacity>
                </View>

                <Input
                  label="Item Name / Description"
                  placeholder="e.g. Consulting / Hardware Supply"
                  value={item.name}
                  onChangeText={(val) => {
                    const updated = [...items];
                    updated[index].name = val;
                    setItems(updated);
                  }}
                  containerStyle={{ marginBottom: Spacing.xs }}
                />

                <View style={styles.row}>
                  <View style={{ flex: 1, marginRight: Spacing.sm }}>
                    <Input
                      label="Quantity"
                      placeholder="1"
                      value={String(item.quantity || '')}
                      onChangeText={(val) => {
                        const updated = [...items];
                        const qty = safeNumber(val, 0);
                        updated[index].quantity = qty;
                        updated[index].subtotal = calculateItemSubtotal(qty, updated[index].unitPrice);
                        setItems(updated);
                      }}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={{ flex: 1.2 }}>
                    <Input
                      label={`Price (${currencySymbol})`}
                      placeholder="0.00"
                      value={item.unitPrice ? String(item.unitPrice) : ''}
                      onChangeText={(val) => {
                        const updated = [...items];
                        const price = safeNumber(val, 0);
                        updated[index].unitPrice = price;
                        updated[index].subtotal = calculateItemSubtotal(updated[index].quantity, price);
                        setItems(updated);
                      }}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.itemTotalCol}>
                    <Text style={styles.itemTotalLabel}>Subtotal</Text>
                    <Text style={styles.itemTotalValue}>
                      {formatCurrency(calculateItemSubtotal(item.quantity, item.unitPrice), currencySymbol)}
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </View>

          {/* SECTION 4: Bill Summary */}
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>4. Bill Summary</Text>
              <Text style={styles.sectionSubtitle}>Automatic calculation</Text>
            </View>
          </View>

          <Card style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(totals.subtotal, currencySymbol)}
              </Text>
            </View>

            <View style={styles.rowInputs}>
              <View style={{ flex: 1, marginRight: Spacing.sm }}>
                <Input
                  label="Discount (%)"
                  placeholder="0"
                  value={discountRate}
                  onChangeText={setDiscountRate}
                  keyboardType="numeric"
                  leftIcon={<Percent size={14} color={Colors.slate400} />}
                  containerStyle={{ marginBottom: 0 }}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Tax Rate (%)"
                  placeholder="0"
                  value={taxRate}
                  onChangeText={setTaxRate}
                  keyboardType="numeric"
                  leftIcon={<Percent size={14} color={Colors.slate400} />}
                  containerStyle={{ marginBottom: 0 }}
                />
              </View>
            </View>

            {totals.discountAmount > 0 && (
              <View style={[styles.summaryRow, { marginTop: Spacing.sm }]}>
                <Text style={styles.summaryLabel}>Discount ({discountRate}%)</Text>
                <Text style={[styles.summaryValue, { color: Colors.danger }]}>
                  -{formatCurrency(totals.discountAmount, currencySymbol)}
                </Text>
              </View>
            )}

            {totals.taxAmount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tax ({taxRate}% on {formatCurrency(totals.taxableAmount, currencySymbol)})</Text>
                <Text style={styles.summaryValue}>
                  +{formatCurrency(totals.taxAmount, currencySymbol)}
                </Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.grandTotalRow}>
              <View>
                <Text style={styles.grandTotalLabel}>Grand Total</Text>
                <Text style={styles.grandTotalSub}>Total amount payable</Text>
              </View>
              <Text style={styles.grandTotalValue}>
                {formatCurrency(totals.total, currencySymbol)}
              </Text>
            </View>
          </Card>

          {/* Notes */}
          <Input
            label="Payment Terms / Notes (Optional)"
            placeholder="e.g. Thanks for your business! Payment due within 14 days."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            containerStyle={{ marginTop: Spacing.lg }}
          />
        </ScrollView>

        {/* SECTION 5: Sticky Bottom Action Bar */}
        <BottomActionBar>
          <Button
            title={isEditing ? 'Save Changes' : 'Save Invoice'}
            onPress={handleSaveInvoice}
            loading={isSaving}
            size="lg"
            fullWidth
            leftIcon={<Check size={18} color={Colors.white} />}
          />
        </BottomActionBar>
      </KeyboardAvoidingView>

      {/* Select Customer Modal */}
      <Modal visible={showCustomerModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.customerModalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Customer</Text>
              <TouchableOpacity onPress={() => setShowCustomerModal(false)}>
                <X size={20} color={Colors.slate500} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {savedCustomers.map((cust) => (
                <TouchableOpacity
                  key={cust.id}
                  onPress={() => handleSelectCustomer(cust)}
                  style={styles.customerModalRow}
                >
                  <View style={styles.modalCustomerAvatar}>
                    <Text style={styles.modalAvatarText}>{cust.name[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalCustName}>{cust.name}</Text>
                    {cust.phone && <Text style={styles.modalCustPhone}>{cust.phone}</Text>}
                  </View>
                  {selectedCustomerId === cust.id && (
                    <Check size={18} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Item Modal */}
      <Modal visible={showAddItemModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.addItemModalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Line Item</Text>
              <TouchableOpacity onPress={() => setShowAddItemModal(false)}>
                <X size={20} color={Colors.slate500} />
              </TouchableOpacity>
            </View>

            <Input
              label="Item Name / Description"
              placeholder="e.g. Consulting / Hardware Item"
              value={newItemName}
              onChangeText={setNewItemName}
              required
            />

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: Spacing.sm }}>
                <Input
                  label="Quantity"
                  placeholder="1"
                  value={newItemQty}
                  onChangeText={setNewItemQty}
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label={`Unit Price (${currencySymbol})`}
                  placeholder="0.00"
                  value={newItemPrice}
                  onChangeText={setNewItemPrice}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <Button
              title="Add Item"
              onPress={handleAddItem}
              fullWidth
              style={{ marginTop: Spacing.md }}
            />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing['3xl'],
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 1,
  },
  sectionCard: {
    padding: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldLabel: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate700,
    marginBottom: Spacing.xs + 2,
    marginTop: Spacing.xs,
  },
  statusButtonsRow: {
    flexDirection: 'row',
    gap: Spacing.xs + 2,
  },
  statusBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.slate50,
    gap: 4,
  },
  statusBtnPaidActive: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  statusBtnPendingActive: {
    backgroundColor: Colors.warning,
    borderColor: Colors.warning,
  },
  statusBtnDraftActive: {
    backgroundColor: Colors.slate700,
    borderColor: Colors.slate700,
  },
  statusBtnCancelledActive: {
    backgroundColor: Colors.danger,
    borderColor: Colors.danger,
  },
  statusBtnText: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.bold,
    color: Colors.slate700,
  },
  statusBtnTextActive: {
    color: Colors.white,
  },
  itemsContainer: {
    gap: Spacing.sm,
  },
  itemCard: {
    padding: Spacing.md,
  },
  itemCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  itemIndexPill: {
    backgroundColor: Colors.slate100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  itemIndexText: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.bold,
    color: Colors.slate600,
  },
  itemTotalCol: {
    flex: 0.9,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingBottom: Spacing.xs,
  },
  itemTotalLabel: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate400,
  },
  itemTotalValue: {
    fontSize: Typography.sizes.bodyLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
    marginTop: 2,
  },
  summaryCard: {
    padding: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  summaryLabel: {
    fontSize: Typography.sizes.bodySm,
    color: Colors.slate600,
  },
  summaryValue: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate900,
  },
  rowInputs: {
    flexDirection: 'row',
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.slate200,
    marginVertical: Spacing.md,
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
  grandTotalSub: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 1,
  },
  grandTotalValue: {
    fontSize: Typography.sizes.pageTitle,
    fontWeight: Typography.weights.heavy,
    color: Colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  customerModalCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    width: '100%',
    maxWidth: 380,
    ...Shadows.lg,
  },
  addItemModalCard: {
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
  customerModalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
  },
  modalCustomerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  modalAvatarText: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  modalCustName: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate900,
  },
  modalCustPhone: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 2,
  },
});
