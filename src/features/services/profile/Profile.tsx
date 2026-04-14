import React, {useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Dimensions,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import styled from 'styled-components/native';

import {useAppDispatch, useAppSelector} from '../../../app/store';

import {BasicView} from '../../../components/BasicView';
import {PageContainer} from '../../../components/PageContainer';
import TextView from '../../../components/TextView';

import {globalStyles} from '../../../style/global';
import {colors} from '../../../utils/colors';
import Avatar from '../../../components/Avatar';
import {RowView} from '../../../components/Views';
import Button from '../../../components/Button';
import ConfirmModal from './modals/ConfirmModal';
import {getProvider} from '../serviceProvidersSlice';
import {currencyFormatter, getAverageRating} from '../../../utils/utilts';
import {
  postRequest,
  ServiceRequestDTO,
} from '../../consultations/serviceRequestSlice';

const ProfileHeaderContainer = styled.View`
  height: 180px;
`;

const ProfileHeader = styled.View`
  background-color: ${colors.alsoLightGrey};
  height: 100px;
`;

const ProfileAvatarContainer = styled.View`
  align-items: center;
  position: absolute;
  left: 0;
  right: 0;
  top: 40px;
`;

const AltPillView = styled.View`
  padding-horizontal: 16px;
  padding-vertical: 5px;
  background-color: ${colors.secondaryOrange};
  border-radius: 14px;
  align-self: baseline;
  elevation: 4;
`;

const Border = styled.View`
  border-bottom-width: 1px;
  border-bottom-color: ${colors.alsoLightGrey};
`;

const width = Dimensions.get('window').width;

function Profile({navigation, route}: any) {
  const {id, service} = route.params;
  const dispatch = useAppDispatch();

  const requestLoading = useAppSelector(
    state => state.serviceRequest.actionLoading,
  );

  const {loading, provider} = useAppSelector(state => state.serviceProviders);

  const [isModalVisible, setModalVisible] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    dispatch(getProvider({id}));
  }, [dispatch, id]);

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const setDisappearMessage = (text: string) => {
    setMessage(text);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const makeRequest = async (selectedDateTime?: string | Date) => {
    if (!provider || !service) {
      setDisappearMessage('Provider or service not found.');
      return;
    }

    const serviceFind = provider.services?.find(
      (x: any) => x.key === service.key,
    );

    if (!serviceFind?.id) {
      setDisappearMessage('Selected service was not found.');
      return;
    }

    const normalizedDate =
      selectedDateTime instanceof Date
        ? selectedDateTime.toISOString()
        : selectedDateTime || new Date().toISOString();

    const data: ServiceRequestDTO = {
      service_id: serviceFind.id,
      service_provider_id: provider.id,
      date: normalizedDate,
    };

    try {
      const result = await dispatch(postRequest(data)).unwrap();

      if (result?.request?.id) {
        navigation.navigate('Consultations', {
          screen: 'ViewConsultation',
          params: {id: result.request.id},
        });
        return;
      }

      setDisappearMessage('Unable to process request. Please try again later.');
    } catch (error: any) {
      setDisappearMessage(
        error?.message || 'Unable to process request. Please try again.',
      );
    }
  };

  const confirmAppointment = (selectedDateTime: string | Date) => {
    toggleModal();
    makeRequest(selectedDateTime);
  };

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          {loading && (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          {provider && !loading && (
            <>
              <ProfileHeaderContainer>
                <ProfileHeader>
                  <ProfileAvatarContainer>
                    <Avatar
                      name={`${provider.user.first_name} ${provider.user.last_name}`}
                      dimensions={120}
                    />
                  </ProfileAvatarContainer>
                </ProfileHeader>
              </ProfileHeaderContainer>

              <BasicView>
                <RowView>
                  <View style={styles.mainInfoColumn}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      {`${provider.user.first_name} ${provider.user.last_name}`}
                    </TextView>

                    <View style={styles.specialtyWrap}>
                      <TextView
                        fontSize={14}
                        color={colors.secondaryOrange}
                        type="semiBold">
                        {provider.specialty.name}
                      </TextView>
                    </View>

                    <View style={styles.metaWrap}>
                      <TextView
                        fontSize={14}
                        color={colors.justGrey}
                        type="light">
                        <FontAwesome5
                          name="circle"
                          iconStyle="solid"
                          color={
                            provider.available
                              ? colors.successGreen
                              : colors.warningYellow
                          }
                          size={11}
                        />{' '}
                        {provider.available ? 'Available' : 'Not Available'}
                      </TextView>

                      <TextView
                        fontSize={14}
                        color={colors.justGrey}
                        type="light">
                        <FontAwesome5
                          name="map-marker-alt"
                          iconStyle="solid"
                          color={colors.justGrey}
                          size={11}
                        />{' '}
                        {provider.address}
                      </TextView>
                    </View>

                    <AltPillView>
                      <TextView
                        fontSize={12}
                        color={colors.white}
                        type="regular">
                        {currencyFormatter.format(provider.cost)}
                      </TextView>
                    </AltPillView>
                  </View>

                  <View style={styles.ratingColumn}>
                    <TextView
                      fontSize={14}
                      color={colors.justGrey}
                      type="light">
                      Rating{' '}
                      <FontAwesome5
                        name="star"
                        iconStyle="solid"
                        color={colors.gold}
                        size={15}
                      />
                    </TextView>

                    <TextView
                      fontSize={40}
                      color={colors.darkGrey}
                      type="regular">
                      {provider.reviews.length > 0
                        ? getAverageRating(provider.reviews)
                        : 'N/A'}
                    </TextView>
                  </View>
                </RowView>
              </BasicView>

              <BasicView>
                {service && (
                  <>
                    {service.key === 'hospital_doctor' ? (
                      <Button
                        title="Make Appointment"
                        loading={requestLoading}
                        onPress={toggleModal}
                        backgroundColor={colors.darkGrey}
                        height={55}
                        elevation={4}
                      />
                    ) : (
                      <Button
                        title={`Request ${service.name}`}
                        loading={requestLoading}
                        onPress={() => makeRequest()}
                        backgroundColor={colors.darkGrey}
                        height={55}
                        elevation={4}
                      />
                    )}
                  </>
                )}

                <BasicView style={globalStyles.centerView}>
                  <TextView fontSize={12} color={colors.dangerRed}>
                    {message}
                  </TextView>
                </BasicView>
              </BasicView>

              <Border />

              <BasicView style={styles.aboutSection}>
                <TextView
                  fontSize={26}
                  color={colors.darkGrey}
                  type="tabHeading">
                  About
                </TextView>
                <TextView fontSize={12} color={colors.darkGrey} type="regular">
                  {provider.bio}
                </TextView>
              </BasicView>

              {provider.reviews.length > 0 && (
                <>
                  <Border />

                  <BasicView style={styles.ratingsSection}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      Ratings
                    </TextView>
                    <View style={styles.ratingsWidth}>
                      <></>
                    </View>
                  </BasicView>
                </>
              )}
            </>
          )}
        </PageContainer>
      </ScrollView>

      <ConfirmModal
        cancel={toggleModal}
        visible={isModalVisible}
        confirm={confirmAppointment}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainInfoColumn: {
    flex: 0.75,
  },
  specialtyWrap: {
    marginTop: 10,
  },
  metaWrap: {
    marginVertical: 15,
  },
  ratingColumn: {
    flex: 0.25,
    alignItems: 'center',
  },
  aboutSection: {
    marginTop: 15,
    marginBottom: 25,
  },
  ratingsSection: {
    marginTop: 15,
    marginBottom: 25,
  },
  ratingsWidth: {
    width,
  },
});

export default Profile;