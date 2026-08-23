import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { UserPlus, Users } from 'lucide-react-native';
import {
  ScreenContainer,
  Header,
  SearchBar,
  EmptyState,
  CustomerCard,
} from '../../components/common';
import {
  Colors,
  Spacing,
} from '../../constants/theme';
import { storageService } from '../../storage';
import { Customer } from '../../types/models';
import { RootStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const CustomersScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await storageService.getCustomers();
      setCustomers(data);
    } catch (e) {
      console.error('Failed to load customers', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isFocused) {
      loadCustomers();
    }
  }, [isFocused, loadCustomers]);

  const handleAddCustomer = () => {
    navigation.navigate('CreateCustomer');
  };

  const filteredCustomers = customers.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const cleanPhone = (c.phone || '').replace(/[^0-9+]/g, '');
    const cleanQueryPhone = q.replace(/[^0-9+]/g, '');

    return (
      c.name.toLowerCase().includes(q) ||
      (c.id && c.id.toLowerCase().includes(q)) ||
      (c.phone && c.phone.toLowerCase().includes(q)) ||
      (cleanQueryPhone.length > 0 && cleanPhone.includes(cleanQueryPhone)) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.taxNumber && c.taxNumber.toLowerCase().includes(q))
    );
  });

  return (
    <ScreenContainer
      scrollable
      backgroundColor={Colors.background}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl refreshing={loading} onRefresh={loadCustomers} colors={[Colors.primary]} />
        ),
      }}
    >
      <Header
        title="Customers"
        subtitle="Offline directory of clients and buyers"
        rightAction={{
          icon: <UserPlus size={20} color={Colors.primary} />,
          onPress: handleAddCustomer,
        }}
      />

      <View style={styles.content}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by name, customer ID, phone..."
          style={styles.searchBar}
        />

        {filteredCustomers.length === 0 ? (
          <EmptyState
            icon={<Users size={32} color={Colors.slate400} />}
            title="No customers yet"
            description={
              searchQuery.length > 0
                ? 'No customers match your search.'
                : 'Add your first customer to create invoices faster. All customer records are stored privately on this device.'
            }
            actionTitle="Add Customer"
            actionIcon={<UserPlus size={14} color={Colors.slate700} />}
            onActionPress={handleAddCustomer}
            style={styles.emptyContainer}
          />
        ) : (
          <View style={styles.listContainer}>
            {filteredCustomers.map((cust) => (
              <CustomerCard
                key={cust.id}
                customer={cust}
                onPress={() => navigation.navigate('CustomerDetail', { customerId: cust.id })}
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
  emptyContainer: {
    marginTop: Spacing.md,
  },
  listContainer: {
    gap: Spacing.xs,
  },
});
