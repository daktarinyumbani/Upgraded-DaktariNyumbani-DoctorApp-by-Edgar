import React, {useEffect, useState} from 'react';
import {SafeAreaView, ScrollView, View} from 'react-native';
import {ActivityIndicator} from 'react-native-paper';
import dayjs from 'dayjs';
import {RootStateOrAny, useSelector} from 'react-redux';
import {useAppDispatch} from '../../app/store';

import {BasicView} from '../../components/BasicView';
import List from '../../components/list/List';
import ListItem from '../../components/list/ListItem';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import {globalStyles} from '../../style/global';
import {colors} from '../../utils/colors';
import {getAmbulanceRequests} from '../ambulance/ambulanceSlice';

function AmbulanceRequests({navigation}: any) {
  const [results, setResults] = useState([]);

  const dispatch = useAppDispatch();

  useEffect(() => {
    callGetAmbulanceRequests();
  }, []);

  const callGetAmbulanceRequests = () => {
    dispatch(getAmbulanceRequests());
  };

  const {loading, requests} = useSelector(
    (state: RootStateOrAny) => state.ambulance,
  );

  useEffect(() => {
    setResults(requests);
  }, [requests]);

  const renderListItem = ({item}: any) => {
    const name = `${item.ambulance.company_name}`;
    return (
      <ListItem
        onPress={() =>
          navigation.navigate('ViewAmbulanceRequest', {id: item.id})
        }
        avatarName={name}
        title={name}
        description={`Requested ${item.ambulance.type} ambulance on ${dayjs(
          item.date,
        ).format('dddd, MMMM D, YYYY h:mm A')}`}
      />
    );
  };

  return (
    <SafeAreaView>
      {/* <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps={'handled'}> */}
      <PageContainer>
        <BasicView style={globalStyles.marginTop10}>
          <TextView type="semiBold" color={colors.primaryBlue} fontSize={23}>
            Ambulance Requests
          </TextView>
        </BasicView>

        {results.length <= 0 && !loading && (
          <TextView
            type="regular"
            color={colors.darkGrey}
            align="center"
            fontSize={12}>
            Couldn't find any ambulance requests
          </TextView>
        )}

        {loading && (
          <BasicView style={globalStyles.marginTop30}>
            <ActivityIndicator size={30} color={colors.secondaryOrange} />
          </BasicView>
        )}

        <BasicView>
          {results.length > 0 && !loading && (
            <List
              data={results}
              renderItem={renderListItem}
              refreshCall={callGetAmbulanceRequests}
              refreshing={loading}
            />
          )}
        </BasicView>
      </PageContainer>
      {/* </ScrollView> */}
    </SafeAreaView>
  );
}

export default AmbulanceRequests;
