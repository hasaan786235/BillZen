import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { User, Phone, Mail, MapPin, FileText, Check } from 'lucide-react-native';
import {
  ScreenContainer,
  Header,
  Button,
  Card,
  Input,
  BottomActionBar,
} from '../../components/common';
import {
  Colors,
  Spacing,
} from '../../constants/theme';
import { storageService } from '../../storage';
import { Customer } from '../../types/models';
import { generateUniqueId } from '../../utils/formatters';
import { RootStackParamList } from '../../types/navigation';

type AddCustomerRouteProp = RouteProp<RootStackParamList, 'CreateCustomer'>;

export const AddCustomerScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<AddCustomerRouteProp>();
  const customerId = route.params?.customerId;
  const isEditing = Boolean(customerId);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdAt, setCreatedAt] = useState('');

  useEffect(() => {
    async function loadCustomer() {
      if (isEditing && customerId) {
        const customers = await storageService.getCustomers();
        const existing = customers.find((c) => c.id === customerId);
        if (existing) {
          setName(existing.name || '');
          setPhone(existing.phone || '');
          setEmail(existing.email || '');
          setAddress(existing.address || '');
          setTaxNumber(existing.taxNumber || '');
          setNotes(existing.notes || '');
          setCreatedAt(existing.createdAt);
        }
      }
    }
    loadCustomer();
  }, [isEditing, customerId]);

  const handleSaveCustomer = async () => {
    if (!name.trim()) {
      Alert.alert('Customer Name Required', 'Please enter a name for the customer.');
      return;
    }

    try {
      setLoading(true);
      const now = new Date().toISOString();

      if (isEditing && customerId) {
        const updatedCustomer: Customer = {
          id: customerId,
          name: name.trim(),
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          address: address.trim() || undefined,
          taxNumber: taxNumber.trim() || undefined,
          notes: notes.trim() || undefined,
          createdAt: createdAt || now,
          updatedAt: now,
        };
        await storageService.updateCustomer(updatedCustomer);
        Alert.alert('Customer Updated', `${updatedCustomer.name} has been updated.`, [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        const newCustomer: Customer = {
          id: generateUniqueId('cust'),
          name: name.trim(),
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          address: address.trim() || undefined,
          taxNumber: taxNumber.trim() || undefined,
          notes: notes.trim() || undefined,
          createdAt: now,
          updatedAt: now,
        };

        await storageService.addCustomer(newCustomer);
        Alert.alert('Customer Saved', `${newCustomer.name} has been added to your local directory.`, [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (e) {
      console.error('Failed to save customer', e);
      Alert.alert('Error', 'Could not save customer to local storage.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer scrollable={false} backgroundColor={Colors.background}>
      <Header
        title={isEditing ? 'Edit Customer' : 'Add Customer'}
        subtitle={isEditing ? 'Update client details' : 'Save client to offline directory'}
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
          <Card style={styles.formCard}>
            <Input
              label="Full Name / Company Name"
              placeholder="e.g. John Doe / Global Tech LLC"
              value={name}
              onChangeText={setName}
              required
              leftIcon={<User size={18} color={Colors.slate400} />}
            />

            <Input
              label="Phone Number"
              placeholder="e.g. +1 555-0199"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              leftIcon={<Phone size={18} color={Colors.slate400} />}
            />

            <Input
              label="Email Address"
              placeholder="e.g. client@domain.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon={<Mail size={18} color={Colors.slate400} />}
            />

            <Input
              label="Billing / Shipping Address"
              placeholder="Street address, city, postal code"
              value={address}
              onChangeText={setAddress}
              multiline
              numberOfLines={2}
              leftIcon={<MapPin size={18} color={Colors.slate400} />}
            />

            <Input
              label="Tax ID / GST Number (Optional)"
              placeholder="e.g. GSTIN / VAT ID"
              value={taxNumber}
              onChangeText={setTaxNumber}
              autoCapitalize="characters"
              leftIcon={<FileText size={18} color={Colors.slate400} />}
            />

            <Input
              label="Internal Notes"
              placeholder="e.g. Preferred payment mode, VIP customer..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={2}
            />
          </Card>
        </ScrollView>

        <BottomActionBar>
          <Button
            title={isEditing ? 'Save Changes' : 'Save Customer'}
            onPress={handleSaveCustomer}
            loading={loading}
            size="lg"
            fullWidth
            leftIcon={<Check size={18} color={Colors.white} />}
          />
        </BottomActionBar>
      </KeyboardAvoidingView>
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
  formCard: {
    padding: Spacing.md,
    marginTop: Spacing.xs,
  },
});
