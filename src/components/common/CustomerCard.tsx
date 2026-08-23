import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Phone, Mail, MapPin } from 'lucide-react-native';
import { Customer } from '../../types/models';
import { Card } from './Card';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
} from '../../constants/theme';

export interface CustomerCardProps {
  customer: Customer;
  onPress?: () => void;
  style?: ViewStyle;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  customer,
  onPress,
  style,
}) => {
  const getInitials = (name: string) => {
    if (!name) return 'C';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <Card onPress={onPress} style={[styles.card, style]}>
      <View style={styles.headerRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(customer.name)}</Text>
        </View>

        <View style={styles.mainInfo}>
          <Text style={styles.name} numberOfLines={1}>
            {customer.name}
          </Text>
          {customer.phone && (
            <View style={styles.metaRow}>
              <Phone size={13} color={Colors.slate400} style={styles.metaIcon} />
              <Text style={styles.metaText} numberOfLines={1}>
                {customer.phone}
              </Text>
            </View>
          )}
        </View>
      </View>

      {(customer.email || customer.address) && (
        <View style={styles.detailsContainer}>
          {customer.email && (
            <View style={styles.detailRow}>
              <Mail size={13} color={Colors.slate400} style={styles.metaIcon} />
              <Text style={styles.detailText} numberOfLines={1}>
                {customer.email}
              </Text>
            </View>
          )}
          {customer.address && (
            <View style={styles.detailRow}>
              <MapPin size={13} color={Colors.slate400} style={styles.metaIcon} />
              <Text style={styles.detailText} numberOfLines={1}>
                {customer.address}
              </Text>
            </View>
          )}
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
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
  avatarText: {
    fontSize: Typography.sizes.bodyLg,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  mainInfo: {
    flex: 1,
  },
  name: {
    fontSize: Typography.sizes.bodyLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  metaIcon: {
    marginRight: 4,
  },
  metaText: {
    fontSize: Typography.sizes.captionLg,
    color: Colors.slate600,
  },
  detailsContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.slate100,
    paddingTop: Spacing.xs + 2,
    marginTop: Spacing.sm,
    gap: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
  },
});
