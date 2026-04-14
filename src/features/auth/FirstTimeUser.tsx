import React, {useRef, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  Text,
  View,
  Image,
  Alert,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import axios from 'axios';
import PhoneInput from 'react-native-phone-number-input';

import {globalStyles} from '../../style/global';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import {colors} from '../../utils/colors';
import {API_URL} from '../../utils/config';
import {sendOTP} from '../services/otpService';

const styles = StyleSheet.create({
  safeAreaView: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.white,
  },
  contentWrap: {
    flex: 1,
    backgroundColor: colors.white,
  },
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headingWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  skipWrap: {
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const FirstTimeUserScreen = ({navigation}: any) => {
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');

  const phoneInput = useRef<PhoneInput>(null);

  const formatPhone = (raw: string) => {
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

    return cleaned;
  };

  const handleGetStarted = async () => {
    if (!phone) {
      Alert.alert('Missing Number', 'Please enter your phone number first.');
      return;
    }

    const formattedPhone = formatPhone(phone);
    console.log('Formatted phone sent to backend:', formattedPhone);

    try {
      setLoading(true);

      const checkRes = await axios.post(
        `${API_URL}/auth/check-number`,
        {phone: formattedPhone},
        {headers: {Accept: 'application/json'}},
      );

      console.log('Check number response:', checkRes.data);

      if (!checkRes?.data?.exists) {
        Alert.alert(
          'Number Not Found',
          'This phone number is not registered. Please contact support.',
        );
        return;
      }

      console.log('Sending OTP to:', formattedPhone);
      const otpResponse = await sendOTP(formattedPhone);
      console.log('sendOTP response:', otpResponse);

      if (!otpResponse.success) {
        Alert.alert(
          'Error',
          'Failed to send verification code. Please try again.',
        );
        return;
      }

      Alert.alert(
        'Verification Sent',
        'Check your SMS for the verification code.',
      );

      navigation.navigate('VerifyScreen', {
        nextPage: 'SetPasswordScreen',
        phone: formattedPhone,
        otp: otpResponse.otp,
      });
    } catch (error: any) {
      console.log(
        'Error in handleGetStarted:',
        error?.response || error?.message,
      );
      Alert.alert('Error', 'Unable to process request. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeAreaView}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.contentWrap}>
          <Container>
            <View style={styles.logoWrap}>
              <Image
                source={require('./../../../assets/images/logo.png')}
                style={globalStyles.verticalLogo}
              />
            </View>

            <View style={styles.headingWrap}>
              <Text style={globalStyles.largeHeading}>First Time User</Text>
            </View>

            <BasicView style={globalStyles.marginTop30}>
              <Text style={globalStyles.inputFieldTitle}>Phone Number</Text>
              <PhoneInput
                ref={phoneInput}
                placeholder="700 111 222"
                defaultCode="TZ"
                layout="first"
                onChangeFormattedText={text => setPhone(text)}
                containerStyle={globalStyles.phoneInputContainer}
                textContainerStyle={globalStyles.phoneInputTextContainer}
                textInputStyle={globalStyles.phoneInputField}
              />
            </BasicView>

            <BasicView style={globalStyles.marginTop30}>
              <Button
                title="Send Verification Code"
                loading={loading}
                onPress={handleGetStarted}
              />
            </BasicView>

            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              style={styles.skipWrap}>
              <Text style={globalStyles.touchablePlainTextSecondary}>
                Skip and continue to Login
              </Text>
            </TouchableOpacity>
          </Container>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default FirstTimeUserScreen;