import React, {useEffect, useState, useCallback} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  ActivityIndicator,
  Switch,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import dayjs from 'dayjs';
import {useSelector} from 'react-redux';
import {useAppDispatch, RootState} from '../../app/store';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import {
  getRequests,
  updateAvailability,
  selectNewRequests,
} from '../consultations/serviceRequestSlice';

function Home({navigation}: any) {
  const dispatch = useAppDispatch();
  const [isSwitching, setIsSwitching] = useState(false);

  const {requestsLoading, actionLoading, isAvailable} = useSelector(
    (state: RootState) => state.serviceRequest,
  );

  const user = useSelector((state: RootState) => state.user.user);
  const newRequests = useSelector(selectNewRequests);

  const providerId = user?.service_provider?.id ?? null;

  useEffect(() => {
    console.log('HOME user =>', user);
    console.log('HOME providerId =>', providerId);
    console.log('HOME isAvailable =>', isAvailable);
  }, [user, providerId, isAvailable]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (providerId && isAvailable) {
      dispatch(getRequests());

      interval = setInterval(() => {
        dispatch(getRequests());
      }, 15000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [dispatch, providerId, isAvailable]);

  const toggleAvailability = useCallback(
    async (value: boolean) => {
      if (!providerId) {
        Alert.alert(
          'Profile Missing',
          'Service provider not found in the logged-in user profile.',
        );
        return;
      }

      if (actionLoading || isSwitching) {
        return;
      }

      const update = async (avail: boolean) => {
        try {
          setIsSwitching(true);
          await dispatch(
            updateAvailability({providerId, isAvailable: avail}),
          ).unwrap();
        } catch (e: any) {
          Alert.alert(
            'Error',
            e?.message || `Failed to go ${avail ? 'online' : 'offline'}`,
          );
        } finally {
          setIsSwitching(false);
        }
      };

      if (!value && isAvailable) {
        Alert.alert('Go Offline?', 'You will stop receiving requests.', [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Go Offline',
            style: 'destructive',
            onPress: () => update(false),
          },
        ]);
      } else {
        update(true);
      }
    },
    [providerId, dispatch, isAvailable, actionLoading, isSwitching],
  );

  if (!user || !user.token) {
    return (
      <SafeAreaView style={styles.centeredScreen}>
        <TextView type="semiBold" fontSize={18} align="center">
          User session not ready
        </TextView>

        <TextView
          fontSize={14}
          color={colors.alsoGrey}
          align="center"
          style={styles.infoText}>
          Please login again.
        </TextView>

        <TouchableOpacity
          onPress={() => navigation.replace('Login')}
          style={styles.primaryActionButton}>
          <TextView color={colors.white} type="semiBold">
            Go to Login
          </TextView>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!providerId) {
    return (
      <SafeAreaView style={styles.centeredScreen}>
        <TextView type="semiBold" fontSize={18} align="center">
          Provider profile not found
        </TextView>

        <TextView
          fontSize={14}
          color={colors.alsoGrey}
          align="center"
          style={styles.infoText}>
          Login succeeded, but this account has no service_provider.id in Redux.
        </TextView>

        <TouchableOpacity
          onPress={() => {
            console.log('HOME DEBUG USER =>', JSON.stringify(user, null, 2));
            Alert.alert(
              'Debug',
              'Check Metro log for HOME DEBUG USER and confirm whether service_provider exists.',
            );
          }}
          style={styles.secondaryActionButton}>
          <TextView color={colors.white} type="semiBold">
            Print User Debug
          </TextView>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.replace('Login')}
          style={styles.backButton}>
          <TextView color={colors.white} type="semiBold">
            Back to Login
          </TextView>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.headerRow}>
        <TextView fontSize={22} type="semiBold">
          Dashboard
        </TextView>

        <View style={styles.switchContainer}>
          <Switch
            value={isAvailable}
            onValueChange={toggleAvailability}
            disabled={actionLoading || isSwitching}
            trackColor={{false: '#f8b4b4', true: '#b6d9ff'}}
            thumbColor={isAvailable ? '#0d6efd' : '#dc3545'}
          />
          <TextView fontSize={12} color={isAvailable ? '#0d6efd' : '#dc3545'}>
            {isSwitching
              ? 'Updating...'
              : isAvailable
                ? 'Available'
                : 'Offline'}
          </TextView>
        </View>
      </View>

      <TextView fontSize={22} type="semiBold">
        New Customer Requests
      </TextView>

      <ScrollView style={styles.requestsScroll}>
        {requestsLoading ? (
          <ActivityIndicator size="large" />
        ) : isAvailable && newRequests.length > 0 ? (
          newRequests.map((item: any) => (
            <TouchableOpacity
              key={item.id}
              onPress={() =>
                navigation.navigate('RequestActionScreen', {request: item})
              }
              style={styles.requestCard}>
              <TextView type="semiBold">
                {item.user?.first_name} {item.user?.last_name}
              </TextView>
              <TextView fontSize={12} color={colors.alsoGrey}>
                {dayjs(item.created_at).format('MMM D, h:mm A')}
              </TextView>
            </TouchableOpacity>
          ))
        ) : (
          <TextView align="center" color={colors.alsoGrey}>
            {isAvailable ? 'No new requests' : 'You are offline'}
          </TextView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  centeredScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.white,
  },
  infoText: {
    marginTop: 8,
  },
  primaryActionButton: {
    marginTop: 20,
    backgroundColor: '#0d6efd',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  secondaryActionButton: {
    marginTop: 20,
    backgroundColor: '#6c757d',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  backButton: {
    marginTop: 12,
    backgroundColor: '#0d6efd',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  screen: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f4f7fb',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchContainer: {
    alignItems: 'center',
  },
  requestsScroll: {
    marginTop: 20,
  },
  requestCard: {
    backgroundColor: '#eaf4ff',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    borderLeftWidth: 5,
    borderLeftColor: '#0d6efd',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
});

export default Home;