import React, {useEffect, useState} from 'react';
import {SafeAreaView, ScrollView, View} from 'react-native';
import {ActivityIndicator, RadioButton} from 'react-native-paper';
import {useSelector} from 'react-redux';

import {useAppDispatch} from '../../app/store';
import type {RootState} from '../../app/store';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';

import GooglePlacesInput from '../../components/GooglePlacesInput';
import {globalStyles} from '../../style/global';
import List from '../../components/list/List';
import {RowView} from '../../components/Views';
import {RadioButtonItem} from '../../components/RadioButtonItem';
import {searchAmbulanceNearby} from './ambulanceSlice';
import ListItem from '../../components/list/ListItem';

function Ambulance({navigation}: any) {
  const dispatch = useAppDispatch();

  const {loading, ambulances} = useSelector(
    (state: RootState) => state.ambulance,
  );

  const [results, setResults] = useState<any[]>([]);
  const [type, setType] = useState('');
  const [location, setLocation] = useState({} as any);

  useEffect(() => {
    if (type && location?.lat && location?.lng) {
      console.log('Searching for Ambulances');
      dispatch(
        searchAmbulanceNearby({
          latitude: location.lat,
          longitude: location.lng,
          type: type,
        }),
      );
    }
  }, [type, location, dispatch]);

  useEffect(() => {
    setResults(ambulances || []);
  }, [ambulances]);

  const selectLocation = (locationSelected: any) => {
    console.log('Location selected ::');
    console.log(locationSelected);
    setLocation(locationSelected);
  };

  const renderListItem = ({item}: any) => {
    console.log(item.company_name);
    const name = `${item.company_name}`;
    return (
      <ListItem
        onPress={() => navigation.navigate('ViewAmbulance', {id: item.id})}
        avatarName={name}
        title={name}
        description={item.bio}
      />
    );
  };

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView style={globalStyles.marginTop30}>
            <TextView type="semiBold" color={colors.primaryBlue} fontSize={30}>
              Ambulance
            </TextView>
          </BasicView>

          <BasicView style={globalStyles.marginTop20}>
            <RowView>
              <RadioButtonItem>
                <RadioButton.Item
                  label="Vehicle"
                  color={colors.secondaryOrange}
                  position="leading"
                  value="car"
                  status={type === 'car' ? 'checked' : 'unchecked'}
                  onPress={() => setType('car')}
                />
              </RadioButtonItem>

              <RadioButtonItem>
                <RadioButton.Item
                  label="Helicopter"
                  color={colors.secondaryOrange}
                  position="leading"
                  value="air"
                  status={type === 'air' ? 'checked' : 'unchecked'}
                  onPress={() => setType('air')}
                />
              </RadioButtonItem>
            </RowView>
          </BasicView>

          <BasicView style={globalStyles.marginTop20}>
            <GooglePlacesInput
              setLocation={selectLocation}
              placeholder="What's your location?"
            />
          </BasicView>

          {loading && (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          <BasicView style={globalStyles.marginTop10}>
            {results.length <= 0 && !loading && (
              <TextView
                type="regular"
                color={colors.darkGrey}
                align="center"
                fontSize={12}>
                Couldn't find an ambulance in the selected area
              </TextView>
            )}

            {results.length > 0 && !loading && (
              <>
                <View style={globalStyles.marginTop10}>
                  <TextView
                    type="regular"
                    fontSize={13}
                    color={colors.darkGrey}>
                    Showing results for{' '}
                    <TextView
                      type="semiBold"
                      fontSize={13}
                      color={colors.secondaryOrange}>
                      ambulances
                    </TextView>{' '}
                    around{' '}
                    <TextView
                      type="semiBold"
                      fontSize={13}
                      color={colors.secondaryOrange}>
                      your area
                    </TextView>
                  </TextView>
                </View>
                <List data={results} renderItem={renderListItem} />
              </>
            )}
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default Ambulance;