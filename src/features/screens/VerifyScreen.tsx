import React, {useEffect, useRef, useState, useCallback} from 'react';
import {
  SafeAreaView,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from 'react-native';

import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import TextView from '../../components/TextView';
import {sendOTP} from '../services/otpService';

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
  errorText: '#DC2626',
};

const VerifyScreen = ({route, navigation}: any) => {
  const {phone, nextPage, otp} = route.params;

  const [code, setCode] = useState<string[]>(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState<string>(otp);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);

  const inputs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (timer === 0) {
      return;
    }

    const interval = setInterval(() => {
      setTimer(prev => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = useCallback(
    (text: string, index: number) => {
      const cleanText = text.replace(/\D/g, '');

      if (cleanText.length > 1) {
        return;
      }

      const updated = [...code];
      updated[index] = cleanText;
      setCode(updated);

      if (cleanText && index < code.length - 1) {
        inputs.current[index + 1]?.focus();
      }
    },
    [code],
  );

  const handleKeyPress = useCallback(
    (
      e: NativeSyntheticEvent<TextInputKeyPressEventData>,
      index: number,
    ) => {
      if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
        inputs.current[index - 1]?.focus();
      }
    },
    [code],
  );

  const handleVerify = useCallback(() => {
    const userCode = code.join('');

    if (userCode.length !== 6) {
      Alert.alert('Invalid Code', 'Please enter the full 6-digit verification code.');
      return;
    }

    if (userCode !== generatedOtp) {
      Alert.alert('Incorrect Code', 'The verification code you entered is not correct.');
      return;
    }

    navigation.navigate(nextPage, {phone});
  }, [code, generatedOtp, navigation, nextPage, phone]);

  const handleResend = useCallback(async () => {
    if (timer > 0 || loading) {
      return;
    }

    setLoading(true);

    try {
      const res = await sendOTP(phone);

      if (!res.success) {
        Alert.alert('Failed', 'Unable to resend the code right now. Please try again later.');
        return;
      }

      setGeneratedOtp(res.otp);
      setCode(['', '', '', '', '', '']);
      setTimer(60);

      Alert.alert('Code Sent', 'A new verification code has been sent to your phone.');
      inputs.current[0]?.focus();
    } catch (error) {
      Alert.alert('Failed', 'Unable to resend the code right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [timer, loading, phone]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Container>
          <View style={styles.heroCard}>
            <TextView fontSize={14} color="#DCE8FF" align="center">
              Verification
            </TextView>
            <TextView type="semiBold" fontSize={27} color={palette.white} align="center">
              Verify Code
            </TextView>
            <TextView fontSize={13} color="#DCE8FF" align="center">
              Enter the 6-digit code sent to your phone number
            </TextView>
          </View>

          <View style={styles.formCard}>
            <View style={styles.phoneInfoCard}>
              <TextView fontSize={13} color={palette.textMuted} align="center">
                Verification code sent to
              </TextView>
              <TextView
                fontSize={18}
                type="semiBold"
                color={palette.textDark}
                align="center"
                style={styles.phoneText}>
                +{phone}
              </TextView>
            </View>

            <BasicView>
              <TextView
                fontSize={14}
                type="semiBold"
                color={palette.textDark}
                style={styles.label}>
                Enter Code
              </TextView>
              <TextView fontSize={12} color={palette.textMuted} style={styles.helperText}>
                Type the 6 digits exactly as received by SMS
              </TextView>

              <View style={styles.otpContainer}>
                {code.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={ref => {
                      inputs.current[index] = ref;
                    }}
                    value={digit}
                    onChangeText={text => handleChange(text, index)}
                    onKeyPress={e => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    style={[
                      styles.otpInput,
                      digit ? styles.otpInputFilled : undefined,
                    ]}
                    placeholderTextColor="#94A3B8"
                    autoFocus={index === 0}
                  />
                ))}
              </View>
            </BasicView>

            <BasicView style={styles.buttonWrap}>
              <Button title="Verify" onPress={handleVerify} />
            </BasicView>

            <View style={styles.resendSection}>
              {timer > 0 ? (
                <TextView fontSize={13} color={palette.textMuted} align="center">
                  Resend code in <TextView type="semiBold">{timer}s</TextView>
                </TextView>
              ) : (
                <TouchableOpacity onPress={handleResend} disabled={loading}>
                  <TextView
                    fontSize={14}
                    type="semiBold"
                    color={loading ? '#94A3B8' : palette.primaryOrange}
                    align="center">
                    {loading ? 'Resending...' : 'Resend Code'}
                  </TextView>
                </TouchableOpacity>
              )}
            </View>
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
    marginTop: 4,
  },
  helperText: {
    marginTop: 4,
    marginBottom: 14,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  otpInput: {
    flex: 1,
    height: 58,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    borderRadius: 16,
    textAlign: 'center',
    fontSize: 22,
    color: palette.textDark,
    backgroundColor: palette.white,
  },
  otpInputFilled: {
    borderColor: palette.primaryBlue,
    backgroundColor: '#F8FBFF',
  },
  buttonWrap: {
    marginTop: 26,
  },
  resendSection: {
    marginTop: 22,
    alignItems: 'center',
  },
});

export default VerifyScreen;