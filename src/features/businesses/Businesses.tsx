import React, {useEffect, useCallback} from 'react';
import {SafeAreaView, ActivityIndicator} from 'react-native';
import {useAppDispatch, useAppSelector} from '../../app/store';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';

import {globalStyles} from '../../style/global';
import List from '../../components/list/List';
import {getBusinesses} from './businessesSlice';
import ListItem from '../../components/list/ListItem';

function Businesses({navigation}: any) {
  const dispatch = useAppDispatch();

  const {loading, businesses} = useAppSelector(state => state.businesses);

  const callGetBusinesses = useCallback(() => {
    dispatch(getBusinesses());
  }, [dispatch]);

  useEffect(() => {
    callGetBusinesses();
  }, [callGetBusinesses]);

  const renderListItem = ({item}: any) => {
    const name = item.name;

    return (
      <ListItem
        onPress={() => navigation.navigate('ViewBusiness', {id: item.id})}
        avatarName={name}
        title={name}
        description={item.bio}
      />
    );
  };

  return (
    <SafeAreaView>
      <PageContainer>
        <BasicView style={globalStyles.marginTop30}>
          <TextView type="semiBold" color={colors.primaryBlue} fontSize="20">
            Pharmacy / Insurance / Dialysis
          </TextView>
        </BasicView>

        {loading && (
          <BasicView style={globalStyles.marginTop30}>
            <ActivityIndicator size={30} color={colors.secondaryOrange} />
          </BasicView>
        )}

        <BasicView>
          {businesses.length > 0 && !loading && (
            <List
              data={businesses}
              renderItem={renderListItem}
              refreshCall={callGetBusinesses}
              refreshing={loading}
            />
          )}
        </BasicView>
      </PageContainer>
    </SafeAreaView>
  );
}

export default Businesses;