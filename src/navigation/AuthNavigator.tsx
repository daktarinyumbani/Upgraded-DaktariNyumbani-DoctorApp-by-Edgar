import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import FirstTimeUserScreen from '../features/auth/FirstTimeUser';
import VerifyScreen from '../features/screens/VerifyScreen';
import Verify from '../features/auth/Verify';
import PasswordReset from '../features/auth/PasswordReset';
import SetPasswordScreen from '../features/screens/SetPasswordScreen';
import LoginScreen from '../features/auth/Login';
import ForgotPasswordScreen from '../features/auth/ForgotPassword';

const Stack = createNativeStackNavigator();

const AuthStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{headerShown: false}}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="FirstTimeUser" component={FirstTimeUserScreen} />

      {/* First Time User verification */}
      <Stack.Screen name="VerifyScreen" component={VerifyScreen} />

      {/* Forgot Password verification */}
      <Stack.Screen name="Verify" component={Verify} />

      <Stack.Screen name="SetPasswordScreen" component={SetPasswordScreen} />
      <Stack.Screen name="PasswordReset" component={PasswordReset} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
};

export default AuthStack;