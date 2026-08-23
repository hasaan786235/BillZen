import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from '../../constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  fullWidth = false,
}) => {
  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BorderRadius.lg,
      alignSelf: fullWidth ? 'stretch' : 'flex-start',
    };

    // Size
    switch (size) {
      case 'sm':
        base.paddingVertical = Spacing.xs + 2;
        base.paddingHorizontal = Spacing.md;
        break;
      case 'lg':
        base.paddingVertical = Spacing.lg;
        base.paddingHorizontal = Spacing.xxl;
        break;
      case 'md':
      default:
        base.paddingVertical = Spacing.md;
        base.paddingHorizontal = Spacing.xl;
        break;
    }

    // Variant
    switch (variant) {
      case 'secondary':
        base.backgroundColor = Colors.slate100;
        base.borderWidth = 1;
        base.borderColor = Colors.slate200;
        break;
      case 'outline':
        base.backgroundColor = Colors.transparent;
        base.borderWidth = 1.5;
        base.borderColor = Colors.primary;
        break;
      case 'ghost':
        base.backgroundColor = Colors.transparent;
        break;
      case 'danger':
        base.backgroundColor = Colors.danger;
        Object.assign(base, Shadows.sm);
        break;
      case 'primary':
      default:
        base.backgroundColor = Colors.primary;
        Object.assign(base, Shadows.sm);
        break;
    }

    if (disabled) {
      base.opacity = 0.5;
    }

    return base;
  };

  const getTextStyle = (): TextStyle => {
    const base: TextStyle = {
      fontWeight: Typography.weights.semibold,
      textAlign: 'center',
    };

    // Size
    switch (size) {
      case 'sm':
        base.fontSize = Typography.sizes.sm;
        break;
      case 'lg':
        base.fontSize = Typography.sizes.lg;
        break;
      case 'md':
      default:
        base.fontSize = Typography.sizes.md;
        break;
    }

    // Variant
    switch (variant) {
      case 'secondary':
        base.color = Colors.slate800;
        break;
      case 'outline':
        base.color = Colors.primary;
        break;
      case 'ghost':
        base.color = Colors.primary;
        break;
      case 'danger':
      case 'primary':
      default:
        base.color = Colors.white;
        break;
    }

    return base;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      disabled={disabled || loading}
      style={[getContainerStyle(), style]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' || variant === 'danger' ? Colors.white : Colors.primary}
        />
      ) : (
        <>
          {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
          {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  leftIcon: {
    marginRight: Spacing.sm,
  },
  rightIcon: {
    marginLeft: Spacing.sm,
  },
});
