import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Plus, Receipt } from 'lucide-react-native';
import {
  ScreenContainer,
  Header,
  SearchBar,
  EmptyState,
  InvoiceCard,
} from '../../components/common';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
} from '../../constants/theme';
import { useDashboardData } from '../../hooks/useDashboardData';
import { InvoiceStatus } from '../../types/models';
import { RootStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const InvoicesScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const { loading, allInvoices, settings, refreshData } = useDashboardData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | InvoiceStatus>('all');

  useEffect(() => {
    if (isFocused) {
      refreshData();
    }
  }, [isFocused, refreshData]);

  const currencySymbol = settings?.currencySymbol || '$';

  const filterOptions: { key: 'all' | InvoiceStatus; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'paid', label: 'Paid' },
    { key: 'pending', label: 'Pending' },
    { key: 'draft', label: 'Draft' },
  ];

  const handleCreateInvoice = () => {
    navigation.navigate('CreateInvoice');
  };

  // Filter invoices locally based on search and status
  const filteredInvoices = allInvoices.filter((inv) => {
    const matchesFilter =
      selectedFilter === 'all' ? true : inv.status === selectedFilter;
    const matchesSearch =
      searchQuery.trim().length === 0 ||
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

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
      <Header
        title="Invoices"
        subtitle="Manage and generate offline receipts"
        rightAction={{
          icon: <Plus size={20} color={Colors.primary} />,
          onPress: handleCreateInvoice,
        }}
      />

      <View style={styles.content}>
        {/* Search Bar */}
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by invoice # or client..."
          style={styles.searchBar}
        />

        {/* Filter Category Pills */}
        <View style={styles.filterRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {filterOptions.map((opt) => {
              const isSelected = selectedFilter === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  activeOpacity={0.75}
                  onPress={() => setSelectedFilter(opt.key)}
                  style={[
                    styles.filterPill,
                    isSelected && styles.filterPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      isSelected && styles.filterPillTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Invoices List or Empty State */}
        {filteredInvoices.length === 0 ? (
          <EmptyState
            icon={<Receipt size={32} color={Colors.slate400} />}
            title="No invoices yet"
            description={
              searchQuery.length > 0
                ? 'No invoices match your search query.'
                : 'Your created invoices will appear here. Create your first offline bill in seconds.'
            }
            actionTitle="Create Invoice"
            actionIcon={<Plus size={14} color={Colors.slate700} />}
            onActionPress={handleCreateInvoice}
            style={styles.emptyContainer}
          />
        ) : (
          <View style={styles.listContainer}>
            {filteredInvoices.map((inv) => (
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
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing['5xl'],
  },
  searchBar: {
    marginBottom: Spacing.md,
  },
  filterRow: {
    marginBottom: Spacing.lg,
  },
  filterScroll: {
    gap: Spacing.sm,
  },
  filterPill: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterPillText: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate600,
  },
  filterPillTextActive: {
    color: Colors.white,
  },
  emptyContainer: {
    marginTop: Spacing.md,
  },
  listContainer: {
    gap: Spacing.xs,
  },
});
