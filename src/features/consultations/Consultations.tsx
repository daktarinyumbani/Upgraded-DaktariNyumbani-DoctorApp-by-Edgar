import React, {useCallback} from 'react';
import {SafeAreaView, StyleSheet, TouchableOpacity, View} from 'react-native';
import {ActivityIndicator} from 'react-native-paper';
import dayjs from 'dayjs';
import {useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import {useAppDispatch} from '../../app/store';

import {BasicView} from '../../components/BasicView';
import List from '../../components/list/List';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import {getRequests, selectHandledRequests} from './serviceRequestSlice';

function Consultations({navigation}: any) {
  const dispatch = useAppDispatch();
  const results = useSelector(selectHandledRequests) || [];
  const {loading} = useSelector((state: any) => state.serviceRequest);

  useFocusEffect(
    useCallback(() => {
      dispatch(getRequests());
    }, [dispatch]),
  );

  const renderListItem = ({item}: any) => {
    const user = item?.service_provider?.user;

    const firstName = user?.first_name ?? '';
    const lastName = user?.last_name ?? '';
    const fullName = `${firstName} ${lastName}`.trim() || 'Unknown Provider';

    const initials =
      `${firstName.charAt(0)}${lastName.charAt(0)}`.trim().toUpperCase() || 'UP';

    const serviceName = item?.service?.name ?? 'Service';
    const consultationDate = item?.date
      ? dayjs(item.date).format('dddd, MMM D, YYYY • h:mm A')
      : 'Date not available';

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.card}
        onPress={() => navigation.navigate('ViewConsultation', {id: item.id})}>
        <View style={styles.cardRow}>
          <View style={styles.avatar}>
            <TextView type="semiBold" color="#FFFFFF" fontSize={13}>
              {initials}
            </TextView>
          </View>

          <View style={styles.cardContent}>
            <View style={styles.topRow}>
              <TextView type="semiBold" color={colors.primaryBlue} fontSize={15}>
                {fullName}
              </TextView>

              <View style={styles.badge}>
                <TextView
                  type="semiBold"
                  color={colors.secondaryOrange}
                  fontSize={10}>
                  Handled
                </TextView>
              </View>
            </View>

            <TextView color={colors.alsoGrey} fontSize={12}>
              {serviceName}
            </TextView>

            <TextView color={colors.alsoGrey} fontSize={11}>
              {consultationDate}
            </TextView>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <PageContainer>
        <BasicView style={styles.headerWrap}>
          <TextView type="semiBold" color={colors.primaryBlue} fontSize={23}>
            Requests & Consultations
          </TextView>
        </BasicView>

        {loading ? (
          <BasicView style={styles.loaderWrap}>
            <ActivityIndicator size={30} color={colors.secondaryOrange} />
          </BasicView>
        ) : results.length > 0 ? (
          <BasicView style={styles.listWrap}>
            <List
              data={results}
              renderItem={renderListItem}
              refreshing={loading}
              refreshCall={() => dispatch(getRequests())}
            />
          </BasicView>
        ) : (
          <BasicView style={styles.emptyWrap}>
            <TextView align="center" color={colors.alsoGrey} fontSize={14}>
              No handled consultations yet
            </TextView>
          </BasicView>
        )}
      </PageContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F8FB',
  },
  headerWrap: {
    marginTop: 10,
    marginBottom: 12,
  },
  loaderWrap: {
    marginTop: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listWrap: {
    paddingBottom: 10,
  },
  emptyWrap: {
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 2},
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  cardContent: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  badge: {
    backgroundColor: 'rgba(255, 153, 0, 0.12)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 20,
    marginLeft: 8,
  },
});

export default Consultations;