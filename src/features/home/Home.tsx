import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  ActivityIndicator,
  Switch,
  TouchableOpacity,
  Alert,
  StyleSheet,
  TextInput,
} from 'react-native';
import dayjs from 'dayjs';
import {useSelector} from 'react-redux';
import {useAppDispatch, RootState} from '../../app/store';
import TextView from '../../components/TextView';
import {
  getRequests,
  updateAvailability,
  selectNewRequests,
} from '../consultations/serviceRequestSlice';

type DateFilterType = 'today' | 'week' | 'month' | 'all';

type RequestItem = {
  id: number | string;
  created_at: string;
  request_type?: string;
  service?: {
    name?: string;
  };
  user?: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    email?: string;
  };
};

const palette = {
  primaryBlue: '#1D4ED8',
  deepBlue: '#163EAA',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  deepOrange: '#EA580C',
  lightOrange: '#FFF1E8',
  softOrange: '#FFF7F2',
  white: '#FFFFFF',
  background: '#F7FAFF',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  success: '#0F9D76',
  danger: '#DC2626',
};

function Home({navigation}: any) {
  const dispatch = useAppDispatch();

  const [isSwitching, setIsSwitching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilterType>('today');
  const [showNotificationBanner, setShowNotificationBanner] = useState(false);
  const [unseenCount, setUnseenCount] = useState(0);

  const previousRequestIdsRef = useRef<string[]>([]);

  const {requestsLoading, actionLoading, isAvailable} = useSelector(
    (state: RootState) => state.serviceRequest,
  );

  const user = useSelector((state: RootState) => state.user.user);
  const newRequests = useSelector(selectNewRequests) as RequestItem[];

  const providerId = user?.service_provider?.id ?? null;

  const providerName =
    `${user?.first_name || ''} ${user?.last_name || ''}`.trim() ||
    'Healthcare Provider';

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

  useEffect(() => {
    const currentIds: string[] = (newRequests || []).map((item: RequestItem) =>
      String(item.id),
    );

    if (previousRequestIdsRef.current.length === 0) {
      previousRequestIdsRef.current = currentIds;
      return;
    }

    const incomingIds = currentIds.filter(
      (id: string) => !previousRequestIdsRef.current.includes(id),
    );

    if (incomingIds.length > 0) {
      setUnseenCount(prev => prev + incomingIds.length);
      setShowNotificationBanner(true);
    }

    previousRequestIdsRef.current = currentIds;
  }, [newRequests]);

  const toggleAvailability = useCallback(
    async (value: boolean) => {
      if (!providerId) {
        Alert.alert(
          'Profile Missing',
          'Service provider was not found in the logged-in user profile.',
        );
        return;
      }

      if (actionLoading || isSwitching) {
        return;
      }

      const update = async (available: boolean) => {
        try {
          setIsSwitching(true);
          await dispatch(
            updateAvailability({providerId, isAvailable: available}),
          ).unwrap();
        } catch (e: any) {
          Alert.alert(
            'Error',
            e?.message || `Failed to go ${available ? 'online' : 'offline'}`,
          );
        } finally {
          setIsSwitching(false);
        }
      };

      if (!value && isAvailable) {
        Alert.alert('Go Offline?', 'You will stop receiving new requests.', [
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

  const totalRequests = newRequests?.length || 0;

  const todayRequestsCount = useMemo(() => {
    return (newRequests || []).filter((item: RequestItem) =>
      dayjs(item.created_at).isSame(dayjs(), 'day'),
    ).length;
  }, [newRequests]);

  const filteredRequests = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return (newRequests || []).filter((item: RequestItem) => {
      const fullName =
        `${item?.user?.first_name || ''} ${item?.user?.last_name || ''}`.trim();
      const phone = item?.user?.phone || '';
      const email = item?.user?.email || '';
      const requestType =
        item?.service?.name || item?.request_type || 'Consultation request';

      const matchesSearch =
        !normalizedQuery ||
        fullName.toLowerCase().includes(normalizedQuery) ||
        phone.toLowerCase().includes(normalizedQuery) ||
        email.toLowerCase().includes(normalizedQuery) ||
        String(requestType).toLowerCase().includes(normalizedQuery);

      const requestDate = dayjs(item.created_at);
      const now = dayjs();

      let matchesDate = true;

      if (dateFilter === 'today') {
        matchesDate = requestDate.isSame(now, 'day');
      } else if (dateFilter === 'week') {
        matchesDate = requestDate.isAfter(now.subtract(7, 'day').startOf('day'));
      } else if (dateFilter === 'month') {
        matchesDate = requestDate.isAfter(
          now.subtract(30, 'day').startOf('day'),
        );
      }

      return matchesSearch && matchesDate;
    });
  }, [newRequests, searchQuery, dateFilter]);

  const clearNotificationBanner = () => {
    setShowNotificationBanner(false);
    setUnseenCount(0);
  };

  const renderDateFilterChip = (key: DateFilterType, label: string) => {
    const active = dateFilter === key;

    return (
      <TouchableOpacity
        key={key}
        onPress={() => setDateFilter(key)}
        style={[styles.filterChip, active && styles.filterChipActive]}>
        <TextView
          fontSize={13}
          type={active ? 'semiBold' : 'regular'}
          color={active ? palette.white : palette.primaryBlue}>
          {label}
        </TextView>
      </TouchableOpacity>
    );
  };

  if (!user || !user.token) {
    return (
      <SafeAreaView style={styles.centeredScreen}>
        <TextView type="semiBold" fontSize={18} align="center">
          User session not ready
        </TextView>

        <TextView
          fontSize={14}
          color={palette.textMuted}
          align="center"
          style={styles.infoText}>
          Please log in again.
        </TextView>

        <TouchableOpacity
          onPress={() => navigation.replace('Login')}
          style={styles.primaryActionButton}>
          <TextView color={palette.white} type="semiBold">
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
          color={palette.textMuted}
          align="center"
          style={styles.infoText}>
          Login succeeded, but this account does not have a
          service_provider.id in Redux.
        </TextView>

        <TouchableOpacity
          onPress={() => navigation.replace('Login')}
          style={styles.primaryActionButton}>
          <TextView color={palette.white} type="semiBold">
            Back to Login
          </TextView>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroTextWrap}>
              <TextView fontSize={14} color="#DCE8FF">
                Welcome back
              </TextView>
              <TextView fontSize={25} type="semiBold" color={palette.white}>
                {providerName}
              </TextView>
              <TextView fontSize={13} color="#DCE8FF">
                Attractive and professional healthcare request dashboard
              </TextView>
            </View>

            <View style={styles.heroBadge}>
              <TextView type="semiBold" fontSize={12} color={palette.white}>
                {unseenCount > 99 ? '99+' : unseenCount}
              </TextView>
            </View>
          </View>

          <View style={styles.heroBottomRow}>
            <View style={styles.statusPill}>
              <View
                style={[
                  styles.statusDot,
                  {backgroundColor: isAvailable ? '#22C55E' : '#F97316'},
                ]}
              />
              <TextView fontSize={12} type="semiBold" color={palette.white}>
                {isSwitching
                  ? 'Updating'
                  : isAvailable
                  ? 'Online'
                  : 'Offline'}
              </TextView>
            </View>

            <View style={styles.heroSwitchWrap}>
              <Switch
                value={isAvailable}
                onValueChange={toggleAvailability}
                disabled={actionLoading || isSwitching}
                trackColor={{
                  false: '#FDBA74',
                  true: '#93C5FD',
                }}
                thumbColor={isAvailable ? palette.primaryBlue : palette.primaryOrange}
              />
            </View>
          </View>
        </View>

        {showNotificationBanner && unseenCount > 0 ? (
          <View style={styles.notificationBanner}>
            <View style={styles.notificationIconWrap}>
              <TextView type="semiBold" color={palette.white}>
                !
              </TextView>
            </View>

            <View style={styles.notificationContent}>
              <TextView type="semiBold" fontSize={14} color={palette.textDark}>
                New request alert
              </TextView>
              <TextView fontSize={12} color={palette.textMuted}>
                You have {unseenCount} new request{unseenCount > 1 ? 's' : ''}{' '}
                waiting for review.
              </TextView>
            </View>

            <TouchableOpacity
              onPress={clearNotificationBanner}
              style={styles.notificationButton}>
              <TextView fontSize={12} type="semiBold" color={palette.white}>
                View
              </TextView>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.statCardBlue]}>
            <View style={styles.statAccentBlue} />
            <TextView fontSize={12} color={palette.textMuted}>
              Total New
            </TextView>
            <TextView fontSize={24} type="semiBold" color={palette.primaryBlue}>
              {totalRequests}
            </TextView>
          </View>

          <View style={[styles.statCard, styles.statCardOrange]}>
            <View style={styles.statAccentOrange} />
            <TextView fontSize={12} color={palette.textMuted}>
              Today
            </TextView>
            <TextView fontSize={24} type="semiBold" color={palette.primaryOrange}>
              {todayRequestsCount}
            </TextView>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statAccentBlue} />
            <TextView fontSize={12} color={palette.textMuted}>
              Filtered
            </TextView>
            <TextView fontSize={24} type="semiBold" color={palette.textDark}>
              {filteredRequests.length}
            </TextView>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <TextView fontSize={21} type="semiBold" color={palette.textDark}>
            Customer Requests
          </TextView>
          <TextView fontSize={12} color={palette.textMuted}>
            Search, filter, and handle requests quickly
          </TextView>
        </View>

        <View style={styles.searchBox}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name, phone, email, or request type"
            placeholderTextColor="#9AA9BD"
            style={styles.searchInput}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}>
          {renderDateFilterChip('today', 'Today')}
          {renderDateFilterChip('week', 'Last 7 days')}
          {renderDateFilterChip('month', 'Last 30 days')}
          {renderDateFilterChip('all', 'All')}
        </ScrollView>

        {requestsLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={palette.primaryOrange} />
            <TextView fontSize={13} color={palette.textMuted} style={styles.loadingText}>
              Loading requests...
            </TextView>
          </View>
        ) : !isAvailable ? (
          <View style={styles.emptyStateCard}>
            <TextView type="semiBold" fontSize={16} color={palette.textDark}>
              You are offline
            </TextView>
            <TextView
              fontSize={13}
              color={palette.textMuted}
              style={styles.emptyStateText}>
              Turn on availability to start receiving new customer requests.
            </TextView>
          </View>
        ) : filteredRequests.length > 0 ? (
          filteredRequests.map((item: RequestItem) => {
            const customerName =
              `${item?.user?.first_name || ''} ${
                item?.user?.last_name || ''
              }`.trim() || 'Unknown customer';

            const requestType =
              item?.service?.name ||
              item?.request_type ||
              'Consultation request';

            const contactInfo =
              item?.user?.phone || item?.user?.email || 'No contact provided';

            return (
              <TouchableOpacity
                key={item.id}
                onPress={() =>
                  navigation.navigate('RequestActionScreen', {request: item})
                }
                style={styles.requestCard}>
                <View style={styles.requestCardTop}>
                  <View style={styles.avatarCircle}>
                    <TextView type="semiBold" color={palette.white}>
                      {customerName.charAt(0).toUpperCase()}
                    </TextView>
                  </View>

                  <View style={styles.requestMainInfo}>
                    <TextView type="semiBold" fontSize={16} color={palette.textDark}>
                      {customerName}
                    </TextView>
                    <TextView fontSize={12} color={palette.textMuted}>
                      {contactInfo}
                    </TextView>
                  </View>

                  <View style={styles.newBadge}>
                    <TextView fontSize={11} type="semiBold" color={palette.deepOrange}>
                      NEW
                    </TextView>
                  </View>
                </View>

                <View style={styles.requestMetaRow}>
                  <View style={styles.typePill}>
                    <TextView fontSize={12} type="semiBold" color={palette.primaryBlue}>
                      {requestType}
                    </TextView>
                  </View>

                  <TextView fontSize={12} color={palette.textMuted}>
                    {dayjs(item.created_at).format('MMM D, YYYY • h:mm A')}
                  </TextView>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.footerAction}>
                    <TextView fontSize={12} type="semiBold" color={palette.primaryOrange}>
                      View and handle request
                    </TextView>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={styles.emptyStateCard}>
            <TextView type="semiBold" fontSize={16} color={palette.textDark}>
              No matching requests
            </TextView>
            <TextView
              fontSize={13}
              color={palette.textMuted}
              style={styles.emptyStateText}>
              Try another search keyword or choose a different date filter.
            </TextView>
          </View>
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
    backgroundColor: palette.background,
  },
  infoText: {
    marginTop: 8,
  },
  primaryActionButton: {
    marginTop: 20,
    backgroundColor: palette.primaryOrange,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
  },
  heroCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 5,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroTextWrap: {
    flex: 1,
    paddingRight: 12,
  },
  heroBadge: {
    minWidth: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.primaryOrange,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  heroBottomRow: {
    marginTop: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  heroSwitchWrap: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  notificationBanner: {
    backgroundColor: palette.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE2CF',
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  notificationIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.primaryOrange,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationButton: {
    backgroundColor: palette.primaryBlue,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: palette.white,
    marginHorizontal: 4,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  statCardBlue: {
    backgroundColor: '#F7FAFF',
  },
  statCardOrange: {
    backgroundColor: '#FFF9F5',
  },
  statAccentBlue: {
    width: 34,
    height: 4,
    borderRadius: 999,
    backgroundColor: palette.primaryBlue,
    marginBottom: 10,
  },
  statAccentOrange: {
    width: 34,
    height: 4,
    borderRadius: 999,
    backgroundColor: palette.primaryOrange,
    marginBottom: 10,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  searchBox: {
    backgroundColor: palette.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  searchInput: {
    height: 52,
    color: palette.textDark,
    fontSize: 14,
  },
  filtersRow: {
    paddingBottom: 8,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: '#D8E4F5',
    marginRight: 10,
  },
  filterChipActive: {
    backgroundColor: palette.primaryOrange,
    borderColor: palette.primaryOrange,
  },
  loadingWrap: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
  },
  requestCard: {
    backgroundColor: palette.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  requestCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  requestMainInfo: {
    flex: 1,
  },
  newBadge: {
    backgroundColor: palette.lightOrange,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  requestMetaRow: {
    marginTop: 2,
  },
  typePill: {
    alignSelf: 'flex-start',
    backgroundColor: palette.lightBlue,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    marginBottom: 10,
  },
  cardFooter: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F8',
    paddingTop: 12,
  },
  footerAction: {
    alignSelf: 'flex-start',
    backgroundColor: palette.softOrange,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  emptyStateCard: {
    backgroundColor: palette.white,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: palette.border,
  },
  emptyStateText: {
    marginTop: 8,
    textAlign: 'center',
  },
});

export default Home;