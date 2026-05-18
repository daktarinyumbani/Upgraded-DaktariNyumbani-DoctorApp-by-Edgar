import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import {Container} from '../../components/Container';
import Button from '../../components/Button';
import TextView from '../../components/TextView';
import {sendOTP} from '../services/otpService';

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
  success: '#16A34A',
  error: '#DC2626',
  errorBg: '#FFF1F2',
};

const Verify = ({route, navigation}: any) => {
  const params = route?.params || {};

  const routePhone = String(params?.phone || '');
  const routeOtp = params?.otp ? String(params.otp) : '';
  const nextPage = String(params?.nextPage || 'PasswordReset');

  const [code, setCode] = useState('');
  const [currentOtp, setCurrentOtp] = useState(routeOtp);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'error' | 'success'>('error');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [cooldown, setCooldown] = useState(30);

  const normalizePhoneForDb = useCallback((raw: string) => {
    let cleaned = raw.replace(/[^\d]/g, '');

    if (!cleaned) {
      return '';
    }

    if (cleaned.startsWith('2550')) {
      cleaned = '255' + cleaned.substring(4);
    }

    if (cleaned.startsWith('0')) {
      cleaned = '255' + cleaned.substring(1);
    }

    if (!cleaned.startsWith('255')) {
      cleaned = '255' + cleaned;
    }

    return cleaned;
  }, []);

  const phoneForDb = useMemo(() => {
    return normalizePhoneForDb(routePhone);
  }, [normalizePhoneForDb, routePhone]);

  const phoneForSms = useMemo(() => {
    return phoneForDb ? `+${phoneForDb}` : '';
  }, [phoneForDb]);

  const maskedPhone = useMemo(() => {
    if (!phoneForSms) {
      return 'your phone number';
    }

    const firstPart = phoneForSms.slice(0, 4);
    const lastThree = phoneForSms.slice(-3);

    return `${firstPart} *** *** ${lastThree}`;
  }, [phoneForSms]);

  const isBusy = verifyLoading || resendLoading;

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setCooldown(value => (value > 0 ? value - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldown]);

  const showMessage = useCallback(
    (text: string, type: 'error' | 'success' = 'error') => {
      setMessage(text);
      setMessageType(type);
    },
    [],
  );

  const getErrorMessage = useCallback((error: any) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Unable to process your request right now. Please try again later.'
    );
  }, []);

  const handleVerify = useCallback(() => {
    if (isBusy) {
      return;
    }

    const enteredCode = code.replace(/\D/g, '').trim();

    if (!enteredCode) {
      showMessage('Please enter the verification code.');
      return;
    }

    if (enteredCode.length < 4) {
      showMessage('Please enter a valid verification code.');
      return;
    }

    if (!currentOtp) {
      showMessage(
        'Verification code is missing. Please resend the code and try again.',
      );
      return;
    }

    try {
      setVerifyLoading(true);

      if (String(enteredCode) !== String(currentOtp)) {
        showMessage('Incorrect verification code. Please check and try again.');
        return;
      }

      showMessage('Verification successful.', 'success');

      navigation.navigate(nextPage || 'PasswordReset', {
        phone: phoneForDb,
        verificationCode: enteredCode,
      });
    } finally {
      setVerifyLoading(false);
    }
  }, [
    code,
    currentOtp,
    isBusy,
    navigation,
    nextPage,
    phoneForDb,
    showMessage,
  ]);

  const handleResendOtp = useCallback(async () => {
    if (isBusy || cooldown > 0) {
      return;
    }

    if (!phoneForSms) {
      showMessage('Phone number is missing. Please go back and try again.');
      return;
    }

    try {
      setResendLoading(true);
      showMessage('');

      const otpResponse = await sendOTP(phoneForSms);

      console.log('PASSWORD RESET VERIFY RESEND OTP RESPONSE:', otpResponse);

      if (!otpResponse?.success) {
        Alert.alert(
          'Verification Failed',
          (otpResponse as any)?.message ||
            (otpResponse as any)?.error ||
            'We could not send the verification code right now. Please try again.',
        );
        return;
      }

      if (!otpResponse?.otp) {
        Alert.alert(
          'OTP Missing',
          'A new code may have been sent, but the OTP was not returned for local verification.',
        );
        return;
      }

      setCurrentOtp(String(otpResponse.otp));
      setCode('');
      setCooldown(30);
      showMessage('A new verification code has been sent.', 'success');
    } catch (error: any) {
      console.log('PASSWORD RESET VERIFY RESEND ERROR:', {
        message: error?.message,
        status: error?.response?.status,
        data: error?.response?.data,
      });

      Alert.alert('Request Failed', getErrorMessage(error));
    } finally {
      setResendLoading(false);
    }
  }, [cooldown, getErrorMessage, isBusy, phoneForSms, showMessage]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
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
                    Verify Code
                  </TextView>

                  <TextView
                    fontSize={13}
                    color="#DCE8FF"
                    align="center"
                    style={styles.heroSubtitle}>
                    Enter the password reset code sent to {maskedPhone}.
                  </TextView>
                </View>
              </View>

              <View style={styles.formCard}>
                {!!message ? (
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
                      {message}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.fieldGroup}>
                  <TextView
                    fontSize={15}
                    color={palette.textDark}
                    type="semiBold"
                    style={styles.label}>
                    Verification Code
                  </TextView>

                  <TextView
                    fontSize={12}
                    color={palette.textMuted}
                    style={styles.helperText}>
                    Enter the 6-digit SMS code to continue resetting your
                    password.
                  </TextView>

                  <TextInput
                    value={code}
                    editable={!isBusy}
                    onChangeText={text => {
                      setCode(text.replace(/\D/g, ''));
                      if (message) {
                        setMessage('');
                      }
                    }}
                    placeholder="Enter OTP"
                    placeholderTextColor="#94A3B8"
                    keyboardType="number-pad"
                    maxLength={6}
                    style={styles.codeInput}
                  />
                </View>

                <View style={styles.buttonWrap}>
                  <Button
                    loading={verifyLoading}
                    onPress={handleVerify}
                    title={verifyLoading ? 'Verifying...' : 'Verify Code'}
                  />
                </View>

                <TouchableOpacity
                  disabled={isBusy || cooldown > 0}
                  onPress={handleResendOtp}
                  activeOpacity={0.75}
                  style={[
                    styles.resendButton,
                    (isBusy || cooldown > 0) && styles.disabledButton,
                  ]}>
                  {resendLoading ? (
                    <View style={styles.resendLoadingRow}>
                      <ActivityIndicator
                        size="small"
                        color={palette.primaryBlue}
                      />
                      <Text style={styles.resendText}>Resending...</Text>
                    </View>
                  ) : (
                    <Text style={styles.resendText}>
                      {cooldown > 0
                        ? `Resend code in ${cooldown}s`
                        : 'Resend OTP'}
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={isBusy}
                  onPress={() => navigation.navigate('Login')}
                  activeOpacity={0.75}
                  style={styles.bottomLink}>
                  <Text style={styles.bottomText}>
                    Already remember your password?{' '}
                    <Text style={styles.bottomLinkText}>Login</Text>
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
  scrollView: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: palette.background,
    paddingBottom: 34,
  },
  pageContent: {
    flexGrow: 1,
    paddingTop: 10,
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
    paddingVertical: 26,
    paddingHorizontal: 22,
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
    width: '90%',
    maxWidth: 380,
    alignSelf: 'center',
    marginTop: 22,
    backgroundColor: palette.white,
    borderRadius: 28,
    paddingTop: 24,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 7,
    },
    elevation: 4,
  },
  statusCard: {
    backgroundColor: palette.errorBg,
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  successCard: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  statusText: {
    color: palette.error,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 18,
  },
  successText: {
    color: palette.success,
  },
  fieldGroup: {
    marginBottom: 20,
  },
  label: {
    marginTop: 2,
    marginBottom: 5,
  },
  helperText: {
    marginBottom: 12,
    lineHeight: 18,
  },
  codeInput: {
    width: '100%',
    height: 60,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: palette.inputBorder,
    backgroundColor: palette.white,
    paddingHorizontal: 18,
    fontSize: 18,
    color: palette.textDark,
    letterSpacing: 3,
    fontWeight: '800',
  },
  buttonWrap: {
    marginTop: 4,
  },
  resendButton: {
    marginTop: 18,
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  disabledButton: {
    opacity: 0.65,
  },
  resendLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendText: {
    color: palette.primaryBlue,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
    marginLeft: 6,
  },
  bottomLink: {
    marginTop: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  bottomText: {
    fontSize: 14,
    color: palette.textMuted,
    textAlign: 'center',
  },
  bottomLinkText: {
    color: palette.primaryOrange,
    fontWeight: '800',
  },
});

export default Verify;