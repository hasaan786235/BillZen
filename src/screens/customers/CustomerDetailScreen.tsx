import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation, useIsFocused, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Phone,
  Mail,
  MapPin,
  Edit3,
  Trash2,
  FileText,
  BookOpen,
  ChevronRight,
  Receipt,
  Calendar,
} from 'lucide-react-native';
import {
  ScreenContainer,
  Header,
  Card,
  Button,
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
import { storageService } from '../../storage';
import { Customer } from '../../types/models';
import { RootStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type CustomerDetailRouteProp = RouteProp<RootStackParamList, 'CustomerDetail'>;

export const CustomerDetailScreen: React.FC = () => {
  const route = useRoute<CustomerDetailRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const { customerId } = route.params;

  const [customer, setCustomer] = useState<Customer | null>(null);

  const loadCustomer = useCallback(async () => {
    const all = await storageService.getCustomers();
    const match = all.find((c) => c.id === customerId) || null;
    setCustomer(match);
  }, [customerId]);

  useEffect(() => {
    if (isFocused) {
      loadCustomer();
    }
  }, [isFocused, loadCustomer]);

  const handleEdit = () => {
    navigation.navigate('CreateCustomer', { customerId });
  };

  const handleOpenLedger = () => {
    navigation.navigate('CustomerLedger', { customerId });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Customer',
      `Are you sure you want to remove ${customer?.name || 'this customer'} from your offline directory?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await storageService.deleteCustomer(customerId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer scrollable={false} backgroundColor={Colors.background}>
      <Header
        title={customer?.name || 'Customer Profile'}
        subtitle="Offline directory record"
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
        {/* PROFILE HEADER CARD */}
        <Card style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {customer?.name ? customer.name.substring(0, 2).toUpperCase() : 'CU'}
            </Text>
          </View>

          <Text style={styles.customerName}>{customer?.name || 'Customer'}</Text>
          <View style={styles.idBadge}>
            <Text style={styles.idBadgeText}>ID: {customer?.id || 'CUST'}</Text>
          </View>
          {customer?.notes && <Text style={styles.customerNotes}>{customer.notes}</Text>}
        </Card>

        {/* PROMINENT CUSTOMER LEDGER ACTION CARD */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleOpenLedger}
          style={styles.ledgerActionCard}
        >
          <View style={styles.ledgerIconCircle}>
            <BookOpen size={22} color={Colors.white} />
          </View>
          <View style={styles.ledgerTextCol}>
            <Text style={styles.ledgerActionTitle}>Customer Ledger / Account</Text>
            <Text style={styles.ledgerActionSub}>
              Monthly statements, invoices & payments
            </Text>
          </View>
          <ChevronRight size={20} color={Colors.slate400} />
        </TouchableOpacity>

        {/* CONTACT INFORMATION */}
        <Card style={styles.detailsCard}>
          <Text style={styles.cardHeaderTitle}>Contact Information</Text>

          <View style={styles.detailRow}>
            <Phone size={16} color={Colors.primary} style={{ marginRight: 10 }} />
            <Text style={styles.detailText}>{customer?.phone || 'No phone provided'}</Text>
          </View>

          <View style={styles.detailRow}>
            <Mail size={16} color={Colors.primary} style={{ marginRight: 10 }} />
            <Text style={styles.detailText}>{customer?.email || 'No email provided'}</Text>
          </View>

          <View style={styles.detailRow}>
            <MapPin size={16} color={Colors.primary} style={{ marginRight: 10 }} />
            <Text style={styles.detailText}>{customer?.address || 'No billing address provided'}</Text>
          </View>

          {customer?.taxNumber && (
            <View style={styles.detailRow}>
              <FileText size={16} color={Colors.primary} style={{ marginRight: 10 }} />
              <Text style={styles.detailText}>Tax ID: {customer.taxNumber}</Text>
            </View>
          )}
        </Card>
      </ScrollView>

      <BottomActionBar>
        <View style={styles.bottomButtonsRow}>
          <Button
            title="Edit"
            onPress={handleEdit}
            variant="secondary"
            leftIcon={<Edit3 size={18} color={Colors.slate800} />}
            style={{ width: 100, marginRight: Spacing.sm }}
          />
          <Button
            title="Customer Ledger"
            onPress={handleOpenLedger}
            variant="primary"
            leftIcon={<BookOpen size={18} color={Colors.white} />}
            style={{ flex: 1 }}
          />
        </View>
      </BottomActionBar>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing['4xl'],
  },
  profileCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    marginBottom: Spacing.md,
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  avatarText: {
    fontSize: Typography.sizes.pageTitle,
    fontWeight: Typography.weights.heavy,
    color: Colors.primary,
  },
  customerName: {
    fontSize: Typography.sizes.pageTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
    textAlign: 'center',
  },
  idBadge: {
    backgroundColor: Colors.slate100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginTop: 4,
  },
  idBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate600,
  },
  customerNotes: {
    fontSize: Typography.sizes.captionLg,
    color: Colors.slate500,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  ledgerActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    ...Shadows.sm,
  },
  ledgerIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  ledgerTextCol: {
    flex: 1,
  },
  ledgerActionTitle: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  ledgerActionSub: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 2,
  },
  detailsCard: {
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
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
  },
  detailText: {
    fontSize: Typography.sizes.bodySm,
    color: Colors.slate700,
  },
  bottomButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
