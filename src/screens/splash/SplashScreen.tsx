import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Animated,
  StatusBar,
} from 'react-native';
import { Logo } from '../../components/common/Logo';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  AppConfig,
} from '../../constants/theme';
import { ShieldCheck } from 'lucide-react-native';

export interface SplashScreenProps {
  onFinish?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      onFinish?.();
    }, 1400);

    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, onFinish]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Logo variant="stacked" size={88} showTagline={false} />

        <View style={styles.taglineContainer}>
          <Text style={styles.tagline}>{AppConfig.tagline}</Text>
        </View>

        <View style={styles.offlineBadge}>
          <ShieldCheck size={14} color={Colors.success} style={{ marginRight: 4 }} />
          <Text style={styles.offlineText}>100% Offline & Private</Text>
        </View>
      </Animated.View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Offline Invoice & Receipt Generator</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  taglineContainer: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  tagline: {
    fontSize: Typography.sizes.body,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate600,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.xl,
  },
  offlineText: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.bold,
    color: Colors.successDark,
    letterSpacing: 0.5,
  },
  footer: {
    position: 'absolute',
    bottom: Spacing['3xl'],
  },
  footerText: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.medium,
    color: Colors.slate400,
    letterSpacing: 0.2,
  },
});
