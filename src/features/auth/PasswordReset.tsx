import React, {useMemo, useState, useCallback} from 'react';
import {
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  View,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Text,
  Image,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';

import {Feather as Icon} from '@react-native-vector-icons/feather';
import type {FeatherIconName} from '@react-native-vector-icons/feather';

import {useTogglePasswordVisibility} from '../../hooks/useTogglePasswordVisibility';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import TextView from '../../components/TextView';
import {API_URL} from '../../utils/config';

const RESET_PASSWORD_ENDPOINT = `${API_URL}/auth/reset-password`;

const palette = {
  primaryBlue: '#1D4ED8',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  white: '#FFFFFF',
  background: '#F7FAFF',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  inputBorder: '#D9E5F4',
  errorBg: '#FFF1F2',
  errorText: '#DC2626',
  successBg: '#F0FDF4',
  successText: '#16A34A',
};

const PasswordResetScreen = ({route, navigation}: any) => {
  const routeParams = route?.params || {};

  const phone = useMemo(() => {
    return String(routeParams?.phone || '').replace(/\D/g, '');
  }, [routeParams?.phone]);

  const verificationCode = useMemo(() => {
    return String(
      routeParams?.verificationCode ||
        routeParams?.code ||
        routeParams?.otp ||
        '',
    ).trim();
  }, [routeParams?.verificationCode, routeParams?.code, routeParams?.otp]);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localMessage, setLocalMessage] = useState('');
  const [messageType, setMessageType] = useState<'error' | 'success'>('error');
  const [loading, setLoading] = useState(false);

  const {
    passwordVisibility,
    rightIcon,
    handlePasswordVisibility,
  } = useTogglePasswordVisibility();

  const {
    passwordVisibility: confirmPasswordVisibility,
    rightIcon: confirmRightIcon,
    handlePasswordVisibility: handleConfirmPasswordVisibility,
  } = useTogglePasswordVisibility();

  const maskedPhone = useMemo(() => {
    if (!phone) {
      return 'Unknown phone';
    }

    if (phone.length <= 6) {
      return phone;
    }

    return `${phone.slice(0, 5)} *** ${phone.slice(-3)}`;
  }, [phone]);

  const showMessage = useCallback(
    (message: string, type: 'error' | 'success' = 'error') => {
      setLocalMessage(message);
      setMessageType(type);
    },
    [],
  );

  const getErrorMessage = useCallback((error: any) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.response?.data?.errors?.password?.[0] ||
      error?.response?.data?.errors?.phone?.[0] ||
      error?.response?.data?.errors?.code?.[0] ||
      error?.message ||
      'Unable to reset password right now. Please try again.'
    );
  }, []);

  const isSuccessResponse = useCallback((data: any) => {
    return (
      data?.status === true ||
      data?.success === true ||
      data?.message?.toLowerCase?.().includes('success')
    );
  }, []);

  const validateForm = useCallback(() => {
    setLocalMessage('');

    if (!phone) {
      showMessage('Phone number was not found for this reset request.');
      return false;
    }

    if (!verificationCode) {
      showMessage(
        'Verification session is missing. Please go back and verify your OTP again.',
      );
      return false;
    }

    if (!password.trim()) {
      showMessage('Please enter your new password.');
      return false;
    }

    if (!confirmPassword.trim()) {
      showMessage('Please confirm your new password.');
      return false;
    }

    if (password.length < 8) {
      showMessage('Password must be at least 8 characters long.');
      return false;
    }

    if (password !== confirmPassword) {
      showMessage('The passwords do not match.');
      return false;
    }

    return true;
  }, [phone, verificationCode, password, confirmPassword, showMessage]);

  const handleSubmit = useCallback(async () => {
    if (loading) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setLocalMessage('');

      const payload = {
        phone,
        code: verificationCode,
        otp: verificationCode,
        password,
        password_confirmation: confirmPassword,
      };

      console.log('RESET PASSWORD REQUEST:', {
        endpoint: RESET_PASSWORD_ENDPOINT,
        phone,
        hasCode: !!verificationCode,
        passwordLength: password.length,
      });

      const response = await axios.post(RESET_PASSWORD_ENDPOINT, payload, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      });

      console.log('RESET PASSWORD RESPONSE:', response.data);

      if (!isSuccessResponse(response.data)) {
        showMessage(
          response?.data?.message ||
            response?.data?.error ||
            'Unable to reset password. Please try again.',
        );
        return;
      }

      showMessage(
        response?.data?.message || 'Your password has been reset successfully.',
        'success',
      );

      Alert.alert(
        'Password Reset Successful',
        response?.data?.message || 'Your password has been reset successfully.',
        [
          {
            text: 'Continue to Login',
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [{name: 'Login'}],
              });
            },
          },
        ],
      );
    } catch (error: any) {
      console.log('RESET PASSWORD ERROR:', {
        message: error?.message,
        status: error?.response?.status,
        data: error?.response?.data,
      });

      showMessage(getErrorMessage(error));
      Alert.alert('Reset Failed', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [
    loading,
    validateForm,
    phone,
    verificationCode,
    password,
    confirmPassword,
    isSuccessResponse,
    showMessage,
    getErrorMessage,
    navigation,
  ]);

  const handleGoBackToVerify = useCallback(() => {
    navigation.navigate('Verify', {
      phone,
      nextPage: 'PasswordReset',
    });
  }, [navigation, phone]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          <Container>
            <View style={styles.pageContent}>
              <View style={styles.headerSection}>
                <View style={styles.logoCard}>
                  <Image
                    source={require('./../../../assets/images/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                  />
                </View>

                <View style={styles.heroCard}>
                  <View style={styles.badge}>
                    <TextView
                      fontSize={12}
                      color={palette.primaryBlue}
                      type="semiBold">
                      Password Recovery
                    </TextView>
                  </View>

                  <TextView
                    type="semiBold"
                    fontSize={26}
                    color={palette.white}
                    align="center"
                    style={styles.heroTitle}>
                    Reset Password
                  </TextView>

                  <TextView
                    fontSize={13}
                    color="#DCE8FF"
                    align="center"
                    style={styles.heroSubtitle}>
                    Create a new secure password to regain access to your
                    account.
                  </TextView>
                </View>
              </View>

              <View style={styles.formCard}>
                {!!localMessage ? (
                  <View
                    style={[
                      styles.statusCard,
                      messageType === 'success' && styles.successCard,
                    ]}>
                    <Text
                      style={[
                        styles.statusText,
                        messageType === 'success' && styles.successText,
                      ]}>
                      {localMessage}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.infoCard}>
                  <TextView fontSize={13} color={palette.textMuted} align="center">
                    Resetting password for
                  </TextView>

                  <TextView
                    fontSize={17}
                    type="semiBold"
                    color={palette.textDark}
                    align="center"
                    style={styles.phoneText}>
                    {maskedPhone}
                  </TextView>
                </View>

                {!verificationCode ? (
                  <TouchableOpacity
                    onPress={handleGoBackToVerify}
                    activeOpacity={0.75}
                    style={styles.warningBox}>
                    <Text style={styles.warningText}>
                      Verification code is missing. Tap here to verify OTP again.
                    </Text>
                  </TouchableOpacity>
                ) : null}

                <BasicView style={styles.fieldBlock}>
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
                    Use at least 8 characters.
                  </TextView>

                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputField}
                      secureTextEntry={passwordVisibility}
                      placeholder="Enter new password"
                      placeholderTextColor="#94A3B8"
                      value={password}
                      editable={!loading}
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="newPassword"
                      onChangeText={text => {
                        setPassword(text);
                        if (localMessage) {
                          setLocalMessage('');
                        }
                      }}
                    />

                    <TouchableOpacity
                      disabled={loading}
                      onPress={handlePasswordVisibility}
                      activeOpacity={0.75}
                      style={styles.eyeButton}>
                      <Icon
                        name={rightIcon as FeatherIconName}
                        size={20}
                        color={palette.primaryBlue}
                      />
                    </TouchableOpacity>
                  </View>
                </BasicView>

                <BasicView style={styles.fieldBlock}>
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
                    Re-enter the same password.
                  </TextView>

                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputField}
                      secureTextEntry={confirmPasswordVisibility}
                      placeholder="Confirm new password"
                      placeholderTextColor="#94A3B8"
                      value={confirmPassword}
                      editable={!loading}
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="newPassword"
                      onChangeText={text => {
                        setConfirmPassword(text);
                        if (localMessage) {
                          setLocalMessage('');
                        }
                      }}
                    />

                    <TouchableOpacity
                      disabled={loading}
                      onPress={handleConfirmPasswordVisibility}
                      activeOpacity={0.75}
                      style={styles.eyeButton}>
                      <Icon
                        name={confirmRightIcon as FeatherIconName}
                        size={20}
                        color={palette.primaryBlue}
                      />
                    </TouchableOpacity>
                  </View>
                </BasicView>

                <BasicView style={styles.buttonWrap}>
                  <Button
                    loading={loading}
                    onPress={handleSubmit}
                    title={loading ? 'Resetting Password...' : 'Reset Password'}
                  />

                  {loading ? (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator
                        size="small"
                        color={palette.primaryBlue}
                      />
                      <TextView
                        fontSize={12}
                        color={palette.textMuted}
                        style={styles.loadingText}>
                        Please wait while we update your password...
                      </TextView>
                    </View>
                  ) : null}
                </BasicView>

                <TouchableOpacity
                  disabled={loading}
                  onPress={() => navigation.navigate('Login')}
                  activeOpacity={0.75}
                  style={styles.bottomLink}>
                  <Text style={styles.bottomText}>
                    Back to <Text style={styles.bottomLinkText}>Login</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Container>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: palette.background,
    paddingBottom: 44,
  },
  pageContent: {
    flexGrow: 1,
    paddingTop: 12,
    paddingHorizontal: 4,
  },
  headerSection: {
    alignItems: 'center',
  },
  logoCard: {
    width: 124,
    height: 124,
    alignSelf: 'center',
    borderRadius: 34,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 3,
  },
  logo: {
    width: 102,
    height: 102,
  },
  heroCard: {
    width: '92%',
    maxWidth: 390,
    alignSelf: 'center',
    backgroundColor: palette.primaryBlue,
    borderRadius: 28,
    paddingVertical: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 7,
    },
    elevation: 6,
  },
  badge: {
    backgroundColor: palette.lightBlue,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 12,
  },
  heroTitle: {
    marginBottom: 8,
  },
  heroSubtitle: {
    lineHeight: 20,
    maxWidth: 300,
  },

  formCard: {
    width: '92%',
    maxWidth: 390,
    alignSelf: 'center',
    marginTop: 24,
    backgroundColor: palette.white,
    borderRadius: 30,
    paddingTop: 30,
    paddingBottom: 30,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 5,
  },
  statusCard: {
    backgroundColor: palette.errorBg,
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 18,
    paddingVertical: 13,
    paddingHorizontal: 15,
    marginBottom: 18,
  },
  successCard: {
    backgroundColor: palette.successBg,
    borderColor: '#BBF7D0',
  },
  statusText: {
    color: palette.errorText,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 18,
  },
  successText: {
    color: palette.successText,
  },
  infoCard: {
    backgroundColor: palette.softBlue,
    borderRadius: 20,
    paddingVertical: 17,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E9F0FA',
    marginBottom: 22,
  },
  phoneText: {
    marginTop: 4,
  },
  warningBox: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 18,
    paddingVertical: 13,
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  warningText: {
    color: palette.primaryOrange,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 18,
  },
  fieldBlock: {
    marginBottom: 18,
  },
  label: {
    marginTop: 2,
    marginBottom: 6,
  },
  helperText: {
    marginBottom: 11,
    lineHeight: 18,
  },
  inputContainer: {
    minHeight: 62,
    borderRadius: 20,
    backgroundColor: palette.white,
    borderWidth: 1.5,
    borderColor: palette.inputBorder,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 10,
  },
  inputField: {
    flex: 1,
    color: palette.textDark,
    fontSize: 16,
    paddingVertical: 16,
  },
  eyeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonWrap: {
    marginTop: 10,
  },
  loadingRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginLeft: 8,
  },
  bottomLink: {
    marginTop: 26,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  bottomText: {
    fontSize: 14,
    color: palette.primaryBlue,
    textAlign: 'center',
  },
  bottomLinkText: {
    color: palette.primaryOrange,
    fontWeight: '800',
  },
});

export default PasswordResetScreen;