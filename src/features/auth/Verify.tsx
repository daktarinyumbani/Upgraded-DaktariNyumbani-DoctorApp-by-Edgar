import React, {useEffect, useState} from 'react';
import {SafeAreaView, ScrollView, Text, TouchableOpacity} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import {globalStyles} from '../../style/global';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import {TextInputField} from '../../components/TextInputField';
import {useAppDispatch, useAppSelector} from '../../app/store';
import {userVerify, resendOtp} from './userSlice';

const VerifyScreen = ({route, navigation}: any) => {
  const {nextPage} = route.params;

  const dispatch = useAppDispatch();
  const {user, status} = useAppSelector(state => state.user);

  const [resendLoading, setResendLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [message, setMessage] = useState('');

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: {code: ''},
  });

  useEffect(() => {
    if (status) {
      setMessage(status);
    }
  }, [status]);

  useEffect(() => {
    if (user?.id && user?.phone) {
      setResendLoading(true);

      dispatch(
        resendOtp({
          user_id: String(user.id),
          phone: String(user.phone),
        }),
      )
        .unwrap()
        .then(() => setMessage('OTP sent successfully'))
        .catch((err: any) => setMessage(err.message || 'Failed to resend OTP'))
        .finally(() => setResendLoading(false));
    }
  }, [dispatch, user?.id, user?.phone]);

  const onSubmit = (data: any) => {
    if (!user?.id) {
      setMessage('User information is missing');
      return;
    }

    setVerifyLoading(true);

    dispatch(
      userVerify({
        user_id: String(user.id),
        code: String(data.code),
      }),
    )
      .unwrap()
      .then(() => {
        if (nextPage === 'PasswordReset') {
          navigation.navigate('PasswordReset', {
            verificationCode: String(data.code),
          });
        } else {
          navigation.navigate('Dashboard');
        }
      })
      .catch((err: any) => setMessage(err.message || 'Verification failed'))
      .finally(() => setVerifyLoading(false));
  };

  const handleResendOtp = () => {
    if (!user?.id || !user?.phone) {
      setMessage('User information is missing');
      return;
    }

    setResendLoading(true);

    dispatch(
      resendOtp({
        user_id: String(user.id),
        phone: String(user.phone),
      }),
    )
      .unwrap()
      .then(() => setMessage('OTP sent successfully'))
      .catch((err: any) => setMessage(err.message || 'Failed to resend OTP'))
      .finally(() => setResendLoading(false));
  };

  return (
    <SafeAreaView>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <Container>
          <BasicView style={globalStyles.marginTop60}>
            <Text style={globalStyles.mediumHeading}>Verify OTP</Text>
          </BasicView>

          {message ? (
            <BasicView>
              <Text style={globalStyles.errorMessage}>{message}</Text>
            </BasicView>
          ) : null}

          <BasicView>
            <Text
              style={[globalStyles.inputFieldTitle, globalStyles.marginTop20]}>
              Verification Code
            </Text>

            <Controller
              control={control}
              rules={{maxLength: 12, required: true}}
              render={({field: {onChange, onBlur, value}}) => (
                <TextInputField
                  placeholder="Enter OTP"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  keyboardType="numeric"
                />
              )}
              name="code"
            />

            {errors.code && (
              <Text style={globalStyles.errorMessage}>
                Verification code is required
              </Text>
            )}
          </BasicView>

          <BasicView style={globalStyles.marginTop30}>
            <Button
              loading={verifyLoading}
              onPress={handleSubmit(onSubmit)}
              title="Verify"
            />
          </BasicView>

          <BasicView
            style={[globalStyles.marginTop10, globalStyles.centerView]}>
            <TouchableOpacity onPress={handleResendOtp}>
              <Text style={globalStyles.touchablePlainTextSecondary}>
                {resendLoading ? 'Resending...' : 'Resend OTP'}
              </Text>
            </TouchableOpacity>
          </BasicView>

          <BasicView>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              style={[globalStyles.marginTop20, globalStyles.centerView]}>
              <Text style={globalStyles.touchablePlainTextSecondary}>
                Already have an account? Login
              </Text>
            </TouchableOpacity>
          </BasicView>
        </Container>
      </ScrollView>
    </SafeAreaView>
  );
};

export default VerifyScreen;