import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import { Logo } from './Logo';

export interface HeaderProps {
  title?: string;
  subtitle?: string;
  isBrandHeader?: boolean;
  leftAction?: {
    icon?: React.ReactNode;
    onPress: () => void;
  };
  rightAction?: {
    icon: React.ReactNode;
    onPress: () => void;
  };
  style?: ViewStyle;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  isBrandHeader = false,
  leftAction,
  rightAction,
  style,
}) => {
  if (isBrandHeader) {
    return (
      <View style={[styles.container, styles.brandContainer, style]}>
        <Logo variant="header" size={38} />

        {rightAction && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={rightAction.onPress}
            style={styles.actionButton}
          >
            {rightAction.icon}
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.standardLeft}>
        {leftAction && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={leftAction.onPress}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            {leftAction.icon || <ArrowLeft size={22} color={Colors.slate800} />}
          </TouchableOpacity>
        )}
        <View style={styles.titleInfo}>
          {title && <Text style={styles.title}>{title}</Text>}
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </View>

      {rightAction && (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={rightAction.onPress}
          style={styles.actionButton}
        >
          {rightAction.icon}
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
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.background,
  },
  brandContainer: {
    paddingBottom: Spacing.sm,
  },
  standardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    marginRight: Spacing.md,
    padding: Spacing.xs,
  },
  titleInfo: {
    flex: 1,
  },
  title: {
    fontSize: Typography.sizes.pageTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: Typography.sizes.captionLg,
    color: Colors.slate500,
    marginTop: 2,
  },
  actionButton: {
    padding: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
});
