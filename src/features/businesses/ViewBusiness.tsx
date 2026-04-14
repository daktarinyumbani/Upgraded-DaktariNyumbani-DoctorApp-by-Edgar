import React, {useEffect} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  ActivityIndicator,
  Linking,
} from 'react-native';
import styled from 'styled-components/native';

import {useAppDispatch, useAppSelector} from '../../app/store';

import {BasicView} from '../../components/BasicView';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';

import {globalStyles} from '../../style/global';
import {colors} from '../../utils/colors';
import Avatar from '../../components/Avatar';
import Button from '../../components/Button';
import {getBusiness} from './businessesSlice';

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

const Border = styled.View`
  border-bottom-width: 1px;
  border-bottom-color: ${colors.alsoLightGrey};
`;

function ViewBusiness({route}: any) {
  const {id} = route.params;
  const dispatch = useAppDispatch();

  const {loading, business} = useAppSelector(state => state.businesses);

  useEffect(() => {
    dispatch(getBusiness({id}));
  }, [dispatch, id]);

  const handleGetDirections = async () => {
    if (!business?.latitude || !business?.longitude) {
      return;
    }

    const url = `geo:${business.latitude},${business.longitude}`;

    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    }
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

          {!!business && !loading && (
            <>
              <ProfileHeaderContainer>
                <ProfileHeader>
                  <ProfileAvatarContainer>
                    <Avatar name={business.name} dimensions={120} />
                  </ProfileAvatarContainer>
                </ProfileHeader>
              </ProfileHeaderContainer>

              <BasicView>
                <TextView
                  fontSize="26"
                  color={colors.darkGrey}
                  type="tabHeading">
                  {business.name}
                </TextView>

                <View style={{marginTop: 10}}>
                  <TextView
                    fontSize="14"
                    color={colors.secondaryOrange}
                    type="semiBold">
                    {business.type}
                  </TextView>
                </View>
              </BasicView>

              <BasicView>
                <TextView
                  fontSize="13"
                  color={colors.darkGrey}
                  type="regular">
                  {business.bio}
                </TextView>
              </BasicView>

              <BasicView>
                <Button
                  loading={loading}
                  onPress={() => {
                    void handleGetDirections();
                  }}
                  backgroundColor={colors.darkGrey}
                  height={55}
                  elevation={4}
                  title="Get Directions"
                />
              </BasicView>

              <Border />
            </>
          )}
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default ViewBusiness;