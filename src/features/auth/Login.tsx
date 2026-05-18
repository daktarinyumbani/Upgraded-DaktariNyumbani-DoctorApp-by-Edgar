import React, {useCallback, useState} from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ToastAndroid,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import {useForm, Controller} from 'react-hook-form';

import {userLogin} from './userSlice';
import {useTogglePasswordVisibility} from '../../hooks/useTogglePasswordVisibility';
import Button from '../../components/Button';
import TextView from '../../components/TextView';
import {useAppDispatch, useAppSelector} from '../../app/store';

interface LoginFormValues {
  phone: string;
  password: string;
}

const palette = {
  primaryBlue: '#1D4ED8',
  deepBlue: '#0F3AA8',
  softBlue: '#F4F8FF',
  lightBlue: '#EAF2FF',

  primaryOrange: '#F97316',
  deepOrange: '#EA580C',
  lightOrange: '#FFF1E8',

  white: '#FFFFFF',
  background: '#F6F9FF',

  textDark: '#102A43',
  textMuted: '#6B7A90',
  textLight: '#DCE8FF',

  border: '#E2EAF5',
  inputBorder: '#D8E4F3',

  errorBg: '#FFF1F2',
  errorText: '#DC2626',

  overlay: 'rgba(15, 23, 42, 0.28)',
};

