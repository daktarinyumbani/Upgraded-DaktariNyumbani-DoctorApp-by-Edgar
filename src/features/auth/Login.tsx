import React, {useEffect, useRef} from 'react';
import {
  SafeAreaView,
  ScrollView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import {useForm, Controller} from 'react-hook-form';
import PhoneInput from 'react-native-phone-number-input';

import {userLogin} from './userSlice';
import {globalStyles} from '../../style/global';
import {useTogglePasswordVisibility} from '../../hooks/useTogglePasswordVisibility';
import {colors} from '../../utils/colors';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import {useAppDispatch, useAppSelector} from '../../app/store';

interface LoginFormValues {
  phone: string;
  password: string;
}

const LoginScreen = ({navigation}: any) => {
  const dispatch = useAppDispatch();
  const {user, loading, status} = useAppSelector(state => state.user);

  const {passwordVisibility, rightIcon, handlePasswordVisibility} =
    useTogglePasswordVisibility();

  const phoneInput = useRef<PhoneInput>(null);

  useEffect(() => {
    if (user?.token && user?.service_provider?.id) {
      navigation.replace('MainApp');
    }
  }, [user, navigation]);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<LoginFormValues>({
    defaultValues: {
      phone: '',
      password: '',
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    const cleanPhone = data.phone.replace(/\D/g, '');

    dispatch(
      userLogin({
        ...data,
        phone: cleanPhone,
      }),
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <Container>
          <View style={globalStyles.centerView}>
            <Image
              source={require('./../../../assets/images/logo.png')}
              style={globalStyles.verticalLogo}
            />
          </View>

          <View>
            <Text style={globalStyles.largeHeading}>Login</Text>
          </View>

          <View>
            <BasicView style={globalStyles.centerView}>
              {!!status && <Text style={globalStyles.errorMessage}>{status}</Text>}
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop10,
                ]}>
                Phone
              </Text>

              <Controller
                control={control}
                name="phone"
                rules={{required: true}}
                render={({field: {onChange, value}}) => (
                  <PhoneInput
                    ref={phoneInput}
                    placeholder="700 111 222"
                    defaultValue={value}
                    defaultCode="TZ"
                    countryPickerProps={{countryCodes: ['TZ']}}
                    layout="first"
                    onChangeFormattedText={text => onChange(text)}
                    withDarkTheme
                    withShadow
                    autoFocus
                    containerStyle={globalStyles.phoneInputContainer}
                    textContainerStyle={globalStyles.phoneInputTextContainer}
                    textInputStyle={globalStyles.phoneInputField}
                    textInputProps={{maxLength: 9}}
                  />
                )}
              />

              {errors.phone && (
                <Text style={globalStyles.errorMessage}>
                  Phone number is required.
                </Text>
              )}
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop20,
                ]}>
                Password
              </Text>

              <View style={globalStyles.passwordInputContainer}>
                <Controller
                  control={control}
                  name="password"
                  rules={{required: true, maxLength: 12}}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TextInput
                      style={globalStyles.passwordInputField}
                      secureTextEntry={passwordVisibility}
                      placeholder="Enter Password"
                      placeholderTextColor={colors.grey}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                    />
                  )}
                />

                <TouchableOpacity onPress={handlePasswordVisibility}>
                  <Icon name={rightIcon as any} size={20} color={colors.grey} />
                </TouchableOpacity>
              </View>

              {errors.password && (
                <Text style={globalStyles.errorMessage}>
                  Password is required.
                </Text>
              )}
            </BasicView>

            <BasicView>
              <TouchableOpacity
                onPress={() => navigation.navigate('ForgotPassword')}
                style={styles.forgotPasswordButton}>
                <Text style={styles.linkText}>Forgot Password?</Text>
              </TouchableOpacity>

              <Button
                title="Login"
                loading={loading}
                onPress={handleSubmit(onSubmit)}
              />
            </BasicView>

            <TouchableOpacity
              onPress={() => navigation.navigate('FirstTimeUser')}
              style={styles.registerButton}>
              <Text style={globalStyles.touchablePlainTextSecondary}>
                              First time here? Create your account
                            </Text>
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
    backgroundColor: colors.lightGrey,
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.lightGrey,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.lightGrey,
    paddingBottom: 24,
  },
  forgotPasswordButton: {
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  linkText: {
    fontFamily: 'Prompt-Regular',
    color: colors.secondaryOrange,
    fontSize: 14,
  },
  registerButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  registerText: {
    fontFamily: 'Prompt-Regular',
    color: colors.primaryBlue,
    fontSize: 14,
    textAlign: 'center',
  },
});

export default LoginScreen;