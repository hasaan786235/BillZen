import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

export type BadgeStatus = 'paid' | 'pending' | 'draft' | 'cancelled' | 'offline' | 'neutral';

export interface BadgeProps {
  status?: BadgeStatus;
  label?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  status = 'neutral',
  label,
  style,
  textStyle,
  size = 'md',
}) => {
  const getColors = () => {
    switch (status) {
      case 'paid':
        return { bg: Colors.successLight, text: Colors.successDark, defaultLabel: 'PAID' };
      case 'pending':
        return { bg: Colors.warningLight, text: Colors.warningDark, defaultLabel: 'PENDING' };
      case 'draft':
        return { bg: Colors.slate100, text: Colors.slate700, defaultLabel: 'DRAFT' };
      case 'cancelled':
        return { bg: Colors.dangerLight, text: Colors.dangerDark, defaultLabel: 'CANCELLED' };
      case 'offline':
        return { bg: '#E0F2FE', text: '#0369A1', defaultLabel: 'OFFLINE' };
      case 'neutral':
      default:
        return { bg: Colors.slate100, text: Colors.slate600, defaultLabel: 'INFO' };
    }
  };

  const config = getColors();
  const displayLabel = label || config.defaultLabel;

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.bg },
        size === 'sm' && styles.badgeSm,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: config.text },
          size === 'sm' && styles.textSm,
          textStyle,
        ]}
      >
        {displayLabel}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSm: {
    paddingHorizontal: Spacing.xs + 2,
    paddingVertical: 2,
  },
  text: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.bold,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  textSm: {
    fontSize: 9,
  },
});
