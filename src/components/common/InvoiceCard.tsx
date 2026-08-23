import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Invoice } from '../../types/models';
import { Card } from './Card';
import { Badge } from './Badge';
import {
  Colors,
  Typography,
  Spacing,
} from '../../constants/theme';
import { formatCurrency, formatDate } from '../../utils/formatters';

export interface InvoiceCardProps {
  invoice: Invoice;
  currencySymbol?: string;
  onPress?: () => void;
  style?: ViewStyle;
}

export const InvoiceCard: React.FC<InvoiceCardProps> = ({
  invoice,
  currencySymbol = '$',
  onPress,
  style,
}) => {
  return (
    <Card onPress={onPress} style={[styles.card, style]}>
      <View style={styles.topRow}>
        <View style={styles.leftCol}>
          <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
          <Text style={styles.customerName} numberOfLines={1}>
            {invoice.customerName || 'Walk-in Customer'}
          </Text>
        </View>
        <View style={styles.rightCol}>
          <Text style={styles.total}>
            {formatCurrency(invoice.total, currencySymbol)}
          </Text>
          <Badge status={invoice.status} size="sm" style={styles.badge} />
        </View>
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.dateText}>Issued: {formatDate(invoice.issueDate)}</Text>
        {invoice.items && (
          <Text style={styles.itemsCountText}>
            {invoice.items.length} {invoice.items.length === 1 ? 'item' : 'items'}
          </Text>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  leftCol: {
    flex: 1,
    marginRight: Spacing.md,
  },
  invoiceNumber: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  customerName: {
    fontSize: Typography.sizes.captionLg,
    color: Colors.slate600,
    marginTop: 2,
  },
  rightCol: {
    alignItems: 'flex-end',
  },
  total: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  badge: {
    marginTop: Spacing.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.slate100,
    paddingTop: Spacing.sm,
    marginTop: Spacing.sm,
  },
  dateText: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate400,
  },
  itemsCountText: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    fontWeight: Typography.weights.medium,
  },
});
