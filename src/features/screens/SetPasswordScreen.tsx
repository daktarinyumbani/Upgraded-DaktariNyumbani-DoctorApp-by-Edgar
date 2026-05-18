import React, {useState, useCallback, useMemo} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Alert,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {Feather as Icon} from '@react-native-vector-icons/feather';

import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import TextView from '../../components/TextView';
import {setPassword} from './authService';
import {useTogglePasswordVisibility} from '../../hooks/useTogglePasswordVisibility';

const palette = {
  primaryBlue: '#1D4ED8',
  deepBlue: '#163EAA',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  deepOrange: '#EA580C',
  lightOrange: '#FFF1E8',
  softOrange: '#FFF7F2',
  white: '#FFFFFF',
  background: '#F7FAFF',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
};

const normalizePhoneForApi = (value?: string | number | null) => {
  if (value === undefined || value === null) {
    return '';
  }

  let phoneNumber = String(value).trim();

  // Remove spaces, dashes and brackets
  phoneNumber = phoneNumber.replace(/[\s\-()]/g, '');

  // Remove plus sign: +255712345678 -> 255712345678
  if (phoneNumber.startsWith('+')) {
    phoneNumber = phoneNumber.substring(1);
  }

  // Convert 0712345678 -> 255712345678
  if (phoneNumber.startsWith('0') && phoneNumber.length === 10) {
    phoneNumber = `255${phoneNumber.substring(1)}`;
  }

  // Convert 712345678 -> 255712345678
  if (!phoneNumber.startsWith('255') && phoneNumber.length === 9) {
    phoneNumber = `255${phoneNumber}`;
  }

  return phoneNumber;
};

const SetPasswordScreen = ({route, navigation}: any) => {
  const routePhone = route?.params?.phone;

  const normalizedPhone = useMemo(() => {
    return normalizePhoneForApi(routePhone);
  }, [routePhone]);

  const [password, setPasswordValue] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    passwordVisibility: passwordHidden,
    rightIcon: passwordIcon,
    handlePasswordVisibility: togglePasswordVisibility,
  } = useTogglePasswordVisibility();

  const {
    passwordVisibility: confirmPasswordHidden,
    rightIcon: confirmPasswordIcon,
    handlePasswordVisibility: toggleConfirmPasswordVisibility,
  } = useTogglePasswordVisibility();

  const handleSetPassword = useCallback(async () => {
    if (!normalizedPhone) {
      Alert.alert(
        'Missing Phone Number',
        'Phone number was not found. Please restart the first time user verification process.',
        [
          {
            text: 'OK',
            onPress: () => navigation.replace('FirstTimeUser'),
          },
        ],
      );
      return;
    }

    if (!password.trim() || !confirmPassword.trim()) {
      Alert.alert('Missing Fields', 'Please fill in both password fields.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'The passwords you entered do not match.');
      return;
    }

    try {
      setLoading(true);

      console.log('SET PASSWORD PHONE SENT:', normalizedPhone);

      const response = await setPassword({
        phone: normalizedPhone,
        password,
        password_confirmation: confirmPassword,
      });

      if (response.success === false) {
        Alert.alert('Error', response.message || 'Failed to set password.');
        return;
      }

      Alert.alert(
        'Success',
        response.message || 'Password created successfully.',
        [
          {
            text: 'Continue',
            onPress: () => navigation.replace('Login'),
          },
        ],
      );
    } catch (err) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [normalizedPhone, password, confirmPassword, navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}>
        <Container>
          <View style={styles.heroCard}>
            <TextView fontSize={14} color="#DCE8FF" align="center">
              Security Setup
            </TextView>

            <TextView
              type="semiBold"
              fontSize={27}
              color={palette.white}
              align="center">
              Set Password
            </TextView>

            <TextView fontSize={13} color="#DCE8FF" align="center">
              Create a secure password for your account
            </TextView>
          </View>

          <View style={styles.formCard}>
            <View style={styles.phoneInfoCard}>
              <TextView fontSize={13} color={palette.textMuted} align="center">
                Account phone number
              </TextView>

              <TextView
                fontSize={17}
                type="semiBold"
                color={palette.textDark}
                align="center"
                style={styles.phoneText}>
                {normalizedPhone || 'Phone number not found'}
              </TextView>
            </View>

            <BasicView>
              <TextView
                fontSize={14}
                type="semiBold"
                color={palette.textDark}
                style={styles.label}>
                New Password
              </TextView>

              <TextView
                fontSize={12}
                color={palette.textMuted}
                style={styles.helperText}>
                Use at least 6 characters for a stronger password
              </TextView>

              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.inputField}
                  placeholder="Enter new password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={passwordHidden}
                  value={password}
                  onChangeText={setPasswordValue}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                />

                <TouchableOpacity
                  onPress={togglePasswordVisibility}
                  style={styles.eyeButton}
                  activeOpacity={0.7}>
                  <Icon
                    name={passwordIcon as any}
                    size={20}
                    color={palette.primaryBlue}
                  />
                </TouchableOpacity>
              </View>
            </BasicView>

            <BasicView>
              <TextView
                fontSize={14}
                type="semiBold"
                color={palette.textDark}
                style={styles.label}>
                Confirm Password
              </TextView>

              <TextView
                fontSize={12}
                color={palette.textMuted}
                style={styles.helperText}>
                Re-enter your password to confirm it
              </TextView>

              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.inputField}
                  placeholder="Confirm password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={confirmPasswordHidden}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                />

                <TouchableOpacity
                  onPress={toggleConfirmPasswordVisibility}
                  style={styles.eyeButton}
                  activeOpacity={0.7}>
                  <Icon
                    name={confirmPasswordIcon as any}
                    size={20}
                    color={palette.primaryBlue}
                  />
                </TouchableOpacity>
              </View>
            </BasicView>

            <View style={styles.tipCard}>
              <TextView type="semiBold" fontSize={13} color={palette.textDark}>
                Password tip
              </TextView>

              <TextView fontSize={12} color={palette.textMuted} style={styles.tipText}>
                Choose a password that is easy for you to remember but difficult for others to guess.
              </TextView>
            </View>

            <BasicView style={styles.buttonWrap}>
              <Button
                title="Set Password"
                loading={loading}
                onPress={handleSetPassword}
              />
            </BasicView>
          </View>
        </Container>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: palette.background,
    paddingBottom: 28,
  },
  heroCard: {
    marginTop: 16,
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  formCard: {
    marginTop: 20,
    backgroundColor: palette.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  phoneInfoCard: {
    backgroundColor: palette.softBlue,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E9F0FA',
    marginBottom: 18,
  },
  phoneText: {
    marginTop: 4,
  },
  label: {
    marginTop: 8,
  },
  helperText: {
    marginTop: 4,
    marginBottom: 10,
    lineHeight: 18,
  },
  inputContainer: {
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: palette.white,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  inputField: {
    flex: 1,
    color: palette.textDark,
    fontSize: 16,
    paddingVertical: 14,
  },
  eyeButton: {
    paddingLeft: 10,
    paddingVertical: 6,
  },
  tipCard: {
    marginTop: 20,
    backgroundColor: palette.softOrange,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FFE4D1',
  },
  tipText: {
    marginTop: 6,
    lineHeight: 18,
  },
  buttonWrap: {
    marginTop: 24,
  },
});

export default SetPasswordScreen;