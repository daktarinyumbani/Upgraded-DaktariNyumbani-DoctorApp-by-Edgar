import React, {useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Carousel from 'react-native-snap-carousel';
import styled from 'styled-components/native';

import {useAppDispatch} from '../../app/store';

import {BasicView} from '../../components/BasicView';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';

import {globalStyles} from '../../style/global';
import {colors} from '../../utils/colors';
import Avatar from '../../components/Avatar';
import {RowView} from '../../components/Views';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import Card from '../../components/Card';
import RatingStars from '../../components/RatinsStars';
import {RootStateOrAny, useSelector} from 'react-redux';
import {currencyFormatter} from '../../utils/utilts';
import {
  AmbulanceRequestDTO,
  getAmbulance,
  postAmbulanceRequest,
} from './ambulanceSlice';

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

const RatingCardItem = ({item}: any) => {
  return (
    <Card
      width={width - 48}
      height={160}
      borderRadius={6}
      elevation={5}
      paddingVertical={0}
      paddingHorizontal={0}
      justifyContent="flex-start"
      alignItems="flex-start"
      onPress={() => {
        // navigation.navigate('Services');
      }}>
      <View
        style={{
          flex: 1,
          paddingVertical: 5,
          paddingHorizontal: 8,
          paddingLeft: 15,
        }}>
        <View style={{marginVertical: 10}}>
          <RatingStars rating={item.rating} />
        </View>
        {/* <TextView fontSize={20} color={colors.darkGrey} type="tabHeading">
          Rating title name
        </TextView> */}

        <TextView color={colors.darkGrey} type="light" fontSize={20}>
          {item.comment}
        </TextView>
      </View>
    </Card>
  );
};

function ViewAmbulance({navigation, route}: any) {
  const {id} = route.params;
  const dispatch = useAppDispatch();

  const {loading, ambulance} = useSelector(
    (state: RootStateOrAny) => state.ambulance,
  );

  useEffect(() => {
    dispatch(getAmbulance({id}));
  }, [id]);

  const [message, setMessage] = useState('');

  const setDisappearMessage = (message: any) => {
    setMessage(message);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const makeRequest = () => {
    const data: AmbulanceRequestDTO = {
      ambulance_id: ambulance.id,
    };

    dispatch(postAmbulanceRequest(data))
      .unwrap()
      .then(result => {
        // handle result here
        console.log('result');
        console.log(result);

        if (result.status) {
          console.log('Navigate to view consultation');
          navigation.navigate('AmbulanceRequestsStack', {
            screen: 'ViewAmbulanceRequest',
            params: {id: result.data.request.id},
          });
        } else {
          setDisappearMessage(
            'Unable to process request. Please try again later.',
          );
          console.log('dont navigate');
        }
      })
      .catch(rejectedValueOrSerializedError => {
        // handle error here
        console.log('error');
        console.log(rejectedValueOrSerializedError);
      });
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

          {ambulance && !loading && (
            <>
              <ProfileHeaderContainer>
                <ProfileHeader>
                  <ProfileAvatarContainer>
                    <Avatar
                      name={`${ambulance.company_name}`}
                      dimensions={120}
                    />
                  </ProfileAvatarContainer>
                </ProfileHeader>
              </ProfileHeaderContainer>

              <BasicView>
                <RowView>
                  <View style={{flex: 0.75}}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      {`${ambulance.company_name}`}
                    </TextView>
                    <View style={{marginTop: 10}}>
                      <TextView
                        fontSize={14}
                        color={colors.secondaryOrange}
                        type="semiBold"
                        textTransform="capitalize">
                        <FontAwesome5
                          name={
                            ambulance.type === 'air'
                              ? 'helicopter'
                              : 'ambulance'
                          }
                          color={colors.darkGrey}
                          size={13}
                          solid
                        />{' '}
                        {ambulance.type}
                      </TextView>
                    </View>
                    <View style={{marginVertical: 15}}>
                      <TextView
                        fontSize={14}
                        color={colors.justGrey}
                        type="light">
                        <FontAwesome5
                          name="circle"
                          color={
                            ambulance.available
                              ? colors.successGreen
                              : colors.warningYellow
                          }
                          size={11}
                          solid
                        />{' '}
                        {ambulance.available ? 'Available' : 'Not Available'}
                      </TextView>
                      <TextView
                        fontSize={14}
                        color={colors.justGrey}
                        type="light">
                        <FontAwesome5
                          name="map-marker-alt"
                          color={colors.justGrey}
                          size={11}
                        />{' '}
                        {ambulance.address}
                      </TextView>
                    </View>

                    <AltPillView>
                      <TextView
                        fontSize={12}
                        color={colors.white}
                        type="regular">
                        {currencyFormatter.format(ambulance.cost)}
                      </TextView>
                    </AltPillView>
                  </View>

                  <View
                    style={{
                      flex: 0.25,

                      alignItems: 'center',
                    }}>
                    <TextView
                      fontSize={14}
                      color={colors.justGrey}
                      type="light">
                      Rating{' '}
                      <FontAwesome5 name="star" color={colors.gold} size={15} />
                    </TextView>
                    <TextView
                      fontSize={40}
                      color={colors.darkGrey}
                      type="regular">
                      4.5
                    </TextView>
                  </View>
                </RowView>
              </BasicView>

              <BasicView>
                <Button
                  loading={loading}
                  onPress={() => makeRequest()}
                  backgroundColor={colors.darkGrey}
                  height={55}
                  elevation={4}>
                  <ButtonText>Request Ambulance</ButtonText>
                </Button>

                <BasicView style={globalStyles.centerView}>
                  <TextView fontSize={12} color={colors.dangerRed}>
                    {message}
                  </TextView>
                </BasicView>
              </BasicView>

              <Border />

              <BasicView style={{marginTop: 15, marginBottom: 25}}>
                <TextView
                  fontSize={26}
                  color={colors.darkGrey}
                  type="tabHeading">
                  About
                </TextView>
                <TextView fontSize={12} color={colors.darkGrey} type="regular">
                  {ambulance.bio}
                </TextView>
              </BasicView>

              {ambulance.reviews.length > 0 && (
                <>
                  <Border />

                  <BasicView style={{marginTop: 15, marginBottom: 25}}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      Ratings
                    </TextView>
                    <View>
                      <Carousel
                        data={ambulance.reviews}
                        renderItem={({item}: {item: {rating: number; comment: string}}) => {
                          return <RatingCardItem item={item} />;
                        }}
                        sliderWidth={width}
                        itemWidth={width - 32}
                        inactiveSlideOpacity={1}
                        inactiveSlideScale={1}
                        sliderHeight={180}
                        itemHeight={160}
                        loop
                      />
                    </View>
                  </BasicView>
                </>
              )}
            </>
          )}
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default ViewAmbulance;
