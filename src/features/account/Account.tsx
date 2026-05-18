import React, {useEffect, useState, useCallback, useRef} from 'react';
import {
  ScrollView,
  Alert,
  ActivityIndicator,
  Switch,
  StyleSheet,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useSelector} from 'react-redux';
import axios from 'axios';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import Avatar from '../../components/Avatar';
import {TextAreaInputField} from '../../components/TextAreaInputField';
import Button from '../../components/Button';
import {
  getProvider,
  updateAvailability,
} from '../services/serviceProvidersSlice';
import {useAppDispatch, RootState} from '../../app/store';
import {API_URL} from '../../utils/config';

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
  success: '#16A34A',
  danger: '#DC2626',
};

function Account() {
  const dispatch = useAppDispatch();

  const {provider, loading} = useSelector(
    (state: RootState) => state.serviceProviders,
  );

  const authState = useSelector((state: any) => state.user);
  const user = authState?.user;
  const token = authState?.token || user?.token || '';

  const rawProviderId =
    user?.service_provider?.id ||
    user?.serviceProvider?.id ||
    user?.service_provider_id ||
    null;

  const providerId =
    rawProviderId !== null && rawProviderId !== undefined
      ? Number(rawProviderId)
      : null;

  const [isAvailable, setIsAvailable] = useState(false);
  const [bio, setBio] = useState('');
  const [toggleLoading, setToggleLoading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const initializedRef = useRef(false);

  const fullName =
    `${user?.first_name || ''} ${user?.last_name || ''}`.trim() ||
    'Healthcare Provider';

  useEffect(() => {
    if (providerId === null || Number.isNaN(providerId)) {
      return;
    }

    dispatch(getProvider({id: providerId}));
  }, [dispatch, providerId]);

  useEffect(() => {
    if (!provider) {
      return;
    }

    if (!initializedRef.current) {
      setBio(provider?.bio ?? '');
      setIsAvailable(
        provider?.available === true ||
          provider?.available === 1 ||
          provider?.available === '1',
      );
      initializedRef.current = true;
    }
  }, [provider]);

  const handleToggleAvailability = useCallback(
    async (value: boolean) => {
      if (
        providerId === null ||
        Number.isNaN(providerId) ||
        toggleLoading ||
        savingProfile
      ) {
        return;
      }

      const previousValue = isAvailable;

      try {
        setToggleLoading(true);
        setIsAvailable(value);

        await dispatch(
          updateAvailability({
            id: providerId,
            available: value,
          }),
        ).unwrap();

        Alert.alert(
          'Status Updated',
          value
            ? 'You are now available for customer requests.'
            : 'You are now offline.',
        );
      } catch (error: any) {
        setIsAvailable(previousValue);

        console.log('ACCOUNT AVAILABILITY UPDATE ERROR:', {
          message: error?.message,
          data: error?.response?.data,
        });

        Alert.alert(
          'Error',
          error?.message || `Failed to go ${value ? 'online' : 'offline'}`,
        );
      } finally {
        setToggleLoading(false);
      }
    },
    [dispatch, providerId, toggleLoading, savingProfile, isAvailable],
  );

  const getErrorMessage = useCallback((error: any) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.response?.data?.errors?.bio?.[0] ||
      error?.message ||
      'Failed to update profile.'
    );
  }, []);

  const handleUpdateProfile = useCallback(async () => {
    if (providerId === null || Number.isNaN(providerId)) {
      Alert.alert('Error', 'Provider profile not found.');
      return;
    }

    const cleanBio = bio.trim();

    if (!cleanBio) {
      Alert.alert('Validation', 'Bio cannot be empty.');
      return;
    }

    if (!token) {
      Alert.alert(
        'Session Error',
        'Authentication token is missing. Please log out and log in again.',
      );
      return;
    }

    try {
      setSavingProfile(true);

      const endpoint = `${API_URL}/provider/update-service-provider`;

      console.log('ACCOUNT BIO UPDATE REQUEST:', {
        endpoint,
        providerId,
        bioLength: cleanBio.length,
      });

      const response = await axios.post(
        endpoint,
        {
          bio: cleanBio,
        },
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          timeout: 15000,
        },
      );

      console.log('ACCOUNT BIO UPDATE RESPONSE:', response.data);

      if (
        response?.data?.status === false ||
        response?.data?.success === false
      ) {
        Alert.alert(
          'Update Failed',
          response?.data?.message ||
            response?.data?.error ||
            'Failed to update profile.',
        );
        return;
      }

      initializedRef.current = false;
      await dispatch(getProvider({id: providerId}));

      Alert.alert('Success', 'Bio updated successfully.');
    } catch (error: any) {
      console.log('ACCOUNT BIO UPDATE ERROR:', {
        message: error?.message,
        status: error?.response?.status,
        data: error?.response?.data,
      });

      Alert.alert('Update Failed', getErrorMessage(error));
    } finally {
      setSavingProfile(false);
    }
  }, [providerId, bio, token, dispatch, getErrorMessage]);

  if (providerId === null || Number.isNaN(providerId)) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <View style={styles.emptyStateCard}>
          <TextView type="semiBold" fontSize={20} color={palette.textDark}>
            Provider profile not found
          </TextView>

          <TextView
            fontSize={14}
            color={palette.textMuted}
            align="center"
            style={styles.emptyStateText}>
            Your account does not currently have a valid provider profile.
          </TextView>
        </View>
      </SafeAreaView>
    );
  }

  if (loading && !provider) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={palette.primaryOrange} />

        <TextView style={{marginTop: 12}} color={palette.textMuted}>
          Loading profile...
        </TextView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <PageContainer>
          <BasicView>
            <View style={styles.headerCard}>
              <View style={styles.avatarWrapper}>
                <Avatar name={fullName} dimensions={110} />
              </View>

              <View style={styles.headerTextWrap}>
                <TextView fontSize={14} color="#DCE8FF" align="center">
                  My Account
                </TextView>

                <TextView
                  fontSize={28}
                  type="semiBold"
                  color={palette.white}
                  align="center">
                  {fullName}
                </TextView>

                <TextView fontSize={13} color="#DCE8FF" align="center">
                  Professional healthcare provider profile
                </TextView>
              </View>
            </View>
          </BasicView>

          <BasicView>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <TextView
                  fontSize={13}
                  type="semiBold"
                  color={palette.primaryBlue}>
                  Specialty
                </TextView>

                <TextView fontSize={15} color={palette.textDark}>
                  {provider?.specialty?.name || 'Not available'}
                </TextView>
              </View>

              <View style={styles.infoRow}>
                <TextView
                  fontSize={13}
                  type="semiBold"
                  color={palette.primaryBlue}>
                  Address
                </TextView>

                <TextView fontSize={15} color={palette.textDark}>
                  {provider?.address || 'Not available'}
                </TextView>
              </View>

              <View style={styles.infoRowLast}>
                <TextView
                  fontSize={13}
                  type="semiBold"
                  color={palette.primaryBlue}>
                  Consultation Fee
                </TextView>

                <TextView fontSize={15} color={palette.textDark}>
                  TShs {provider?.cost ?? 0}
                </TextView>
              </View>
            </View>
          </BasicView>

          <BasicView>
            <View style={styles.statusCard}>
              <View style={styles.statusTextWrap}>
                <TextView
                  fontSize={16}
                  type="semiBold"
                  color={palette.textDark}>
                  Availability Status
                </TextView>

                <TextView fontSize={13} color={palette.textMuted}>
                  Control whether you are available for new requests.
                </TextView>
              </View>

              <View style={styles.toggleRow}>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor: isAvailable
                        ? '#EAF8F1'
                        : palette.lightOrange,
                    },
                  ]}>
                  <TextView
                    type="semiBold"
                    fontSize={12}
                    color={isAvailable ? palette.success : palette.deepOrange}>
                    {toggleLoading
                      ? 'Updating...'
                      : isAvailable
                      ? 'Available'
                      : 'Offline'}
                  </TextView>
                </View>

                <Switch
                  value={isAvailable}
                  onValueChange={handleToggleAvailability}
                  disabled={loading || toggleLoading || savingProfile}
                  trackColor={{
                    false: '#FED7AA',
                    true: '#93C5FD',
                  }}
                  thumbColor={
                    isAvailable ? palette.primaryBlue : palette.primaryOrange
                  }
                />
              </View>
            </View>
          </BasicView>

          <BasicView>
            <View style={styles.bioCard}>
              <TextView fontSize={18} type="semiBold" color={palette.textDark}>
                Professional Bio
              </TextView>

              <TextView fontSize={13} color={palette.textMuted}>
                Write a clear and trustworthy description for your provider
                profile.
              </TextView>

              <View style={styles.bioInputWrap}>
                <TextAreaInputField
                  placeholder="Enter your profile description"
                  value={bio}
                  onChangeText={setBio}
                />
              </View>

              <View style={styles.buttonWrap}>
                <Button
                  loading={savingProfile}
                  onPress={handleUpdateProfile}
                  title={savingProfile ? 'Updating Bio...' : 'Update Bio'}
                  disabled={toggleLoading || savingProfile}
                />
              </View>
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: palette.background,
    padding: 24,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  headerCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    elevation: 5,
  },
  avatarWrapper: {
    marginBottom: 14,
  },
  headerTextWrap: {
    alignItems: 'center',
  },
  infoCard: {
    marginTop: 18,
    backgroundColor: palette.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 2,
  },
  infoRow: {
    backgroundColor: palette.softBlue,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E9F0FA',
  },
  infoRowLast: {
    backgroundColor: palette.softBlue,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E9F0FA',
  },
  statusCard: {
    marginTop: 18,
    backgroundColor: palette.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 2,
  },
  statusTextWrap: {
    marginBottom: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  bioCard: {
    marginTop: 18,
    backgroundColor: palette.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 2,
  },
  bioInputWrap: {
    marginTop: 14,
  },
  buttonWrap: {
    marginTop: 18,
  },
  emptyStateCard: {
    width: '100%',
    backgroundColor: palette.white,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  emptyStateText: {
    marginTop: 8,
  },
});

export default Account;