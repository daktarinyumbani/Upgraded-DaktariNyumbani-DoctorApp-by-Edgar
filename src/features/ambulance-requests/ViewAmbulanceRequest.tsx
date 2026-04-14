import React, {useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Image,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5';
import styled from 'styled-components/native';
import {RootStateOrAny, useSelector} from 'react-redux';
import {useAppDispatch} from '../../app/store';

import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';

import {colors} from '../../utils/colors';
import Avatar from '../../components/Avatar';
import {RowView} from '../../components/Views';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {BasicView} from '../../components/BasicView';
import RatingModal from '../consultations/modals/RatingModal';
import {TouchableInfo} from '../../components/list/TouchableInfo';
import {globalStyles} from '../../style/global';
import {currencyFormatter} from '../../utils/utilts';
import RatingStars from '../../components/RatinsStars';
import {SITE_URL} from '../../utils/config';
import PaymentInstructionsModal from '../consultations/modals/PaymentInstructionsModal';
import {
  getAmbulanceRequest,
  postAmbulanceRating,
} from '../ambulance/ambulanceSlice';

const ProfileAvatarContainer = styled.View`
  align-items: flex-start;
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

const SimpleCard = styled.View`
  border-width: 1px;
  border-color: ${colors.justGrey};
  padding: 10px;
  border-radius: 12px;
  margin-top: 10px;
`;

const SimpleTouchableCard = styled.TouchableOpacity`
  border-width: 1px;
  border-color: ${colors.justGrey};
  padding: 10px;
  border-radius: 12px;
  margin-top: 10px;
`;

function ViewAmbulanceRequest({navigation, route}: any) {
  const {id} = route.params;

  const {loading, request} = useSelector(
    (state: RootStateOrAny) => state.ambulance,
  );
  const {config} = useSelector((state: RootStateOrAny) => state.user);

  const dispatch = useAppDispatch();

  const [isModalVisible, setModalVisible] = useState(false);
  const [isPaymentsModalVisible, setPaymentsModalVisible] = useState(false);
  const [currentPaymentInstructions, setCurrentPaymentInstructions] =
    useState(null);

  useEffect(() => {
    dispatch(getAmbulanceRequest({id}));
  }, [id]);

  const postReview = ({comment, rating}: any) => {
    toggleModal();
    dispatch(postAmbulanceRating({comment, rating, service_request_id: id}))
      .unwrap()
      .then(result => {
        // handle result here
        console.log('result');
        console.log(result);

        if (result.status) {
          dispatch(getAmbulanceRequest({id}));
        } else {
          console.log('dont do anything');
        }
      })
      .catch(rejectedValueOrSerializedError => {
        // handle error here
        console.log('error');
        console.log(rejectedValueOrSerializedError);
      });
  };

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  const togglePaymentsModal = () => {
    setPaymentsModalVisible(!isPaymentsModalVisible);
  };

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps={'handled'}>
        <PageContainer>
          {loading && (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          {request && request?.ambulance && (
            <>
              <BasicView style={{marginBottom: 25}}>
                <ProfileAvatarContainer>
                  <Avatar
                    name={`${request.ambulance.company_name}`}
                    dimensions={90}
                  />
                </ProfileAvatarContainer>

                <View style={{flex: 0.75}}>
                  <TextView
                    fontSize={26}
                    color={colors.darkGrey}
                    type="tabHeading">
                    {`${request.ambulance.company_name}`}
                  </TextView>
                  <View style={{marginTop: 10}}>
                    <TextView
                      fontSize={14}
                      color={colors.secondaryOrange}
                      type="semiBold"
                      textTransform="capitalize">
                      <FontAwesome5
                        name={
                          request.ambulance.type === 'air'
                            ? 'helicopter'
                            : 'ambulance'
                        }
                        color={colors.darkGrey}
                        size={13}
                        solid
                      />{' '}
                      {request.ambulance.type}
                    </TextView>
                  </View>
                  <View style={{marginVertical: 15}}>
                    <TextView
                      fontSize={14}
                      color={colors.justGrey}
                      type="light"
                      textTransform="uppercase">
                      <FontAwesome5
                        name="circle"
                        color={
                          request.status.toUpperCase() ===
                          'complete'.toUpperCase()
                            ? colors.successGreen
                            : colors.justGrey
                        }
                        size={11}
                        solid
                      />{' '}
                      {request.status}
                    </TextView>
                  </View>

                  <AltPillView>
                    <TextView fontSize={12} color={colors.white} type="regular">
                      {currencyFormatter.format(request.ambulance.cost)}
                    </TextView>
                  </AltPillView>
                </View>
              </BasicView>

              <Border />

              <BasicView style={{marginTop: 15, marginBottom: 25}}>
                <TextView
                  fontSize={26}
                  color={colors.darkGrey}
                  type="tabHeading">
                  Rating &amp; Contact Details
                </TextView>

                <TouchableInfo
                  onPress={() => {
                    Linking.openURL(`tel:${request.ambulance.user.phone}`);
                  }}>
                  <TextView
                    fontSize={14}
                    color={colors.darkGrey}
                    type="regular">
                    <FontAwesome5
                      name="phone"
                      color={colors.successGreen}
                      size={15}
                      solid
                    />{' '}
                    {request.ambulance.user.phone}
                  </TextView>
                </TouchableInfo>

                {!request.review && (
                  <Button
                    onPress={() => toggleModal()}
                    backgroundColor={colors.darkGrey}
                    height={55}
                    elevation={4}>
                    <ButtonText>Rate Service</ButtonText>
                  </Button>
                )}
              </BasicView>

              {config && (
                <>
                  <Border />

                  <BasicView style={{marginTop: 15, marginBottom: 25}}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      Payment Details
                    </TextView>

                    {config?.payment_methods.map((singleConfig: any) => {
                      return (
                        <SimpleTouchableCard
                          onPress={() => {
                            setCurrentPaymentInstructions(singleConfig);
                            togglePaymentsModal();
                          }}>
                          <RowView style={{alignItems: 'center'}}>
                            <View style={{flex: 0.45}}>
                              <Image
                                source={{
                                  uri: `${SITE_URL}${singleConfig.image}`,
                                }}
                                style={{
                                  width: '80%',
                                  height: 70,
                                }}
                              />
                            </View>
                            <View style={{flex: 0.55}}>
                              <TextView
                                fontSize={16}
                                color={colors.darkGrey}
                                type="semiBold">
                                {singleConfig.name}
                              </TextView>
                              <TextView
                                fontSize={22}
                                color={colors.darkGrey}
                                type="semiBold">
                                {singleConfig.number}
                              </TextView>
                            </View>
                          </RowView>
                        </SimpleTouchableCard>
                      );
                    })}
                  </BasicView>
                </>
              )}

              {request.review && (
                <>
                  <Border />

                  <BasicView style={{marginTop: 15, marginBottom: 25}}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      Review
                    </TextView>
                    <SimpleCard>
                      <View
                        style={{
                          flex: 1,
                          paddingVertical: 5,
                          paddingHorizontal: 8,
                          paddingLeft: 15,
                        }}>
                        <View style={{marginVertical: 10}}>
                          <RatingStars rating={request.review.rating} />
                        </View>
                        {/* <TextView fontSize={20} color={colors.darkGrey} type="tabHeading">
          Rating title name
        </TextView> */}

                        <TextView
                          color={colors.darkGrey}
                          type="light"
                          fontSize={20}>
                          {request.review.comment}
                        </TextView>
                      </View>
                    </SimpleCard>
                  </BasicView>
                </>
              )}
            </>
          )}
        </PageContainer>
      </ScrollView>

      <RatingModal
        cancel={toggleModal}
        confirm={postReview}
        visible={isModalVisible}
      />

      {currentPaymentInstructions && (
        <PaymentInstructionsModal
          cancel={togglePaymentsModal}
          paymentMethod={currentPaymentInstructions}
          visible={isPaymentsModalVisible}
        />
      )}
    </SafeAreaView>
  );
}

export default ViewAmbulanceRequest;
