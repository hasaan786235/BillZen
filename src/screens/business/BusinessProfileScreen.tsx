import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import {
  Store,
  Phone,
  Mail,
  MapPin,
  FileText,
  Camera,
  Check,
  Building,
  Trash2,
  ImagePlus,
} from 'lucide-react-native';
import {
  ScreenContainer,
  Header,
  Button,
  Card,
  Input,
  BottomActionBar,
} from '../../components/common';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from '../../constants/theme';
import { storageService } from '../../storage';
import { BusinessProfile } from '../../types/models';

export const BusinessProfileScreen: React.FC = () => {
  const navigation = useNavigation();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [defaultPaymentTerms, setDefaultPaymentTerms] = useState('');
  const [defaultNotes, setDefaultNotes] = useState('');
  const [logoUri, setLogoUri] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const profile = await storageService.getBusinessProfile();
        if (profile) {
          setName(profile.name || '');
          setPhone(profile.phone || '');
          setEmail(profile.email || '');
          setAddress(profile.address || '');
          setTaxNumber(profile.taxNumber || '');
          setDefaultPaymentTerms(profile.defaultPaymentTerms || '');
          setDefaultNotes(profile.defaultNotes || '');
          setLogoUri(profile.logoUri || undefined);
        }
      } catch (e) {
        console.error('Failed to load business profile', e);
      }
    }
    loadProfile();
  }, []);

  const handlePickFromGallery = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow access to your photo library to select a business logo.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        // Prefer base64 data URI for 100% offline persistence and instant PDF embedding
        const imageUri = asset.base64
          ? `data:image/jpeg;base64,${asset.base64}`
          : asset.uri;
        setLogoUri(imageUri);
      }
    } catch (error) {
      console.error('[BillZen] Failed to pick image:', error);
      Alert.alert('Error', 'Could not select the chosen image.');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow camera access to take a photo of your business logo.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        const imageUri = asset.base64
          ? `data:image/jpeg;base64,${asset.base64}`
          : asset.uri;
        setLogoUri(imageUri);
      }
    } catch (error) {
      console.error('[BillZen] Failed to capture photo:', error);
      Alert.alert('Error', 'Could not capture photo from camera.');
    }
  };

  const handleRemoveLogo = () => {
    setLogoUri(undefined);
  };

  const handleLogoPickerOptions = () => {
    const options: { text: string; onPress?: () => void; style?: 'cancel' | 'destructive' | 'default' }[] = [
      {
        text: 'Choose from Gallery',
        onPress: handlePickFromGallery,
      },
      {
        text: 'Take a Photo',
        onPress: handleTakePhoto,
      },
    ];

    if (logoUri) {
      options.push({
        text: 'Remove Logo',
        style: 'destructive',
        onPress: handleRemoveLogo,
      });
    }

    options.push({
      text: 'Cancel',
      style: 'cancel',
    });

    Alert.alert('Business Logo', 'Select a logo source for your invoices and statements:', options);
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Business Name Required', 'Please enter your business or shop name.');
      return;
    }

    try {
      setLoading(true);
      const currentProfile = await storageService.getBusinessProfile();
      const currentSettings = await storageService.getAppSettings();

      const updatedProfile: BusinessProfile = {
        ...currentProfile,
        name: name.trim(),
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        taxNumber: taxNumber.trim() || undefined,
        defaultPaymentTerms: defaultPaymentTerms.trim() || undefined,
        defaultNotes: defaultNotes.trim() || undefined,
        logoUri: logoUri || undefined,
        currencyCode: currentSettings.currencyCode || currentProfile.currencyCode || 'USD',
        currencySymbol: currentSettings.currencySymbol || currentProfile.currencySymbol || '$',
      };

      await storageService.saveBusinessProfile(updatedProfile);
      Alert.alert(
        'Profile Saved',
        'Your business details and logo have been saved and will appear on printed invoices and statements.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (e) {
      console.error('Failed to save business profile', e);
      Alert.alert('Error', 'Could not save business profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer scrollable={false} backgroundColor={Colors.background}>
      <Header
        title="Business Profile"
        subtitle="Shop and company details"
        leftAction={{
          onPress: () => navigation.goBack(),
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Logo / Avatar Upload Area */}
          <View style={styles.logoSection}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleLogoPickerOptions}
              onLongPress={logoUri ? handleRemoveLogo : undefined}
              style={styles.logoContainer}
              accessibilityLabel="Select or change business logo"
            >
              <View style={styles.logoCircle}>
                {logoUri ? (
                  <Image
                    source={{ uri: logoUri }}
                    style={styles.logoImage}
                    resizeMode="cover"
                  />
                ) : name.trim() ? (
                  <Text style={styles.logoInitials}>
                    {name.substring(0, 2).toUpperCase()}
                  </Text>
                ) : (
                  <Store size={36} color={Colors.primary} />
                )}
              </View>
              <View style={styles.cameraPill}>
                <Camera size={14} color={Colors.white} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleLogoPickerOptions}
              style={styles.logoHintTouchable}
            >
              <Text style={styles.logoHint}>
                {logoUri
                  ? 'Tap to change logo • Tap to remove'
                  : 'Tap to add business logo'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Business Details Form */}
          <Card style={styles.formCard}>
            <Input
              label="Business / Shop Name"
              placeholder="e.g. Zen Hardware Store"
              value={name}
              onChangeText={setName}
              required
              leftIcon={<Building size={18} color={Colors.slate400} />}
            />

            <Input
              label="Phone Number"
              placeholder="e.g. +1 555-0199"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              leftIcon={<Phone size={18} color={Colors.slate400} />}
            />

            <Input
              label="Business Email"
              placeholder="e.g. billing@zenstore.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon={<Mail size={18} color={Colors.slate400} />}
            />

            <Input
              label="Shop / Office Address"
              placeholder="Full address for invoice header"
              value={address}
              onChangeText={setAddress}
              multiline
              numberOfLines={2}
              leftIcon={<MapPin size={18} color={Colors.slate400} />}
            />

            <Input
              label="Tax ID / GST / VAT Number"
              placeholder="e.g. GSTIN123456789"
              value={taxNumber}
              onChangeText={setTaxNumber}
              autoCapitalize="characters"
              leftIcon={<FileText size={18} color={Colors.slate400} />}
            />

            <Input
              label="Default Payment Terms"
              placeholder="e.g. Due upon receipt / Net 15"
              value={defaultPaymentTerms}
              onChangeText={setDefaultPaymentTerms}
            />

            <Input
              label="Default Invoice Footer Notes"
              placeholder="e.g. Thank you for shopping with us!"
              value={defaultNotes}
              onChangeText={setDefaultNotes}
              multiline
              numberOfLines={2}
            />
          </Card>
        </ScrollView>

        <BottomActionBar>
          <Button
            title="Save Business Profile"
            onPress={handleSaveProfile}
            loading={loading}
            size="lg"
            fullWidth
            leftIcon={<Check size={18} color={Colors.white} />}
          />
        </BottomActionBar>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing['4xl'],
  },
  logoSection: {
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  logoContainer: {
    position: 'relative',
  },
  logoCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primaryBorder,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 42,
  },
  logoInitials: {
    fontSize: Typography.sizes.pageTitleLg,
    fontWeight: Typography.weights.heavy,
    color: Colors.primary,
  },
  cameraPill: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    ...Shadows.sm,
  },
  logoHintTouchable: {
    marginTop: Spacing.xs + 2,
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
  },
  logoHint: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.medium,
    color: Colors.slate600,
  },
  formCard: {
    padding: Spacing.md,
    marginTop: Spacing.xs,
  },
});
