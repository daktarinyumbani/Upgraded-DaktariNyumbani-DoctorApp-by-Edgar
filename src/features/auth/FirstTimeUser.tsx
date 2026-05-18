import React, {useCallback, useRef, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Image,
  Alert,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import PhoneInput from 'react-native-phone-number-input';

import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import TextView from '../../components/TextView';
import {API_URL} from '../../utils/config';
import {sendOTP} from '../services/otpService';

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
  success: '#16A34A',
  error: '#DC2626',
};

const FirstTimeUser = ({navigation}: any) => {
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');

  const phoneInput = useRef<PhoneInput>(null);

  const formatPhone = useCallback((raw: string) => {
    let cleaned = raw.replace(/[^\d]/g, '');

    if (cleaned.startsWith('2550')) {
      cleaned = cleaned.replace('2550', '255');
    }

    if (cleaned.startsWith('0')) {
      cleaned = '255' + cleaned.substring(1);
    }

    if (!cleaned.startsWith('255')) {
      cleaned = '255' + cleaned;
    }

    return `+${cleaned}`;
  }, []);

  const isValidTanzaniaPhone = useCallback((value: string) => {
    /**
     * Accepts:
     * +255700111222
     * +255621111222
     * +255741111222
     *
     * Tanzania mobile numbers usually become:
     * +255 + 9 digits
     */
    return /^\+255\d{9}$/.test(value);
  }, []);

  const getErrorMessage = useCallback((error: any) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Unable to process your request right now. Please try again later.'
    );
  }, []);

  const handleGetStarted = useCallback(async () => {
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

    const formattedPhone = formatPhone(phone);

    if (!isValidTanzaniaPhone(formattedPhone)) {
      Alert.alert(
        'Invalid Phone Number',
        'Please enter a valid Tanzania mobile number, for example 700 111 222.',
      );
      return;
    }

    try {
      setLoading(true);

      console.log('FIRST TIME USER PHONE:', {
        rawPhone: phone,
        formattedPhone,
      });

      const checkRes = await axios.post(
        `${API_URL}/auth/check-first-time-number`,
        {phone: formattedPhone},
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        },
      );

      console.log('CHECK NUMBER RESPONSE:', checkRes.data);

      if (!checkRes?.data?.exists) {
        Alert.alert(
          'Number Not Found',
          'This phone number is not registered yet. Please contact support for assistance.',
        );
        return;
      }

      const otpResponse = await sendOTP(formattedPhone);

      console.log('OTP RESPONSE:', otpResponse);

      if (!otpResponse?.success) {
        Alert.alert(
          'Verification Failed',
          (otpResponse as any)?.message ||
            (otpResponse as any)?.error ||
            'We could not send the verification code right now. Please try again.',
        );
        return;
      }

      Alert.alert(
        'Verification Sent',
        'A verification code has been sent to your phone.',
      );

      navigation.navigate('VerifyScreen', {
        nextPage: 'SetPasswordScreen',
        phone: formattedPhone,

        /**
         * Testing only.
         * For production, do not pass OTP to frontend.
         * OTP should be saved and verified on backend.
         */
        otp: otpResponse.otp,
      });
    } catch (error: any) {
      console.log('FIRST TIME USER ERROR:', {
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
    formatPhone,
    isValidTanzaniaPhone,
    getErrorMessage,
    navigation,
  ]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Container>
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
                <TextView fontSize={12} color={palette.primaryBlue} type="semiBold">
                  Account Setup
                </TextView>
              </View>

              <TextView
                type="semiBold"
                fontSize={28}
                color={palette.white}
                align="center"
                style={styles.heroTitle}>
                First Time User
              </TextView>

              <TextView
                fontSize={13}
                color="#DCE8FF"
                align="center"
                style={styles.heroSubtitle}>
                Verify your registered phone number to create your password and
                continue securely.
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
                Enter the mobile number registered with your account.
              </TextView>

              <PhoneInput
                ref={phoneInput}
                placeholder="700 111 222"
                defaultCode="TZ"
                countryPickerProps={{countryCodes: ['TZ']}}
                layout="first"
                value={phone}
                onChangeFormattedText={text => setPhone(text)}
                withDarkTheme={false}
                withShadow={false}
                containerStyle={styles.phoneInputContainer}
                textContainerStyle={styles.phoneInputTextContainer}
                textInputStyle={styles.phoneInputField}
                codeTextStyle={styles.phoneCodeText}
                countryPickerButtonStyle={styles.countryButton}
                textInputProps={{
                  keyboardType: 'phone-pad',
                  placeholderTextColor: '#94A3B8',
                  editable: !loading,
                  maxLength: 15,
                }}
              />

              <View style={styles.infoBox}>
                <TextView fontSize={12} color={palette.textMuted}>
                  We will send a 6-digit verification code by SMS.
                </TextView>
              </View>
            </BasicView>

            <BasicView style={styles.buttonSection}>
              <Button
                title={loading ? 'Sending Code...' : 'Send Verification Code'}
                loading={loading}
                onPress={handleGetStarted}
              />

              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color={palette.primaryBlue} />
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
              style={styles.loginWrap}>
              <TextView fontSize={14} color={palette.textMuted} align="center">
                Already have an account?{' '}
                <TextView
                  fontSize={14}
                  color={palette.primaryOrange}
                  type="semiBold">
                  Go to Login
                </TextView>
              </TextView>
            </TouchableOpacity>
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
  scrollView: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: palette.background,
    paddingBottom: 32,
  },
  headerSection: {
    marginTop: 12,
  },
  logoCard: {
    width: 132,
    height: 132,
    alignSelf: 'center',
    borderRadius: 36,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  logo: {
    width: 108,
    height: 108,
  },
  heroCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 28,
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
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
    maxWidth: 310,
  },
  formCard: {
    marginTop: 22,
    backgroundColor: palette.white,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  label: {
    marginTop: 4,
  },
  helperText: {
    marginTop: 5,
    marginBottom: 12,
    lineHeight: 18,
  },
  phoneInputContainer: {
    width: '100%',
    height: 60,
    backgroundColor: palette.white,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    overflow: 'hidden',
  },
  phoneInputTextContainer: {
    backgroundColor: palette.white,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
    paddingVertical: 0,
  },
  phoneInputField: {
    color: palette.textDark,
    fontSize: 16,
    height: 58,
  },
  phoneCodeText: {
    color: palette.textDark,
    fontSize: 15,
  },
  countryButton: {
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
  infoBox: {
    marginTop: 14,
    backgroundColor: palette.softBlue,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#DCEBFF',
  },
  buttonSection: {
    marginTop: 24,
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
  loginWrap: {
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default FirstTimeUser;