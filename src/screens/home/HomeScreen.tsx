import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
  Modal,
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Plus,
  FileText,
  Users,
  DollarSign,
  Calendar,
  Receipt,
  ArrowRight,
  ShieldCheck,
  Building2,
  HelpCircle,
  TrendingUp,
  X,
} from 'lucide-react-native';
import {
  ScreenContainer,
  Header,
  Button,
  Card,
  StatCard,
  EmptyState,
  Badge,
  InvoiceCard,
} from '../../components/common';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
  AppConfig,
} from '../../constants/theme';
import { useDashboardData } from '../../hooks/useDashboardData';
import { formatCurrency } from '../../utils/formatters';
import { RootStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const { loading, stats, recentInvoices, settings, refreshData } = useDashboardData();
  const [showHelpModal, setShowHelpModal] = useState(false);

  useEffect(() => {
    if (isFocused) {
      refreshData();
    }
  }, [isFocused, refreshData]);

  const currencySymbol = settings?.currencySymbol || '$';

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning 👋';
    if (hour < 17) return 'Good Afternoon ☀️';
    return 'Good Evening 🌙';
  };

  const handleCreateInvoice = () => {
    navigation.navigate('CreateInvoice');
  };

  const handleNavigateInvoices = () => {
    navigation.navigate('MainTabs', { screen: 'Invoices' });
  };

  const handleNavigateCustomers = () => {
    navigation.navigate('MainTabs', { screen: 'Customers' });
  };

  const handleNavigateBusinessProfile = () => {
    navigation.navigate('BusinessProfileEdit');
  };

  return (
    <ScreenContainer
      scrollable
      backgroundColor={Colors.background}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl refreshing={loading} onRefresh={refreshData} colors={[Colors.primary]} />
        ),
      }}
    >
      {/* Brand Header with Help button */}
      <Header
        isBrandHeader
        rightAction={{
          icon: <HelpCircle size={20} color={Colors.slate600} />,
          onPress: () => setShowHelpModal(true),
        }}
      />

      <View style={styles.content}>
        {/* Top Greeting Section */}
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingText}>{getGreeting()}</Text>
          <Text style={styles.welcomeText}>Welcome to BillZen</Text>
        </View>

        {/* Primary CTA Card */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={handleCreateInvoice}
          style={styles.primaryCtaCard}
        >
          <View style={styles.ctaBackgroundGlow} />
          <View style={styles.ctaTopRow}>
            <View style={styles.ctaBadge}>
              <ShieldCheck size={14} color="#60A5FA" style={{ marginRight: 4 }} />
              <Text style={styles.ctaBadgeText}>100% Offline Generation</Text>
            </View>
          </View>

          <View style={styles.ctaMainAction}>
            <View style={styles.ctaIconBox}>
              <Plus size={24} color={Colors.white} />
            </View>
            <View style={styles.ctaTextCol}>
              <Text style={styles.ctaButtonTitle}>+ Create New Invoice</Text>
              <Text style={styles.ctaButtonSubtitle}>Quick • Easy • Professional</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Financial & Business Summary (Zero or Real Local Data Only) */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>Summary Overview</Text>
            <Text style={styles.sectionSubtitle}>Stored locally on this device</Text>
          </View>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Local DB</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          {/* Total Revenue */}
          <StatCard
            title="Total Revenue"
            value={formatCurrency(stats.totalRevenue, currencySymbol)}
            icon={<DollarSign size={16} color={Colors.success} />}
            iconBgColor={Colors.successLight}
            subtitle={stats.totalRevenue === 0 ? 'No revenue recorded' : 'All-time collected'}
            style={styles.statGridItem}
          />

          {/* Pending Invoices */}
          <StatCard
            title="Pending Due"
            value={formatCurrency(stats.pendingAmount, currencySymbol)}
            icon={<TrendingUp size={16} color={Colors.warning} />}
            iconBgColor={Colors.warningLight}
            subtitle={`${stats.pendingInvoicesCount} pending invoices`}
            style={styles.statGridItem}
          />
        </View>

        <View style={[styles.statsGrid, { marginTop: Spacing.md }]}>
          {/* Total Invoices */}
          <StatCard
            title="Total Invoices"
            value={stats.totalInvoices}
            icon={<FileText size={16} color={Colors.primary} />}
            iconBgColor={Colors.primaryBg}
            subtitle={`${stats.paidInvoicesCount} paid`}
            style={styles.statGridItem}
          />

          {/* Total Customers */}
          <StatCard
            title="Total Customers"
            value={stats.totalCustomers}
            icon={<Users size={16} color="#8B5CF6" />}
            iconBgColor="#EDE9FE"
            subtitle="Saved in directory"
            style={styles.statGridItem}
          />
        </View>

        {/* Quick Actions Bar */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <Text style={styles.sectionSubtitle}>Jump into key business tools</Text>
          </View>
        </View>

        <View style={styles.quickActionsGrid}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handleNavigateInvoices}
            style={styles.quickActionCard}
          >
            <View style={[styles.quickIconCircle, { backgroundColor: Colors.primaryBg }]}>
              <FileText size={20} color={Colors.primary} />
            </View>
            <Text style={styles.quickActionTitle}>View Invoices</Text>
            <Text style={styles.quickActionSub}>{stats.totalInvoices} records</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handleNavigateCustomers}
            style={styles.quickActionCard}
          >
            <View style={[styles.quickIconCircle, { backgroundColor: Colors.successLight }]}>
              <Users size={20} color={Colors.success} />
            </View>
            <Text style={styles.quickActionTitle}>Manage Customers</Text>
            <Text style={styles.quickActionSub}>{stats.totalCustomers} contacts</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handleNavigateBusinessProfile}
            style={styles.quickActionCard}
          >
            <View style={[styles.quickIconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Building2 size={20} color={Colors.warningDark} />
            </View>
            <Text style={styles.quickActionTitle}>Business Profile</Text>
            <Text style={styles.quickActionSub}>Tax & logo</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Invoices Section */}
        <View style={[styles.sectionHeaderRow, { marginTop: Spacing.xl }]}>
          <View>
            <Text style={styles.sectionTitle}>Recent Invoices</Text>
            <Text style={styles.sectionSubtitle}>Latest generated bills</Text>
          </View>
          {recentInvoices.length > 0 && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleNavigateInvoices}
              style={styles.seeAllBtn}
            >
              <Text style={styles.seeAllText}>See all</Text>
              <ArrowRight size={14} color={Colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        {recentInvoices.length === 0 ? (
          <EmptyState
            icon={<Receipt size={32} color={Colors.slate400} />}
            title="No invoices yet"
            description="Create your first invoice to get started. All your records stay 100% offline and secure on this device."
            actionTitle="Create Invoice"
            actionIcon={<Plus size={14} color={Colors.slate700} />}
            onActionPress={handleCreateInvoice}
            style={styles.emptyCard}
          />
        ) : (
          <View style={styles.invoicesList}>
            {recentInvoices.map((inv) => (
              <InvoiceCard
                key={inv.id}
                invoice={inv}
                currencySymbol={currencySymbol}
                onPress={() => navigation.navigate('InvoiceDetail', { invoiceId: inv.id })}
              />
            ))}
          </View>
        )}
      </View>

      {/* Help Modal */}
      <Modal visible={showHelpModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <ShieldCheck size={22} color={Colors.primary} />
                <Text style={styles.modalTitle}>About BillZen Offline</Text>
              </View>
              <TouchableOpacity onPress={() => setShowHelpModal(false)}>
                <X size={20} color={Colors.slate500} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalBody}>
              BillZen is an offline invoice & receipt application designed for local shopkeepers, freelancers, and small businesses.
            </Text>
            <Text style={[styles.modalBody, { marginTop: Spacing.sm }]}>
              • 100% Offline: No internet or account required.{'\n'}
              • Private: All invoices and client data stay on this device.{'\n'}
              • Fast: Instant PDF generation and receipt sharing.
            </Text>

            <Button
              title="Got It"
              onPress={() => setShowHelpModal(false)}
              fullWidth
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing['5xl'],
  },
  greetingContainer: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  greetingText: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate500,
  },
  welcomeText: {
    fontSize: Typography.sizes.pageTitleLg,
    fontWeight: Typography.weights.heavy,
    color: Colors.slate900,
    letterSpacing: -0.6,
    marginTop: 2,
  },
  primaryCtaCard: {
    backgroundColor: Colors.primaryDark,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    overflow: 'hidden',
    position: 'relative',
    ...Shadows.md,
  },
  ctaBackgroundGlow: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(37, 99, 235, 0.35)',
  },
  ctaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  ctaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  ctaBadgeText: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.semibold,
    color: '#93C5FD',
  },
  ctaMainAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ctaIconBox: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    ...Shadows.sm,
  },
  ctaTextCol: {
    flex: 1,
  },
  ctaButtonTitle: {
    fontSize: Typography.sizes.sectionTitleLg,
    fontWeight: Typography.weights.bold,
    color: Colors.white,
    letterSpacing: -0.2,
  },
  ctaButtonSubtitle: {
    fontSize: Typography.sizes.captionLg,
    color: Colors.slate300,
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 1,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.slate100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
    marginRight: 4,
  },
  liveText: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate600,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statGridItem: {
    flex: 1,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm + 2,
    marginBottom: Spacing.lg,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    ...Shadows.sm,
  },
  quickIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs + 2,
  },
  quickActionTitle: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate800,
    textAlign: 'center',
  },
  quickActionSub: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate400,
    marginTop: 2,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.semibold,
    color: Colors.primary,
  },
  emptyCard: {
    marginTop: Spacing.xs,
  },
  invoicesList: {
    gap: Spacing.xs,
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
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  modalTitle: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  modalBody: {
    fontSize: Typography.sizes.bodySm,
    color: Colors.slate600,
    lineHeight: 20,
  },
});
