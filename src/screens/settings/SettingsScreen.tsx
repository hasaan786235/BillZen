import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  Image,
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Building2,
  HardDrive,
  Coins,
  Receipt,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Percent,
  Check,
  X,
} from 'lucide-react-native';
import {
  ScreenContainer,
  Header,
  Card,
  Badge,
  Input,
  Button,
} from '../../components/common';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  AppConfig,
} from '../../constants/theme';
import { storageService } from '../../storage';
import { BusinessProfile, AppSettings } from '../../types/models';
import { RootStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();

  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [profile, appSettings] = await Promise.all([
          storageService.getBusinessProfile(),
          storageService.getAppSettings(),
        ]);
        setBusinessProfile(profile);
        setSettings(appSettings);
      } catch (e) {
        console.error('Failed to load settings', e);
      }
    }
    if (isFocused) {
      loadData();
    }
  }, [isFocused]);

  const handleSelectCurrency = async (curr: { code: string; symbol: string }) => {
    if (!settings) return;
    const updated = {
      ...settings,
      currencyCode: curr.code,
      currencySymbol: curr.symbol,
    };
    setSettings(updated);
    await storageService.saveAppSettings(updated);

    if (businessProfile) {
      const updatedProfile = {
        ...businessProfile,
        currencyCode: curr.code,
        currencySymbol: curr.symbol,
      };
      setBusinessProfile(updatedProfile);
      await storageService.saveBusinessProfile(updatedProfile);
    }
    setShowCurrencyModal(false);
  };

  const handleNavigateBusinessProfile = () => {
    navigation.navigate('BusinessProfileEdit');
  };

  return (
    <ScreenContainer scrollable backgroundColor={Colors.background}>
      <Header
        title="Settings"
        subtitle="Business profile and preferences"
      />

      <View style={styles.content}>
        {/* SECTION 1: BUSINESS PROFILE */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Business Profile</Text>
          <Text style={styles.sectionSubtitle}>Printed on your offline invoices & receipts</Text>
        </View>

        <Card onPress={handleNavigateBusinessProfile} style={styles.profileCard}>
          <View style={styles.profileRow}>
            <View style={styles.profileAvatar}>
              {businessProfile?.logoUri ? (
                <Image
                  source={{ uri: businessProfile.logoUri }}
                  style={styles.profileAvatarImg}
                  resizeMode="cover"
                />
              ) : businessProfile?.name ? (
                <Text style={styles.profileAvatarText}>
                  {businessProfile.name.substring(0, 2).toUpperCase()}
                </Text>
              ) : (
                <Building2 size={24} color={Colors.primary} />
              )}
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.profileName} numberOfLines={1}>
                {businessProfile?.name || 'Set Up Your Business Profile'}
              </Text>
              <Text style={styles.profileSub} numberOfLines={2}>
                {businessProfile?.name
                  ? `${businessProfile.phone || 'No phone'} • ${businessProfile.address || 'No address'}`
                  : 'Add business name, address, tax ID, and phone'}
              </Text>
            </View>

            <ChevronRight size={18} color={Colors.slate400} />
          </View>
        </Card>

        {/* SECTION 2: INVOICE SETTINGS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Invoice Preferences</Text>
          <Text style={styles.sectionSubtitle}>Defaults for offline billing</Text>
        </View>

        <Card style={styles.preferenceCard}>
          {/* Currency Row */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setShowCurrencyModal(true)}
            style={styles.settingItemRow}
          >
            <View style={styles.itemLeft}>
              <View style={[styles.itemIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Coins size={18} color={Colors.primary} />
              </View>
              <View>
                <Text style={styles.itemTitle}>Default Currency</Text>
                <Text style={styles.itemSubtitle}>Symbol used across all bills</Text>
              </View>
            </View>

            <View style={styles.itemRightPill}>
              <Text style={styles.currencyPillText}>
                {settings?.currencyCode || 'USD'} ({settings?.currencySymbol || '$'})
              </Text>
              <ChevronRight size={16} color={Colors.slate400} />
            </View>
          </TouchableOpacity>

          {/* Invoice Prefix */}
          <View style={[styles.settingItemRow, styles.rowBorderTop]}>
            <View style={styles.itemLeft}>
              <View style={[styles.itemIconCircle, { backgroundColor: '#F0FDF4' }]}>
                <Receipt size={18} color={Colors.success} />
              </View>
              <View>
                <Text style={styles.itemTitle}>Invoice Number Prefix</Text>
                <Text style={styles.itemSubtitle}>e.g. INV-0001</Text>
              </View>
            </View>

            <View style={styles.itemRightPill}>
              <Text style={styles.staticPillText}>{settings?.invoicePrefix || 'INV'}</Text>
            </View>
          </View>
        </Card>

        {/* SECTION 3: APP & STORAGE */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Storage & Security</Text>
          <Text style={styles.sectionSubtitle}>100% Offline and private</Text>
        </View>

        <Card style={styles.preferenceCard}>
          <View style={styles.settingItemRow}>
            <View style={styles.itemLeft}>
              <View style={[styles.itemIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <HardDrive size={18} color={Colors.warningDark} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.badgeTitleRow}>
                  <Text style={styles.itemTitle}>Local AsyncStorage</Text>
                  <Badge status="offline" label="100% OFFLINE" size="sm" style={{ marginLeft: 6 }} />
                </View>
                <Text style={styles.itemSubtitle}>
                  No cloud database, no tracking, zero internet dependency.
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* SECTION 4: ABOUT BILLZEN */}
        <View style={styles.aboutContainer}>
          <View style={styles.aboutHeader}>
            <ShieldCheck size={20} color={Colors.primary} />
            <Text style={styles.aboutTitle}>{AppConfig.appName}</Text>
            <Badge status="draft" label={`v${AppConfig.version}`} size="sm" />
          </View>
          <Text style={styles.aboutTagline}>{AppConfig.tagline}</Text>
          <Text style={styles.aboutCopy}>
            Professional offline invoicing designed specifically for local shopkeepers, freelancers, and small businesses.
          </Text>
        </View>
      </View>

      {/* Currency Picker Modal */}
      <Modal visible={showCurrencyModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalHeaderTitle}>Select Currency</Text>
              <TouchableOpacity onPress={() => setShowCurrencyModal(false)}>
                <X size={20} color={Colors.slate500} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 340 }}>
              {AppConfig.supportedCurrencies.map((curr) => {
                const isSelected = settings?.currencyCode === curr.code;
                return (
                  <TouchableOpacity
                    key={curr.code}
                    onPress={() => handleSelectCurrency(curr)}
                    style={[
                      styles.currencyModalRow,
                      isSelected && styles.currencyModalRowSelected,
                    ]}
                  >
                    <View style={styles.currSymbolBox}>
                      <Text style={styles.currSymbolText}>{curr.symbol}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.currCodeText}>{curr.code}</Text>
                      <Text style={styles.currNameText}>{curr.name}</Text>
                    </View>
                    {isSelected && <Check size={18} color={Colors.primary} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing['5xl'],
  },
  sectionHeader: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate800,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionSubtitle: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 1,
  },
  profileCard: {
    padding: Spacing.md,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    overflow: 'hidden',
  },
  profileAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: BorderRadius.md,
  },
  profileAvatarText: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  profileInfo: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  profileName: {
    fontSize: Typography.sizes.bodyLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  profileSub: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 2,
    lineHeight: 16,
  },
  preferenceCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  rowBorderTop: {
    borderTopWidth: 1,
    borderTopColor: Colors.slate100,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  itemIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  badgeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate900,
  },
  itemSubtitle: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 2,
  },
  itemRightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  currencyPillText: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  staticPillText: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate700,
    backgroundColor: Colors.slate100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  aboutContainer: {
    marginTop: Spacing['3xl'],
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  aboutTitle: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  aboutTagline: {
    fontSize: Typography.sizes.captionLg,
    fontWeight: Typography.weights.semibold,
    color: Colors.slate600,
    marginBottom: Spacing.xs,
  },
  aboutCopy: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate400,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    width: '100%',
    maxWidth: 380,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  modalHeaderTitle: {
    fontSize: Typography.sizes.sectionTitle,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  currencyModalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
  },
  currencyModalRowSelected: {
    backgroundColor: Colors.primaryBg,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.sm,
  },
  currSymbolBox: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.slate100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  currSymbolText: {
    fontSize: Typography.sizes.bodyLg,
    fontWeight: Typography.weights.bold,
    color: Colors.slate800,
  },
  currCodeText: {
    fontSize: Typography.sizes.bodySm,
    fontWeight: Typography.weights.bold,
    color: Colors.slate900,
  },
  currNameText: {
    fontSize: Typography.sizes.caption,
    color: Colors.slate500,
    marginTop: 1,
  },
});
