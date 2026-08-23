import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';
import {
  Colors,
  Spacing,
  BorderRadius,
  Shadows,
} from '../../constants/theme';

export interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  variant?: 'elevated' | 'outlined' | 'flat';
  padding?: keyof typeof Spacing;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  onPress,
  variant = 'elevated',
  padding = 'lg',
}) => {
  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      backgroundColor: Colors.card,
      borderRadius: BorderRadius.lg,
      padding: Spacing[padding],
    };

    switch (variant) {
      case 'outlined':
        base.borderWidth = 1;
        base.borderColor = Colors.border;
        break;
      case 'flat':
        base.backgroundColor = Colors.cardSecondary;
        break;
      case 'elevated':
      default:
        base.borderWidth = 1;
        base.borderColor = Colors.border;
        Object.assign(base, Shadows.sm);
        break;
    }

    return base;
  };

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={onPress}
        style={[getContainerStyle(), style]}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={[getContainerStyle(), style]}>{children}</View>;
};
