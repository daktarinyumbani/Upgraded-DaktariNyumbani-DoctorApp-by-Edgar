import React, {useEffect, useRef, useState} from 'react';
import {
  SafeAreaView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';

import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import {colors} from '../../utils/colors';
import {globalStyles} from '../../style/global';
import {sendOTP} from '../services/otpService';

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

  const handleChange = (text: string, index: number) => {
    if (text.length > 1) {
      return;
    }

    const updated = [...code];
    updated[index] = text;
    setCode(updated);

    if (text && index < code.length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleVerify = () => {
    const userCode = code.join('');

    if (userCode.length !== 6) {
      Alert.alert('Invalid Code', 'Please enter all 6 digits.');
      return;
    }

    if (userCode !== generatedOtp) {
      Alert.alert('Incorrect Code', 'The code you entered is not correct.');
      return;
    }

    navigation.navigate(nextPage, {phone});
  };

  const handleResend = async () => {
    if (timer > 0) {
      return;
    }

    setLoading(true);

    try {
      const res = await sendOTP(phone);

      if (!res.success) {
        Alert.alert('Failed', 'Unable to resend code. Try again later.');
        return;
      }

      setGeneratedOtp(res.otp);
      setTimer(60);

      Alert.alert(
        'New Code Sent',
        'Check your SMS for the new verification code.',
      );
    } catch (error) {
      Alert.alert('Failed', 'Unable to resend code. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Container>
        <View style={[globalStyles.centerView, globalStyles.marginTop20]}>
          <Text style={globalStyles.largeHeading}>Verify Code</Text>
        </View>

        <View style={[globalStyles.centerView, globalStyles.marginTop20]}>
          <Text style={styles.infoText}>Enter the 6-digit code sent to:</Text>
          <Text style={styles.phoneText}>+{phone}</Text>
        </View>

        <View style={styles.otpContainer}>
          {code.map((digit, index) => (
            <TextInput
              key={index}
              ref={ref => {
                inputs.current[index] = ref;
              }}
              value={digit}
              onChangeText={text => handleChange(text, index)}
              keyboardType="number-pad"
              maxLength={1}
              style={styles.otpInput}
            />
          ))}
        </View>

        <BasicView style={globalStyles.marginTop30}>
          <Button title="Verify" onPress={handleVerify} />
        </BasicView>

        <View style={[globalStyles.centerView, globalStyles.marginTop20]}>
          {timer > 0 ? (
            <Text style={styles.resendTimerText}>Resend code in {timer}s</Text>
          ) : (
            <TouchableOpacity onPress={handleResend} disabled={loading}>
              <Text
                style={[
                  styles.resendButtonText,
                  loading && styles.resendButtonTextDisabled,
                ]}>
                Resend Code
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Container>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  infoText: {
    fontSize: 16,
    color: colors.darkGrey,
  },
  phoneText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 40,
    paddingHorizontal: 20,
  },
  otpInput: {
    width: 50,
    height: 55,
    borderWidth: 1,
    borderColor: colors.alsoGrey,
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 20,
  },
  resendTimerText: {
    color: colors.darkGrey,
  },
  resendButtonText: {
    color: colors.alsoGrey,
    fontWeight: 'bold',
  },
  resendButtonTextDisabled: {
    color: colors.lightGrey,
  },
});

export default VerifyScreen;