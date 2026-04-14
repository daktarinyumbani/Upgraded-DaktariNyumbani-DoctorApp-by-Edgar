import React, {useCallback, useEffect, useState} from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  View,
  StyleSheet,
} from 'react-native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {useAppDispatch, useAppSelector} from '../../../app/store';

import {BasicView} from '../../../components/BasicView';
import {PageContainer} from '../../../components/PageContainer';
import TextView from '../../../components/TextView';

import {globalStyles} from '../../../style/global';
import {colors} from '../../../utils/colors';
import FilterModal from './modals/FilterModal';
import List from '../../../components/list/List';
import ListItem from '../../../components/list/ListItem';
import {getCategories, searchNearby} from '../servicesSlice';

function Search({navigation, route}: any) {
  const dispatch = useAppDispatch();
  const {currentService} = route.params ?? {};

  const {loading, categories, providers} = useAppSelector(
    state => state.services,
  );

  const [isModalVisible, setModalVisible] = useState(false);
  const [specialty, setSpecialty] = useState<any | null>(null);
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [service, setService] = useState<any | null>(currentService ?? null);
  const [location, setLocation] = useState<any | null>(null);
  const [results, setResults] = useState<any[]>([]);

  const toggleModal = useCallback(() => {
    setModalVisible(prev => !prev);
  }, []);

  useEffect(() => {
    dispatch(getCategories());
  }, [dispatch]);

  useEffect(() => {
    setModalVisible(true);
  }, []);

  useEffect(() => {
    setResults(providers ?? []);
  }, [providers]);

  useEffect(() => {
    if (currentService) {
      setService(currentService);
    }
  }, [currentService]);

  useEffect(() => {
    if (specialty?.id && location?.lat && location?.lng && service?.key) {
      dispatch(
        searchNearby({
          latitude: location.lat,
          longitude: location.lng,
          service: service.key,
          specialty: specialty.id,
        }),
      );
      return;
    }

    setResults([]);
  }, [dispatch, specialty, location, service]);

  const selectService = useCallback((serviceSelected: any | null) => {
    setService(serviceSelected);

    if (!serviceSelected) {
      setResults([]);
    }
  }, []);

  const selectCategory = useCallback((categorySelected: any | null) => {
    if (!categorySelected) {
      setSpecialties([]);
      setSpecialty(null);
      setResults([]);
      return;
    }

    setSpecialties(categorySelected?.specialties ?? []);
    setSpecialty(null);
  }, []);

  const selectSpecialty = useCallback((specialtySelected: any | null) => {
    setSpecialty(specialtySelected);

    if (specialtySelected) {
      setModalVisible(false);
      return;
    }

    setResults([]);
  }, []);

  const selectLocation = useCallback((locationSelected: any | null) => {
    setLocation(locationSelected);

    if (!locationSelected) {
      setResults([]);
    }
  }, []);

  const renderListItem = useCallback(
    ({item}: any) => {
      const name = `${item.user.first_name} ${item.user.last_name}`;

      return (
        <ListItem
          onPress={() =>
            navigation.navigate('Profile', {id: item.id, service})
          }
          avatarName={name}
          title={name}
          description={item.bio}
        />
      );
    },
    [navigation, service],
  );

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView style={globalStyles.marginTop20}>
            <TextView type="semiBold" color={colors.primaryBlue} fontSize={30}>
              Find a doctor
            </TextView>
          </BasicView>

          <BasicView>
            <View>
              <TouchableOpacity
                style={[
                  globalStyles.smallTransparentButton,
                  styles.filterButton,
                ]}
                onPress={toggleModal}>
                <View style={styles.filterButtonContent}>
                  <FontAwesome5
                    name="filter"
                    iconStyle="solid"
                    color={colors.white}
                    size={16}
                  />
                  <TextView
                    type="semiBold"
                    fontSize={16}
                    color={colors.white}>
                    {'  '}Filter Doctors
                  </TextView>
                </View>
              </TouchableOpacity>
            </View>

            {results.length > 0 && (
              <View style={globalStyles.marginTop10}>
                <TextView type="regular" fontSize={13} color={colors.darkGrey}>
                  Showing results for{' '}
                  <TextView
                    type="semiBold"
                    fontSize={13}
                    color={colors.secondaryOrange}>
                    {service?.name ?? 'selected service'}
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
            )}
          </BasicView>

          {loading && (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          <BasicView>
            {results.length > 0 && (
              <List data={results} renderItem={renderListItem} />
            )}
          </BasicView>
        </PageContainer>
      </ScrollView>

      <FilterModal
        cancel={toggleModal}
        categories={categories}
        specialties={specialties}
        visible={isModalVisible}
        service={service}
        selectSpecialty={selectSpecialty}
        selectCategory={selectCategory}
        selectService={selectService}
        selectLocation={selectLocation}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  filterButton: {
    backgroundColor: colors.secondaryOrange,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  filterButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default Search;