import React, {useEffect, useRef, useState} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ActivityIndicator, View} from 'react-native';

import FirstTimeUserScreen from '../features/auth/FirstTimeUser';
import VerifyScreen from '../features/screens/VerifyScreen';
import PasswordReset from '../features/auth/PasswordReset';
import SetPasswordScreen from '../features/screens/SetPasswordScreen';
import LoginScreen from '../features/auth/Login';
import ForgotPasswordScreen from '../features/auth/ForgotPassword';
import {colors} from '../utils/colors';

const Stack = createNativeStackNavigator();

const AuthStack = () => {
  const [initialRoute, setInitialRoute] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    const init = async () => {
      try {
        const isFirstTime = await AsyncStorage.getItem('isFirstTimeUser');

        if (!mountedRef.current) return;

        if (!isFirstTime) {
          await AsyncStorage.setItem('isFirstTimeUser', 'false');
          if (!mountedRef.current) return;
          setInitialRoute('FirstTimeUser');
        } else {
          setInitialRoute('Login');
        }
      } catch {
        if (mountedRef.current) setInitialRoute('Login');
      }
    };

    init();

    return () => {
      mountedRef.current = false;
    };
  }, []);

  if (!initialRoute) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color={colors.primaryBlue} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{headerShown: false}}>
      <Stack.Screen name="FirstTimeUser" component={FirstTimeUserScreen} />
      <Stack.Screen name="VerifyScreen" component={VerifyScreen} />
      <Stack.Screen name="SetPasswordScreen" component={SetPasswordScreen} />
      <Stack.Screen name="PasswordReset" component={PasswordReset} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
};

export default AuthStack;
