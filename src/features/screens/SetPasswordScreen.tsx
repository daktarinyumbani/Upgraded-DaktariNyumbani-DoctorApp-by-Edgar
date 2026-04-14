import React, {useState} from 'react';
import {SafeAreaView, ScrollView, View, Text, Alert} from 'react-native';

import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import {globalStyles} from '../../style/global';
import {colors} from '../../utils/colors';

import Input from '../../components/PasswordInput';
import {setPassword} from './authService';

const SetPasswordScreen = ({route, navigation}: any) => {
  const {phone} = route.params;

  const [password, setPasswordValue] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSetPassword = async () => {
    if (!password || !confirmPassword) {
      Alert.alert('Missing Fields', 'Please fill all fields.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      const response = await setPassword({
        phone,
        password,
        password_confirmation: confirmPassword,
      });

      if (response.success === false) {
        Alert.alert('Error', response.message);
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
      Alert.alert('Error', 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: colors.white}}>
      <ScrollView>
        <Container>
          <View style={globalStyles.centerView}>
            <Text style={globalStyles.largeHeading}>Set Password</Text>
            <Text style={globalStyles.centerView}>Phone: {phone}</Text>
          </View>

          <BasicView style={globalStyles.marginTop30}>
            <Input
              label="New Password"
              placeholder="Enter password"
              secureTextEntry
              value={password}
              onChangeText={setPasswordValue}
            />
          </BasicView>

          <BasicView style={globalStyles.marginTop20}>
            <Input
              label="Confirm Password"
              placeholder="Confirm password"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </BasicView>

          <BasicView style={globalStyles.marginTop30}>
            <Button
              title="Set Password"
              loading={loading}
              onPress={handleSetPassword}
            />
          </BasicView>
        </Container>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SetPasswordScreen;
