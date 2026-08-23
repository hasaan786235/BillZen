import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants/theme';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: {
    label: string;
    onPress: () => void;
    icon?: React.ReactNode;
  };
  style?: ViewStyle;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  rightAction,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.textCol}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>

      {rightAction && (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={rightAction.onPress}
          style={styles.actionBtn}
        >
          <Text style={styles.actionLabel}>{rightAction.label}</Text>
          {rightAction.icon && <View style={styles.actionIcon}>{rightAction.icon}</View>}
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  textCol: {
    flex: 1,
  },
  title: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 2,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  actionLabel: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.semibold,
    color: Colors.primary,
  },
  actionIcon: {
    marginLeft: 4,
  },
});
