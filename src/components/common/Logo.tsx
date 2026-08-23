import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Path, Rect, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

export interface LogoProps {
  size?: number;
  variant?: 'icon' | 'horizontal' | 'stacked' | 'header';
  showTagline?: boolean;
  color?: string;
  style?: ViewStyle;
}

/**
 * BillZen Stylized "B" + Receipt / Document Vector Icon Mark
 */
export const LogoIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 40,
  color = Colors.primary,
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Defs>
        <LinearGradient id="bzGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#2563EB" />
          <Stop offset="100%" stopColor="#1E3A8A" />
        </LinearGradient>
      </Defs>

      {/* Document / Receipt Container Background */}
      <Rect
        x="6"
        y="4"
        width="52"
        height="56"
        rx="14"
        fill="url(#bzGrad)"
      />

      {/* Stylized "B" Spine / Document Fold Line */}
      <Path
        d="M20 16V48"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Stylized Upper Loop (Receipt Top with Document Bar) */}
      <Path
        d="M20 18.5H35.5C40.1944 18.5 44 22.3056 44 27C44 31.6944 40.1944 35.5 35.5 35.5H20"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Stylized Lower Loop (Receipt Base with Bill Lines) */}
      <Path
        d="M20 35.5H38.5C43.7467 35.5 48 39.7533 48 45C48 47.5 46.5 49 43.5 49H20"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Bill Receipt Notch / Indicator Lines */}
      <Path
        d="M28 27H35"
        stroke="#93C5FD"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Path
        d="M28 42.5H38"
        stroke="#93C5FD"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Success / Paid Dot Accent */}
      <Circle cx="48" cy="16" r="4.5" fill="#10B981" />
      <Circle cx="48" cy="16" r="2" fill="#FFFFFF" />
    </Svg>
  );
};

export const Logo: React.FC<LogoProps> = ({
  size = 40,
  variant = 'horizontal',
  showTagline = true,
  style,
}) => {
  if (variant === 'icon') {
    return (
      <View style={[styles.iconContainer, style]}>
        <LogoIcon size={size} />
      </View>
    );
  }

  if (variant === 'header') {
    return (
      <View style={[styles.headerContainer, style]}>
        <LogoIcon size={size || 34} />
        <View style={styles.headerTextCol}>
          <View style={styles.headerTitleRow}>
            <Text style={styles.headerTitle}>BillZen</Text>
            <View style={styles.offlinePill}>
              <Text style={styles.offlinePillText}>OFFLINE</Text>
            </View>
          </View>
          <Text style={styles.headerTagline}>Simple. Offline. Professional.</Text>
        </View>
      </View>
    );
  }

  if (variant === 'stacked') {
    return (
      <View style={[styles.stackedContainer, style]}>
        <LogoIcon size={size || 72} />
        <Text style={styles.stackedTitle}>BillZen</Text>
        {showTagline && (
          <Text style={styles.stackedTagline}>Simple. Offline. Professional.</Text>
        )}
      </View>
    );
  }

  // Default: Horizontal
  return (
    <View style={[styles.horizontalContainer, style]}>
      <LogoIcon size={size} />
      <View style={styles.textContainer}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { fontSize: size * 0.58 }]}>BillZen</Text>
          <View style={styles.offlineBadge}>
            <Text style={styles.offlineBadgeText}>OFFLINE</Text>
          </View>
        </View>
        {showTagline && (
          <Text style={styles.tagline}>Simple. Offline. Professional.</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    marginLeft: Spacing.md,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontWeight: Typography.weights.heavy,
    color: Colors.slate900,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.medium,
    color: Colors.slate500,
    marginTop: 1,
  },
  offlineBadge: {
    backgroundColor: Colors.successLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginLeft: Spacing.xs + 2,
  },
  offlineBadgeText: {
    fontSize: 9,
    fontWeight: Typography.weights.bold,
    color: Colors.successDark,
    letterSpacing: 0.5,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTextCol: {
    marginLeft: Spacing.md,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: Typography.sizes.pageTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
    letterSpacing: -0.5,
  },
  headerTagline: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.medium,
    color: Colors.slate500,
    marginTop: 1,
  },
  offlinePill: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginLeft: Spacing.sm,
  },
  offlinePillText: {
    fontSize: 9,
    fontWeight: Typography.weights.bold,
    color: '#0369A1',
    letterSpacing: 0.5,
  },
  stackedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  stackedTitle: {
    fontSize: Typography.sizes.display,
    fontWeight: Typography.weights.heavy,
    color: Colors.slate900,
    letterSpacing: -0.8,
    marginTop: Spacing.md,
  },
  stackedTagline: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.medium,
    color: Colors.slate500,
    marginTop: Spacing.xs,
    letterSpacing: 0.2,
  },
});