const LoginScreen = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const {loading, status} = useAppSelector(state => state.user);

  const {passwordVisibility, rightIcon, handlePasswordVisibility} =
    useTogglePasswordVisibility();

  const [openingDashboard, setOpeningDashboard] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: {errors},
  } = useForm<LoginFormValues>({
    defaultValues: {
      phone: '',
      password: '',
    },
  });

  const isBusy = loading || openingDashboard;

  const showToast = useCallback((message: string) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(message, ToastAndroid.SHORT);
      return;
    }

    Alert.alert('', message);
  }, []);

  const normalizePhoneForDb = useCallback((raw: string) => {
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

  const handlePhoneChange = useCallback(
    (text: string) => {
      const digitsOnly = String(text || '').replace(/\D/g, '');

      if (digitsOnly.startsWith('255')) {
        setValue('phone', digitsOnly.substring(3, 12), {
          shouldValidate: true,
        });
        return;
      }

      if (digitsOnly.startsWith('0')) {
        setValue('phone', digitsOnly.substring(1, 10), {
          shouldValidate: true,
        });
        return;
      }

      setValue('phone', digitsOnly.slice(0, 9), {
        shouldValidate: true,
      });
    },
    [setValue],
  );

  const onSubmit = async (data: LoginFormValues) => {
    if (isBusy) {
      return;
    }

    const phoneForDb = normalizePhoneForDb(data.phone);
    const password = String(data.password || '');

    if (!phoneForDb) {
      showToast('Phone number is required.');
      return;
    }

    if (!/^255\d{9}$/.test(phoneForDb)) {
      showToast('Please enter a valid Tanzania phone number.');
      return;
    }

    if (!password.trim()) {
      showToast('Password is required.');
      return;
    }

    try {
      setOpeningDashboard(true);

      const result = await dispatch(
        userLogin({
          phone: phoneForDb,
          password,
        }),
      ).unwrap();

      console.log('LOGIN SUCCESS RESULT:', result);

      showToast('Login successful');

      /**
       * Important:
       * Do NOT call navigation.reset({routes: [{name: 'MainApp'}]})
       * because MainApp is not registered in your current navigator.
       *
       * After userLogin updates Redux state, your root Navigation should
       * automatically switch from AuthStack to DrawerNavigator/Home.
       */
    } catch (error: any) {
      console.log('LOGIN ERROR:', error);

      setOpeningDashboard(false);

      const errorMessage =
        typeof error === 'string'
          ? error
          : error?.message ||
            error?.error ||
            'Login failed. Please check your phone and password.';

      showToast(errorMessage);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.page}>
            <View style={styles.topSection}>
              <Image
                source={require('./../../../assets/images/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />

              <View style={styles.heroCard}>
                <View style={styles.heroBadge}>
                  <View style={styles.heroBadgeDot} />
                  <Text style={styles.heroBadgeText}>Welcome back</Text>
                </View>

                <TextView
                  type="semiBold"
                  fontSize={28}
                  color={palette.white}
                  align="center">
                  Login
                </TextView>

                <TextView
                  style={styles.heroSubtitle}
                  fontSize={13}
                  color={palette.textLight}
                  align="center">
                  Sign in to manage consultations, requests, and provider
                  activity.
                </TextView>
              </View>
            </View>

            <View style={styles.formCard}>
              {!!status && !openingDashboard ? (
                <View style={styles.statusCard}>
                  <TextView
                    fontSize={13}
                    color={palette.errorText}
                    type="semiBold"
                    align="center">
                    {status}
                  </TextView>
                </View>
              ) : null}

              <View style={styles.fieldGroup}>
                <TextView
                  style={styles.label}
                  fontSize={14}
                  color={palette.textDark}
                  type="semiBold">
                  Phone Number
                </TextView>

                <TextView
                  style={styles.helperText}
                  fontSize={12}
                  color={palette.textMuted}>
                  Enter your registered service provider mobile number.
                </TextView>

                <Controller
                  control={control}
                  name="phone"
                  rules={{
                    required: true,
                    validate: value =>
                      /^(\d{9}|0\d{9}|255\d{9})$/.test(
                        String(value || '').replace(/\D/g, ''),
                      ),
                  }}
                  render={({field: {value}}) => (
                    <View
                      style={[
                        styles.phoneInputWrapper,
                        errors.phone && styles.inputErrorBorder,
                      ]}>
                      <View style={styles.countryCodeBox}>
                        <Text style={styles.countryCodeText}>+255</Text>
                      </View>

                      <TextInput
                        value={value}
                        editable={!isBusy}
                        onChangeText={handlePhoneChange}
                        placeholder="749 752 353"
                        placeholderTextColor="#94A3B8"
                        keyboardType="phone-pad"
                        maxLength={9}
                        style={styles.phoneInputField}
                      />
                    </View>
                  )}
                />

                {errors.phone ? (
                  <TextView
                    style={styles.errorText}
                    fontSize={12}
                    color={palette.errorText}>
                    Please enter a valid phone number.
                  </TextView>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <TextView
                  style={styles.label}
                  fontSize={14}
                  color={palette.textDark}
                  type="semiBold">
                  Password
                </TextView>

                <TextView
                  style={styles.helperText}
                  fontSize={12}
                  color={palette.textMuted}>
                  Enter your secure password.
                </TextView>

                <View
                  style={[
                    styles.passwordInputContainer,
                    errors.password && styles.inputErrorBorder,
                  ]}>
                  <Controller
                    control={control}
                    name="password"
                    rules={{
                      required: true,
                      minLength: 6,
                    }}
                    render={({field: {onChange, onBlur, value}}) => (
                      <TextInput
                        style={styles.passwordInputField}
                        secureTextEntry={passwordVisibility}
                        placeholder="Enter password"
                        placeholderTextColor="#94A3B8"
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isBusy}
                        autoCapitalize="none"
                        autoCorrect={false}
                        textContentType="password"
                      />
                    )}
                  />

                  <TouchableOpacity
                    disabled={isBusy}
                    onPress={handlePasswordVisibility}
                    activeOpacity={0.75}
                    style={styles.eyeButton}>
                    <Icon
                      name={rightIcon as any}
                      size={21}
                      color={palette.primaryBlue}
                    />
                  </TouchableOpacity>
                </View>

                {errors.password ? (
                  <TextView
                    style={styles.errorText}
                    fontSize={12}
                    color={palette.errorText}>
                    Password is required.
                  </TextView>
                ) : null}
              </View>

              <TouchableOpacity
                disabled={isBusy}
                onPress={() => navigation.navigate('ForgotPassword')}
                activeOpacity={0.75}
                style={styles.forgotPasswordButton}>
                <TextView
                  fontSize={13}
                  color={palette.primaryOrange}
                  type="semiBold">
                  Forgot Password?
                </TextView>
              </TouchableOpacity>

              <View style={styles.loginButtonWrap}>
                <Button
                  title={openingDashboard ? 'Opening Dashboard...' : 'Login'}
                  loading={isBusy}
                  onPress={handleSubmit(onSubmit)}
                />
              </View>

              <TouchableOpacity
                disabled={isBusy}
                onPress={() => navigation.navigate('FirstTimeUser')}
                activeOpacity={0.75}
                style={styles.registerButton}>
                <Text style={styles.registerText}>
                  First time here?{' '}
                  <Text style={styles.registerLink}>Create your account</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {openingDashboard ? (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <View style={styles.loadingIconWrap}>
              <ActivityIndicator color={palette.primaryBlue} size="small" />
            </View>

            <Text style={styles.loadingTitle}>Opening Dashboard</Text>
            <Text style={styles.loadingSubtitle}>
              Please wait while we prepare your service provider health panel.
            </Text>
          </View>
        </View>
      ) : null}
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
  page: {
    flexGrow: 1,
    paddingHorizontal: 18,
  },

  topSection: {
    marginTop: 8,
    alignItems: 'center',
  },
  logo: {
    width: 126,
    height: 126,
    alignSelf: 'center',
    marginBottom: 10,
  },

  heroCard: {
    width: '100%',
    backgroundColor: palette.primaryBlue,
    borderRadius: 28,
    paddingTop: 22,
    paddingBottom: 24,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 5,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.lightOrange,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 11,
  },
  heroBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primaryOrange,
    marginRight: 8,
  },
  heroBadgeText: {
    color: palette.primaryOrange,
    fontSize: 12,
    fontWeight: '800',
  },
  heroSubtitle: {
    marginTop: 8,
    lineHeight: 19,
    paddingHorizontal: 4,
  },

  formCard: {
    width: '100%',
    marginTop: 18,
    backgroundColor: palette.white,
    borderRadius: 28,
    paddingTop: 26,
    paddingBottom: 26,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 4,
  },

  statusCard: {
    backgroundColor: palette.errorBg,
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 18,
    paddingVertical: 13,
    paddingHorizontal: 15,
    marginBottom: 18,
  },

  fieldGroup: {
    marginBottom: 18,
  },
  label: {
    marginBottom: 5,
  },
  helperText: {
    marginBottom: 10,
    lineHeight: 17,
  },

  phoneInputWrapper: {
    width: '100%',
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.white,
    borderRadius: 18,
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

  passwordInputContainer: {
    minHeight: 62,
    borderRadius: 18,
    backgroundColor: palette.white,
    borderWidth: 1.5,
    borderColor: palette.inputBorder,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 12,
  },
  passwordInputField: {
    flex: 1,
    color: palette.textDark,
    fontSize: 16,
    paddingVertical: 15,
  },
  eyeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputErrorBorder: {
    borderColor: palette.errorText,
  },
  errorText: {
    marginTop: 8,
    lineHeight: 17,
  },

  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginTop: -2,
    marginBottom: 18,
    paddingVertical: 4,
    paddingLeft: 10,
  },

  loginButtonWrap: {
    marginTop: 2,
  },

  registerButton: {
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  registerText: {
    fontSize: 14,
    color: palette.primaryBlue,
    textAlign: 'center',
  },
  registerLink: {
    color: palette.primaryOrange,
    fontWeight: '800',
  },

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: palette.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loadingCard: {
    width: '100%',
    maxWidth: 330,
    backgroundColor: palette.white,
    borderRadius: 26,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 7,
  },
  loadingIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  loadingTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: palette.textDark,
  },
  loadingSubtitle: {
    marginTop: 7,
    fontSize: 12,
    color: palette.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default LoginScreen;