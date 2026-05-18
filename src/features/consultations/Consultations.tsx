import React, {useCallback, useMemo, useState} from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  Text,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useFocusEffect} from '@react-navigation/native';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import dayjs from 'dayjs';
import {useSelector} from 'react-redux';

import {useAppDispatch, RootState} from '../../app/store';
import {BasicView} from '../../components/BasicView';
import List from '../../components/list/List';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import {getRequests, selectHandledRequests} from './serviceRequestSlice';

type DateFilterType = 'all' | 'today' | 'week' | 'month';
type SortType = 'latest' | 'oldest';

type ConsultationItem = {
  id?: number | string;
  date?: string;
  created_at?: string;
  updated_at?: string;
  handled_at?: string;
  accepted_at?: string;
  completed_at?: string;
  finished_at?: string;
  responded_at?: string;
  status?: string;
  request_type?: string;
  service?: {
    name?: string;
  };
  service_provider?: {
    user?: {
      first_name?: string;
      last_name?: string;
      phone?: string;
    };
  };
  user?: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    email?: string;
  };
};

const DRAWER_CONSULTATIONS_ROUTE_NAME = 'Consultations';
const VIEW_CONSULTATION_ROUTE_NAME = 'ViewConsultation';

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
};

function Consultations({navigation}: any) {
  const dispatch = useAppDispatch();

  const results = useSelector(selectHandledRequests) as ConsultationItem[];

  const {requestsLoading} = useSelector(
    (state: RootState) => state.serviceRequest,
  );

  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [draftSearchQuery, setDraftSearchQuery] = useState('');

  const [dateFilter, setDateFilter] = useState<DateFilterType>('all');
  const [draftDateFilter, setDraftDateFilter] = useState<DateFilterType>('all');

  const [sortType, setSortType] = useState<SortType>('latest');
  const [draftSortType, setDraftSortType] = useState<SortType>('latest');

  useFocusEffect(
    useCallback(() => {
      dispatch(getRequests());
    }, [dispatch]),
  );

  const getHandledTime = useCallback((item: ConsultationItem) => {
    const record = item as any;

    return (
      record?.handled_at ||
      record?.completed_at ||
      record?.finished_at ||
      record?.accepted_at ||
      record?.responded_at ||
      record?.pivot?.handled_at ||
      record?.pivot?.completed_at ||
      record?.service_request_provider?.handled_at ||
      record?.service_request_provider?.completed_at ||
      record?.updated_at ||
      record?.date ||
      record?.created_at ||
      ''
    );
  }, []);

  const formatHandledTime = useCallback(
    (item: ConsultationItem) => {
      const rawTime = getHandledTime(item);

      if (!rawTime) {
        return 'Handled time not available';
      }

      const parsedTime = dayjs(rawTime);

      if (!parsedTime.isValid()) {
        return 'Handled time not available';
      }

      return parsedTime.format('dddd, MMM D, YYYY • h:mm A');
    },
    [getHandledTime],
  );

  const totalHandled = results?.length || 0;

  const filteredResults = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const now = dayjs();

    const filtered = (results || []).filter(item => {
      const providerUser = item?.service_provider?.user;
      const customerUser = item?.user;

      const providerName =
        `${providerUser?.first_name || ''} ${
          providerUser?.last_name || ''
        }`.trim();

      const customerName =
        `${customerUser?.first_name || ''} ${
          customerUser?.last_name || ''
        }`.trim();

      const serviceName = item?.service?.name || '';
      const requestType = item?.request_type || '';
      const customerPhone = customerUser?.phone || '';
      const customerEmail = customerUser?.email || '';
      const providerPhone = providerUser?.phone || '';
      const id = String(item?.id || '');

      const handledTime = getHandledTime(item);

      const searchableText = [
        id,
        providerName,
        customerName,
        serviceName,
        requestType,
        customerPhone,
        customerEmail,
        providerPhone,
        item?.status || '',
        handledTime,
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch =
        !normalizedQuery || searchableText.includes(normalizedQuery);

      const itemDate = handledTime ? dayjs(handledTime) : null;

      let matchesDate = true;

      if (dateFilter === 'today') {
        matchesDate = !!itemDate && itemDate.isSame(now, 'day');
      }

      if (dateFilter === 'week') {
        matchesDate =
          !!itemDate && itemDate.isAfter(now.subtract(7, 'day').startOf('day'));
      }

      if (dateFilter === 'month') {
        matchesDate =
          !!itemDate &&
          itemDate.isAfter(now.subtract(30, 'day').startOf('day'));
      }

      return matchesSearch && matchesDate;
    });

    filtered.sort((a, b) => {
      const dateA = dayjs(getHandledTime(a)).valueOf() || 0;
      const dateB = dayjs(getHandledTime(b)).valueOf() || 0;

      if (sortType === 'oldest') {
        return dateA - dateB;
      }

      return dateB - dateA;
    });

    return filtered;
  }, [results, searchQuery, dateFilter, sortType, getHandledTime]);

  const latestHandledDate = useMemo(() => {
    if (!results?.length) {
      return 'No recent consultation';
    }

    const validTimes = results
      .map(item => getHandledTime(item))
      .filter(Boolean)
      .sort((a, b) => dayjs(b).valueOf() - dayjs(a).valueOf());

    if (!validTimes.length) {
      return 'Handled time not available';
    }

    return dayjs(validTimes[0]).format('MMM D, YYYY • h:mm A');
  }, [results, getHandledTime]);

  const activeFilterCount = useMemo(() => {
    let count = 0;

    if (searchQuery.trim()) {
      count += 1;
    }

    if (dateFilter !== 'all') {
      count += 1;
    }

    if (sortType !== 'latest') {
      count += 1;
    }

    return count;
  }, [searchQuery, dateFilter, sortType]);

  const openSearchModal = useCallback(() => {
    setDraftSearchQuery(searchQuery);
    setSearchModalVisible(true);
  }, [searchQuery]);

  const applySearch = useCallback(() => {
    setSearchQuery(draftSearchQuery.trim());
    setSearchModalVisible(false);
  }, [draftSearchQuery]);

  const clearSearch = useCallback(() => {
    setDraftSearchQuery('');
    setSearchQuery('');
    setSearchModalVisible(false);
  }, []);

  const openFilterModal = useCallback(() => {
    setDraftDateFilter(dateFilter);
    setDraftSortType(sortType);
    setFilterModalVisible(true);
  }, [dateFilter, sortType]);

  const applyFilters = useCallback(() => {
    setDateFilter(draftDateFilter);
    setSortType(draftSortType);
    setFilterModalVisible(false);
  }, [draftDateFilter, draftSortType]);

  const clearFilters = useCallback(() => {
    setDraftDateFilter('all');
    setDraftSortType('latest');
    setDateFilter('all');
    setSortType('latest');
    setFilterModalVisible(false);
  }, []);

  const clearAllSearchAndFilters = useCallback(() => {
    setSearchQuery('');
    setDraftSearchQuery('');
    setDateFilter('all');
    setDraftDateFilter('all');
    setSortType('latest');
    setDraftSortType('latest');
  }, []);

  const openViewConsultation = useCallback(
    (item: ConsultationItem) => {
      if (!item?.id) {
        Alert.alert(
          'Consultation Error',
          'This consultation does not have a valid ID.',
        );
        return;
      }

      const params = {
        id: item.id,
        consultationId: item.id,
        consultation: item,
      };

      const currentRouteNames = navigation.getState?.()?.routeNames || [];

      if (currentRouteNames.includes(VIEW_CONSULTATION_ROUTE_NAME)) {
        navigation.navigate(VIEW_CONSULTATION_ROUTE_NAME, params);
        return;
      }

      const parentNavigation = navigation.getParent?.();
      const drawerNavigation = parentNavigation?.getParent?.();

      if (drawerNavigation) {
        drawerNavigation.navigate(DRAWER_CONSULTATIONS_ROUTE_NAME, {
          screen: VIEW_CONSULTATION_ROUTE_NAME,
          params,
        });
        return;
      }

      if (parentNavigation) {
        parentNavigation.navigate(DRAWER_CONSULTATIONS_ROUTE_NAME, {
          screen: VIEW_CONSULTATION_ROUTE_NAME,
          params,
        });
        return;
      }

      navigation.navigate(DRAWER_CONSULTATIONS_ROUTE_NAME, {
        screen: VIEW_CONSULTATION_ROUTE_NAME,
        params,
      });
    },
    [navigation],
  );

  const renderOptionButton = (
    label: string,
    active: boolean,
    onPress: () => void,
  ) => (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={onPress}
      style={[styles.optionButton, active && styles.optionButtonActive]}>
      <Text
        style={[
          styles.optionButtonText,
          active && styles.optionButtonTextActive,
        ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderListItem = ({item}: {item: ConsultationItem}) => {
    const providerUser = item?.service_provider?.user;
    const customerUser = item?.user;

    const providerFirstName = providerUser?.first_name ?? '';
    const providerLastName = providerUser?.last_name ?? '';

    const providerFullName =
      `${providerFirstName} ${providerLastName}`.trim() || 'Unknown Provider';

    const customerFirstName = customerUser?.first_name ?? '';
    const customerLastName = customerUser?.last_name ?? '';

    const customerFullName =
      `${customerFirstName} ${customerLastName}`.trim() ||
      'Customer not available';

    const initials =
      `${providerFirstName.charAt(0)}${providerLastName.charAt(0)}`
        .trim()
        .toUpperCase() || 'HP';

    const serviceName = item?.service?.name ?? 'Healthcare Service';
    const handledTime = formatHandledTime(item);

    return (
      <TouchableOpacity
        activeOpacity={0.88}
        style={styles.card}
        onPress={() => openViewConsultation(item)}>
        <View style={styles.cardRow}>
          <View style={styles.avatar}>
            <TextView type="semiBold" color={palette.white} fontSize={13}>
              {initials}
            </TextView>
          </View>

          <View style={styles.cardContent}>
            <View style={styles.topRow}>
              <TextView type="semiBold" color={palette.textDark} fontSize={16}>
                {providerFullName}
              </TextView>

              <View style={styles.badge}>
                <TextView
                  type="semiBold"
                  color={palette.deepOrange}
                  fontSize={10}>
                  Handled
                </TextView>
              </View>
            </View>

            <TextView color={palette.primaryBlue} fontSize={13} type="semiBold">
              {serviceName}
            </TextView>

            <TextView color={palette.textMuted} fontSize={12}>
              Customer: {customerFullName}
            </TextView>

            <TextView color={palette.textMuted} fontSize={11}>
              Handled: {handledTime}
            </TextView>

            <View style={styles.cardFooter}>
              <TextView
                color={palette.primaryOrange}
                fontSize={12}
                type="semiBold">
                View consultation details
              </TextView>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <PageContainer>
        <BasicView>
          <View style={styles.headerCard}>
            <View style={styles.headerIconWrap}>
              <Icon name="activity" color={palette.white} size={22} />
            </View>

            <View style={styles.headerTextWrap}>
              <TextView fontSize={14} color="#DCE8FF">
                Consultation History
              </TextView>

              <TextView type="semiBold" color={palette.white} fontSize={24}>
                Requests & Consultations
              </TextView>

              <TextView fontSize={13} color="#DCE8FF">
                Review consultations by the time they were handled
              </TextView>
            </View>
          </View>
        </BasicView>

        <BasicView>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View style={styles.statAccentBlue} />

              <TextView fontSize={12} color={palette.textMuted}>
                Total Handled
              </TextView>

              <TextView
                fontSize={24}
                type="semiBold"
                color={palette.primaryBlue}>
                {totalHandled}
              </TextView>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statAccentOrange} />

              <TextView fontSize={12} color={palette.textMuted}>
                Showing
              </TextView>

              <TextView
                fontSize={24}
                type="semiBold"
                color={palette.primaryOrange}>
                {filteredResults.length}
              </TextView>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statAccentBlue} />

              <TextView fontSize={12} color={palette.textMuted}>
                Latest Handled
              </TextView>

              <TextView
                fontSize={12}
                type="semiBold"
                color={palette.textDark}
                numberOfLines={2}>
                {latestHandledDate}
              </TextView>
            </View>
          </View>
        </BasicView>

        <BasicView style={styles.controlPanel}>
          <TouchableOpacity
            activeOpacity={0.78}
            onPress={openSearchModal}
            style={styles.controlButton}>
            <Icon name="search" color={palette.primaryBlue} size={18} />

            <TextView
              fontSize={13}
              type="semiBold"
              color={palette.primaryBlue}
              style={styles.controlButtonText}>
              Search
            </TextView>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.78}
            onPress={openFilterModal}
            style={styles.controlButton}>
            <Icon name="sliders" color={palette.primaryOrange} size={18} />

            <TextView
              fontSize={13}
              type="semiBold"
              color={palette.primaryOrange}
              style={styles.controlButtonText}>
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </TextView>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.78}
            onPress={() => dispatch(getRequests())}
            style={styles.refreshButton}>
            <Icon name="refresh-cw" color={palette.textMuted} size={18} />
          </TouchableOpacity>
        </BasicView>

        {(searchQuery || dateFilter !== 'all' || sortType !== 'latest') && (
          <BasicView style={styles.activeFiltersWrap}>
            {searchQuery ? (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>Search: {searchQuery}</Text>
              </View>
            ) : null}

            {dateFilter !== 'all' ? (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>
                  Handled:{' '}
                  {dateFilter === 'week'
                    ? 'Last 7 days'
                    : dateFilter === 'month'
                    ? 'Last 30 days'
                    : 'Today'}
                </Text>
              </View>
            ) : null}

            {sortType !== 'latest' ? (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>Sort: Oldest first</Text>
              </View>
            ) : null}
          </BasicView>
        )}

        <BasicView style={styles.sectionHeader}>
          <TextView type="semiBold" color={palette.textDark} fontSize={18}>
            Handled Consultations
          </TextView>

          <TextView color={palette.textMuted} fontSize={12}>
            Sorted and filtered by handled time
          </TextView>
        </BasicView>

        {requestsLoading ? (
          <BasicView style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={palette.primaryOrange} />

            <TextView color={palette.textMuted} style={styles.loaderText}>
              Loading consultations...
            </TextView>
          </BasicView>
        ) : filteredResults.length > 0 ? (
          <BasicView style={styles.listWrap}>
            <List
              data={filteredResults}
              renderItem={renderListItem}
              refreshing={requestsLoading}
              refreshCall={() => dispatch(getRequests())}
            />
          </BasicView>
        ) : (
          <BasicView style={styles.emptyWrap}>
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Icon name="file-text" color={palette.primaryBlue} size={24} />
              </View>

              <TextView type="semiBold" color={palette.textDark} fontSize={18}>
                No consultations found
              </TextView>

              <TextView
                align="center"
                color={palette.textMuted}
                fontSize={13}
                style={styles.emptyText}>
                Try changing your search keyword or handled-time filter.
              </TextView>

              <TouchableOpacity
                activeOpacity={0.78}
                onPress={clearAllSearchAndFilters}
                style={styles.clearAllButton}>
                <Text style={styles.clearAllText}>Clear Search & Filters</Text>
              </TouchableOpacity>
            </View>
          </BasicView>
        )}
      </PageContainer>

      <Modal
        visible={searchModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSearchModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View style={styles.modalIconBlue}>
                <Icon name="search" color={palette.primaryBlue} size={20} />
              </View>

              <View style={styles.modalTitleWrap}>
                <TextView
                  fontSize={19}
                  color={palette.textDark}
                  type="semiBold">
                  Search Consultations
                </TextView>

                <TextView fontSize={12} color={palette.textMuted}>
                  Search by patient, provider, service, phone, ID, or handled time.
                </TextView>
              </View>
            </View>

            <View style={styles.searchInputBox}>
              <Icon name="search" color={palette.textMuted} size={18} />

              <TextInput
                value={draftSearchQuery}
                onChangeText={setDraftSearchQuery}
                placeholder="Type search keyword..."
                placeholderTextColor="#94A3B8"
                style={styles.searchInput}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                activeOpacity={0.78}
                onPress={clearSearch}
                style={styles.secondaryModalButton}>
                <Text style={styles.secondaryModalButtonText}>Clear</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.78}
                onPress={applySearch}
                style={styles.primaryModalButton}>
                <Text style={styles.primaryModalButtonText}>Apply Search</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View style={styles.modalIconOrange}>
                <Icon name="sliders" color={palette.primaryOrange} size={20} />
              </View>

              <View style={styles.modalTitleWrap}>
                <TextView
                  fontSize={19}
                  color={palette.textDark}
                  type="semiBold">
                  Filter Consultations
                </TextView>

                <TextView fontSize={12} color={palette.textMuted}>
                  Filter records by the time they were handled.
                </TextView>
              </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Handled Time</Text>

                <View style={styles.optionGrid}>
                  {renderOptionButton('All', draftDateFilter === 'all', () =>
                    setDraftDateFilter('all'),
                  )}

                  {renderOptionButton('Today', draftDateFilter === 'today', () =>
                    setDraftDateFilter('today'),
                  )}

                  {renderOptionButton(
                    'Last 7 days',
                    draftDateFilter === 'week',
                    () => setDraftDateFilter('week'),
                  )}

                  {renderOptionButton(
                    'Last 30 days',
                    draftDateFilter === 'month',
                    () => setDraftDateFilter('month'),
                  )}
                </View>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Sort Results</Text>

                <View style={styles.optionGrid}>
                  {renderOptionButton(
                    'Latest handled first',
                    draftSortType === 'latest',
                    () => setDraftSortType('latest'),
                  )}

                  {renderOptionButton(
                    'Oldest handled first',
                    draftSortType === 'oldest',
                    () => setDraftSortType('oldest'),
                  )}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                activeOpacity={0.78}
                onPress={clearFilters}
                style={styles.secondaryModalButton}>
                <Text style={styles.secondaryModalButtonText}>Reset</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.78}
                onPress={applyFilters}
                style={styles.primaryModalButton}>
                <Text style={styles.primaryModalButtonText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  headerCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 26,
    paddingVertical: 20,
    paddingHorizontal: 18,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    elevation: 5,
  },
  headerIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  headerTextWrap: {
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 14,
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
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 2,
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
  controlPanel: {
    backgroundColor: palette.white,
    borderRadius: 22,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    backgroundColor: palette.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginRight: 8,
  },
  controlButtonText: {
    marginLeft: 7,
  },
  refreshButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  activeFiltersWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  activeChip: {
    backgroundColor: palette.lightOrange,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 11,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  activeChipText: {
    color: palette.deepOrange,
    fontSize: 11,
    fontWeight: '800',
  },
  sectionHeader: {
    marginBottom: 10,
  },
  loaderWrap: {
    marginTop: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    marginTop: 12,
  },
  listWrap: {
    paddingBottom: 10,
  },
  emptyWrap: {
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    width: '100%',
    backgroundColor: palette.white,
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: palette.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyText: {
    marginTop: 8,
    lineHeight: 20,
  },
  clearAllButton: {
    marginTop: 16,
    backgroundColor: palette.primaryBlue,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  clearAllText: {
    color: palette.white,
    fontSize: 13,
    fontWeight: '800',
  },
  card: {
    backgroundColor: palette.white,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: palette.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  badge: {
    backgroundColor: palette.lightOrange,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    marginLeft: 8,
  },
  cardFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F7',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: palette.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 24,
    maxHeight: '82%',
  },
  modalHandle: {
    width: 46,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  modalIconBlue: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  modalIconOrange: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.lightOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  modalTitleWrap: {
    flex: 1,
  },
  searchInputBox: {
    minHeight: 58,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: palette.border,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: palette.textDark,
    paddingHorizontal: 10,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterSectionTitle: {
    color: palette.textDark,
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 10,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  optionButton: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginRight: 8,
    marginBottom: 10,
  },
  optionButtonActive: {
    backgroundColor: palette.primaryBlue,
    borderColor: palette.primaryBlue,
  },
  optionButtonText: {
    color: palette.textMuted,
    fontSize: 13,
    fontWeight: '800',
  },
  optionButtonTextActive: {
    color: palette.white,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 20,
  },
  secondaryModalButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
    backgroundColor: '#F8FAFC',
  },
  secondaryModalButtonText: {
    color: palette.textDark,
    fontSize: 14,
    fontWeight: '900',
  },
  primaryModalButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 17,
    backgroundColor: palette.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 7,
  },
  primaryModalButtonText: {
    color: palette.white,
    fontSize: 14,
    fontWeight: '900',
  },
});

export default Consultations;