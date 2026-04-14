import React, {useEffect, useState, useCallback, useRef} from 'react';
import {
  ScrollView,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import {useSelector} from 'react-redux';
import styled from 'styled-components/native';
import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5'; // changed from FontAwesome5

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import Avatar from '../../components/Avatar';
import {TextAreaInputField} from '../../components/TextAreaInputField';
import Button from '../../components/Button';

import {
  getProvider,
  updateAvailability,
  updateProfile,
} from '../services/serviceProvidersSlice';
import {useAppDispatch, RootState} from '../../app/store';

const ProfileAvatarContainer = styled.View`
  align-items: center;
`;

const LoadingContainer = styled.SafeAreaView`
  flex: 1;
  justify-content: center;
  align-items: center;
`;

const SafeAreaViewContainer = styled.SafeAreaView`
  flex: 1;
`;

const ProfileNameContainer = styled.View`
  align-items: center;
  margin-top: 10px;
`;

const AddressContainer = styled.View`
  align-items: center;
  margin-top: 20px;
`;

const AvailabilityContainer = styled.View`
  margin-top: 20px;
  align-items: center;
`;

const AvailabilityToggleRow = styled.View`
  flex-direction: row;
  align-items: center;
`;

const AvailabilityStatusText = styled(TextView)`
  margin-left: 10px;
`;

const BioContainer = styled.View`
  margin-top: 20px;
`;

const UpdateButtonContainer = styled.View`
  margin-top: 20px;
`;

function Account() {
  const dispatch = useAppDispatch();

  const {provider, loading} = useSelector(
    (state: RootState) => state.serviceProviders,
  );
  const user = useSelector((state: RootState) => state.user.user);

  const providerId = user?.service_provider?.id ?? null;

  /* ================= STATE ================= */
  const [isAvailable, setIsAvailable] = useState(false); // default OFFLINE
  const [bio, setBio] = useState('');
  const [toggleLoading, setToggleLoading] = useState(false);

  const bioInitialized = useRef(false);

  /* ================= FETCH PROVIDER WHEN ONLINE ================= */
  useEffect(() => {
    if (!providerId || !isAvailable) return;

    dispatch(getProvider({id: providerId}));
  }, [dispatch, providerId, isAvailable]);

  /* ================= SYNC PROVIDER (ONCE) ================= */
  useEffect(() => {
    if (provider && !bioInitialized.current) {
      setBio(provider.bio ?? '');
      setIsAvailable(!!provider.available);
      bioInitialized.current = true;
    }
  }, [provider]);

  /* ================= TOGGLE AVAILABILITY ================= */
  const handleToggleAvailability = useCallback(
    async (value: boolean) => {
      if (!providerId || toggleLoading) return;

      try {
        setToggleLoading(true);
        setIsAvailable(value); // optimistic UI

        await dispatch(
          updateAvailability({id: providerId, available: value}),
        ).unwrap();
      } catch (e: any) {
        setIsAvailable(prev => !prev); // revert
        Alert.alert(
          'Error',
          e?.message || `Failed to go ${value ? 'online' : 'offline'}`,
        );
      } finally {
        setToggleLoading(false);
      }
    },
    [dispatch, providerId, toggleLoading],
  );

  /* ================= UPDATE BIO ================= */
  const handleUpdateProfile = async () => {
    if (!providerId) return;

    if (!bio.trim()) {
      return Alert.alert('Validation', 'Bio cannot be empty');
    }

    try {
      await dispatch(
        updateProfile({
          id: providerId,
          bio: bio.trim(),
        }),
      ).unwrap();

      Alert.alert('Success', 'Profile updated successfully');
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to update profile');
    }
  };

  /* ================= LOADING ================= */
  if (!providerId) {
    return (
      <LoadingContainer>
        <ActivityIndicator size="large" />
      </LoadingContainer>
    );
  }

  /* ================= UI ================= */
  return (
    <SafeAreaViewContainer>
      <ScrollView keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView>
            <ProfileAvatarContainer>
              <Avatar
                name={`${user?.first_name ?? ''} ${user?.last_name ?? ''}`}
                dimensions={120}
              />
            </ProfileAvatarContainer>
          </BasicView>

          <BasicView>
            <ProfileNameContainer>
              <TextView fontSize={32} color={colors.primaryBlue}>
                {user?.first_name} {user?.last_name}
              </TextView>
            </ProfileNameContainer>
          </BasicView>

          <BasicView>
            <AddressContainer>
              <TextView fontSize={20} color={colors.darkGrey}>
                <FontAwesome5 name="map-marker" size={18} iconStyle="solid" />{' '}
                {provider?.address ?? 'N/A'}
              </TextView>
              <TextView fontSize={18} color={colors.darkGrey}>
                TShs {provider?.cost ?? 0}
              </TextView>
            </AddressContainer>
          </BasicView>

          {/* AVAILABILITY TOGGLE */}
          <BasicView>
            <AvailabilityContainer>
            <AvailabilityToggleRow>
              <Switch
                value={isAvailable}
                onValueChange={handleToggleAvailability}
                disabled={loading || toggleLoading}
                trackColor={{false: '#ccc', true: '#b6d9ff' }}
                thumbColor={isAvailable ? '#0d6efd' : '#dc3545'}
              />
              <AvailabilityStatusText>
                {toggleLoading
                  ? 'Updating...'
                  : isAvailable
                    ? 'Available'
                    : 'Offline'}
              </AvailabilityStatusText>
            </AvailabilityToggleRow>
            </AvailabilityContainer>
          </BasicView>

          {/* BIO + UPDATE */}
          {isAvailable && (
            <>
              <BasicView>
                <BioContainer>
                  <TextAreaInputField
                    placeholder="Enter your profile description"
                    value={bio}
                    onChangeText={setBio}
                  />
                </BioContainer>
              </BasicView>

              <BasicView>
                <UpdateButtonContainer>
                  <Button
                    loading={loading}
                    onPress={handleUpdateProfile}
                    title="Update Profile"
                  />
                </UpdateButtonContainer>
              </BasicView>
            </>
          )}
        </PageContainer>
      </ScrollView>
    </SafeAreaViewContainer>
  );
}

export default Account;
