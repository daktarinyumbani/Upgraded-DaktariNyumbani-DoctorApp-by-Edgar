import React, {useCallback, useState} from 'react';
import {
  SafeAreaView,
  View,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
} from 'react-native';
import {CommonActions} from '@react-navigation/native';
import axios from 'axios';

import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import TextView from '../../components/TextView';
import {API_URL} from '../../utils/config';
import {sendOTP} from '../services/otpService';

const VERIFY_ROUTE_NAME = 'Verify';
const PASSWORD_RESET_ROUTE_NAME = 'PasswordReset';

const palette = {
  primaryBlue: '#1D4ED8',
  deepBlue: '#163EAA',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  deepOrange: '#EA580C',
  lightOrange: '#FFF1E8',
  white: '#FFFFFF',
  background: '#F7FAFF',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  inputBorder: '#D9E5F4',
  error: '#DC2626',
};

const ForgotPasswordScreen = ({navigation}: any) => {
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');

  const formatPhoneForDb = useCallback((raw: string) => {
    let cleaned = String(raw || '').replace(/[^\d]/g, '');

    if (!cleaned) {
      return '';
    }

    if (cleaned.startsWith('2550')) {
      cleaned = '255' + cleaned.substring(4);
    }

    if (cleaned.startsWith('255')) {
      return cleaned;
    }

    if (cleaned.startsWith('0')) {
      return '255' + cleaned.substring(1);
    }

    return '255' + cleaned;
  }, []);

  const formatPhoneForSms = useCallback((phoneForDb: string) => {
    return `+${phoneForDb}`;
  }, []);

  const isValidTanzaniaPhone = useCallback((value: string) => {
    return /^255\d{9}$/.test(value);
  }, []);

  const getErrorMessage = useCallback((error: any) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Unable to process your request right now. Please try again later.'
    );
  }, []);

  const getOtpFromResponse = useCallback((response: any) => {
    return (
      response?.otp ||
      response?.code ||
      response?.data?.otp ||
      response?.data?.code ||
      response?.verificationCode ||
      ''
    );
  }, []);

  const isOtpSuccess = useCallback((response: any) => {
    return (
      response?.success === true ||
      response?.status === true ||
      response?.data?.success === true ||
      response?.data?.status === true
    );
  }, []);

  const handlePhoneChange = useCallback((text: string) => {
    const digitsOnly = text.replace(/\D/g, '');

    /**
     * User may paste:
     * 0749752353
     * 749752353
     * 255749752353
     * +255749752353
     *
     * We keep the visible field simple and store only useful digits.
     */
    if (digitsOnly.startsWith('255')) {
      setPhone(digitsOnly.substring(3, 12));
      return;
    }

    if (digitsOnly.startsWith('0')) {
      setPhone(digitsOnly.substring(1, 10));
      return;
    }

    setPhone(digitsOnly.slice(0, 9));
  }, []);

  const navigateToVerify = useCallback(
    (params: {phone: string; otp: string; nextPage: string}) => {
      console.log('FORGOT PASSWORD NAVIGATING TO VERIFY:', {
        routeName: VERIFY_ROUTE_NAME,
        phone: params.phone,
        nextPage: params.nextPage,
      });

      navigation.dispatch(
        CommonActions.navigate({
          name: VERIFY_ROUTE_NAME,
          params,
        }),
      );
    },
    [navigation],
  );

  const handleForgotPassword = useCallback(async () => {
    if (loading) {
      return;
    }

    if (!phone?.trim()) {
      Alert.alert(
        'Phone Number Required',
        'Please enter your registered phone number to continue.',
      );
      return;
    }

    const phoneForDb = formatPhoneForDb(phone);

    if (!isValidTanzaniaPhone(phoneForDb)) {
      Alert.alert(
        'Invalid Phone Number',
        'Please enter a valid Tanzania mobile number, for example 749 752 353.',
      );
      return;
    }

    const phoneForSms = formatPhoneForSms(phoneForDb);

    try {
      setLoading(true);

      console.log('FORGOT PASSWORD PHONE:', {
        rawPhone: phone,
        phoneForDb,
        phoneForSms,
      });

      const checkRes = await axios.post(
        `${API_URL}/auth/check-first-time-number`,
        {
          phone: phoneForDb,
        },
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        },
      );

      console.log('FORGOT PASSWORD CHECK RESPONSE:', checkRes.data);

      if (!checkRes?.data?.exists) {
        Alert.alert(
          'Number Not Found',
          checkRes?.data?.message ||
            'This phone number is not registered. Please contact support for assistance.',
        );
        return;
      }

      const verifiedPhoneForDb = formatPhoneForDb(
        checkRes?.data?.phone || phoneForDb,
      );

      const verifiedPhoneForSms = formatPhoneForSms(verifiedPhoneForDb);

      const otpResponse = await sendOTP(verifiedPhoneForSms);

      console.log('FORGOT PASSWORD OTP RESPONSE:', otpResponse);

      if (!isOtpSuccess(otpResponse)) {
        Alert.alert(
          'Verification Failed',
          otpResponse?.message ||
            otpResponse?.error ||
            otpResponse?.data?.message ||
            otpResponse?.data?.error ||
            'We could not send the verification code right now. Please try again.',
        );
        return;
      }

      const receivedOtp = getOtpFromResponse(otpResponse);

      if (!receivedOtp) {
        Alert.alert(
          'OTP Missing',
          'Verification code was sent, but OTP was not returned for local verification. Please check otpService response.',
        );
        return;
      }

      navigateToVerify({
        phone: verifiedPhoneForDb,
        otp: String(receivedOtp),
        nextPage: PASSWORD_RESET_ROUTE_NAME,
      });
    } catch (error: any) {
      console.log('FORGOT PASSWORD ERROR:', {
        message: error?.message,
        status: error?.response?.status,
        data: error?.response?.data,
      });

      Alert.alert('Request Failed', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [
    phone,
    loading,
    formatPhoneForDb,
    formatPhoneForSms,
    isValidTanzaniaPhone,
    getErrorMessage,
    getOtpFromResponse,
    isOtpSuccess,
    navigateToVerify,
  ]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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
                    Account Recovery
                  </TextView>
                </View>

                <TextView
                  type="semiBold"
                  fontSize={26}
                  color={palette.white}
                  align="center"
                  style={styles.heroTitle}>
                  Forgot Password
                </TextView>

                <TextView
                  fontSize={13}
                  color="#DCE8FF"
                  align="center"
                  style={styles.heroSubtitle}>
                  Verify your registered phone number to reset your password
                  securely.
                </TextView>
              </View>
            </View>

            <View style={styles.formCard}>
              <BasicView>
                <TextView
                  fontSize={15}
                  color={palette.textDark}
                  type="semiBold"
                  style={styles.label}>
                  Registered Phone Number
                </TextView>

                <TextView
                  fontSize={12}
                  color={palette.textMuted}
                  style={styles.helperText}>
                  Enter the mobile number linked to your account.
                </TextView>

                <View style={styles.phoneInputWrapper}>
                  <View style={styles.countryCodeBox}>
                    <Text style={styles.countryCodeText}>+255</Text>
                  </View>

                  <TextInput
                    value={phone}
                    editable={!loading}
                    onChangeText={handlePhoneChange}
                    placeholder="749 752 353"
                    placeholderTextColor="#94A3B8"
                    keyboardType="phone-pad"
                    maxLength={9}
                    style={styles.phoneInputField}
                  />
                </View>

                <View style={styles.infoBox}>
                  <TextView fontSize={12} color={palette.textMuted}>
                    We will send a 6-digit password reset verification code by
                    SMS.
                  </TextView>
                </View>
              </BasicView>

              <BasicView style={styles.buttonWrap}>
                <Button
                  loading={loading}
                  onPress={handleForgotPassword}
                  title={
                    loading ? 'Sending Reset Code...' : 'Request Password Reset'
                  }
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
                      Please wait while we verify your number...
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
                  Already remember your password?{' '}
                  <Text style={styles.bottomLinkText}>Login</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Container>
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
  pageContent: {
    flex: 1,
    backgroundColor: palette.background,
    paddingTop: 12,
    paddingHorizontal: 4,
    paddingBottom: 42,
    justifyContent: 'center',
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

  label: {
    marginTop: 2,
    marginBottom: 6,
  },
  helperText: {
    marginBottom: 14,
    lineHeight: 18,
  },

  phoneInputWrapper: {
    width: '100%',
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.white,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: palette.inputBorder,
    overflow: 'hidden',
  },
  countryCodeBox: {
    height: '100%',
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.softBlue,
    borderRightWidth: 1,
    borderRightColor: palette.inputBorder,
  },
  countryCodeText: {
    color: palette.textDark,
    fontSize: 15,
    fontWeight: '800',
  },
  phoneInputField: {
    flex: 1,
    height: 60,
    paddingHorizontal: 16,
    color: palette.textDark,
    fontSize: 16,
    fontWeight: '700',
  },

  infoBox: {
    marginTop: 16,
    backgroundColor: palette.softBlue,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#DCEBFF',
  },

  buttonWrap: {
    marginTop: 28,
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
    color: palette.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomLinkText: {
    color: palette.primaryOrange,
    fontWeight: '800',
  },
});

export default ForgotPasswordScreen;