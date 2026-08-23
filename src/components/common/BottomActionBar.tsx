import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Colors,
  Spacing,
  Shadows,
} from '../../constants/theme';

export interface BottomActionBarProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export const BottomActionBar: React.FC<BottomActionBarProps> = ({
  children,
  style,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, Spacing.md) },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.slate200,
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.xl,
    ...Shadows.md,
  },
});
