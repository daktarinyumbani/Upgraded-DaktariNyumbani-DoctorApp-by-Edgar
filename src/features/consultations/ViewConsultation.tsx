import React, {useEffect, useMemo, useState} from 'react';
import {
  ScrollView,
  View,
  ActivityIndicator,
  Linking,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';

import {useAppDispatch, useAppSelector} from '../../app/store';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import Avatar from '../../components/Avatar';
import {BasicView} from '../../components/BasicView';
import RatingStars from '../../components/RatinsStars';
import {
  getRequests,
  acceptServiceRequest,
  cancelServiceRequest,
  selectRequestById,
} from './serviceRequestSlice';
import {currencyFormatter} from '../../utils/utilts';

const palette = {
  primaryBlue: '#1D4ED8',
  deepBlue: '#143B9D',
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
  success: '#16A34A',
  successBg: '#F0FDF4',
  warning: '#F59E0B',
  warningBg: '#FFFBEB',
  danger: '#DC2626',
  dangerBg: '#FFF1F2',
  neutralBg: '#F8FAFC',
};

const normalizeStatus = (value: any) => {
  return String(value || '')
    .replace(/_/g, ' ')
    .replace(/-/g, ' ')
    .trim()
    .toLowerCase();
};

const titleCase = (value: string) => {
  if (!value) {
    return 'Unknown';
  }

  return value
    .split(' ')
    .filter(Boolean)
    .map(word => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ');
};

function ViewConsultation({route, navigation}: any) {
  const requestId = Number(
    route?.params?.id ||
      route?.params?.consultationId ||
      route?.params?.requestId ||
      0,
  );

  const routeConsultation =
    route?.params?.consultation || route?.params?.request || null;

  const dispatch = useAppDispatch();

  const {requestsLoading, actionLoading, requests} = useAppSelector(
    state => state.serviceRequest,
  );

  const {user} = useAppSelector(state => state.user);

  const providers = Array.isArray((user as any)?.providers)
    ? (user as any).providers
    : [];

  const config = (user as any)?.config ?? null;

  const requestFromStore = useMemo(() => {
    if (!requestId) {
      return null;
    }

    return selectRequestById({serviceRequest: {requests}}, requestId);
  }, [requests, requestId]);

  const request = requestFromStore || routeConsultation;

  const [isReferModalVisible, setReferModalVisible] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<any>(null);

  useEffect(() => {
    dispatch(getRequests());
  }, [dispatch]);

  const isLoading = requestsLoading || actionLoading;

  const provider =
    (request as any)?.service_provider ||
    (request as any)?.serviceProvider ||
    null;

  const providerUser = provider?.user ?? null;
  const patientUser = (request as any)?.user ?? null;

  const providerFirstName = providerUser?.first_name ?? '';
  const providerLastName = providerUser?.last_name ?? '';

  const patientFirstName = patientUser?.first_name ?? '';
  const patientLastName = patientUser?.last_name ?? '';

  const providerName =
    `${providerFirstName} ${providerLastName}`.trim() || 'Healthcare Provider';

  const patientName =
    `${patientFirstName} ${patientLastName}`.trim() || 'Patient not available';

  const specialtyName = provider?.specialty?.name ?? 'Healthcare Specialty';
  const serviceName = (request as any)?.service?.name ?? 'Healthcare Service';

  const patientPhone = patientUser?.phone ?? '';
  const providerPhone = providerUser?.phone ?? '';

  const requestStatus = (request as any)?.status ?? 'Unknown';
  const statusLower = normalizeStatus(requestStatus);

  const providerCost =
    typeof provider?.cost === 'number'
      ? provider.cost
      : Number(provider?.cost ?? (request as any)?.amount ?? 0);

  const providerId =
    Number(config?.service_provider_id) || Number(provider?.id) || 0;

  const consultationDate =
    (request as any)?.date ||
    (request as any)?.created_at ||
    (request as any)?.updated_at ||
    null;

  const formattedConsultationDate = consultationDate
    ? new Date(consultationDate).toLocaleString()
    : 'Date not available';

  const rawPaymentStatus = useMemo(() => {
    const payment = (request as any)?.payment || {};

    if ((request as any)?.is_paid === true || (request as any)?.paid === true) {
      return 'paid';
    }

    return (
      (request as any)?.payment_status ||
      (request as any)?.paymentStatus ||
      payment?.status ||
      payment?.payment_status ||
      payment?.paymentStatus ||
      'pending'
    );
  }, [request]);

  const paymentStatus = normalizeStatus(rawPaymentStatus);

  const paymentDisplay = useMemo(() => {
    if (
      paymentStatus === 'paid' ||
      paymentStatus === 'completed' ||
      paymentStatus === 'success' ||
      paymentStatus === 'successful'
    ) {
      return {
        label: 'Paid',
        description: 'The patient payment has been completed.',
        icon: 'check-circle',
        color: palette.success,
        background: palette.successBg,
        border: '#BBF7D0',
      };
    }

    if (
      paymentStatus === 'failed' ||
      paymentStatus === 'cancelled' ||
      paymentStatus === 'canceled'
    ) {
      return {
        label: titleCase(paymentStatus),
        description: 'The payment was not completed successfully.',
        icon: 'times-circle',
        color: palette.danger,
        background: palette.dangerBg,
        border: '#FECDD3',
      };
    }

    if (
      paymentStatus === 'processing' ||
      paymentStatus === 'in progress' ||
      paymentStatus === 'pending confirmation'
    ) {
      return {
        label: 'Processing',
        description: 'The payment is still being processed.',
        icon: 'clock',
        color: palette.warning,
        background: palette.warningBg,
        border: '#FDE68A',
      };
    }

    return {
      label: 'Pending',
      description: 'Payment has not been confirmed yet.',
      icon: 'clock',
      color: palette.warning,
      background: palette.warningBg,
      border: '#FDE68A',
    };
  }, [paymentStatus]);

  const statusDisplay = useMemo(() => {
    if (statusLower === 'finished' || statusLower === 'completed') {
      return {
        label: titleCase(statusLower),
        color: palette.success,
        background: palette.successBg,
        border: '#BBF7D0',
      };
    }

    if (statusLower === 'pending') {
      return {
        label: 'Pending',
        color: palette.warning,
        background: palette.warningBg,
        border: '#FDE68A',
      };
    }

    if (statusLower === 'cancelled' || statusLower === 'canceled') {
      return {
        label: titleCase(statusLower),
        color: palette.danger,
        background: palette.dangerBg,
        border: '#FECDD3',
      };
    }

    return {
      label: titleCase(statusLower),
      color: palette.primaryBlue,
      background: palette.lightBlue,
      border: '#BFDBFE',
    };
  }, [statusLower]);

  const toggleReferModal = () => {
    setReferModalVisible(prev => !prev);
  };

  const handleAccept = async () => {
    if (!request?.id || !providerId) {
      Alert.alert(
        'Request Error',
        'Unable to accept this request because provider or request information is missing.',
      );
      return;
    }

    await dispatch(
      acceptServiceRequest({
        providerId,
        requestId: Number(request.id),
      }),
    );

    dispatch(getRequests());
  };

  const handleDecline = async () => {
    if (!request?.id || !providerId) {
      Alert.alert(
        'Request Error',
        'Unable to decline this request because provider or request information is missing.',
      );
      return;
    }

    await dispatch(
      cancelServiceRequest({
        providerId,
        requestId: Number(request.id),
      }),
    );

    dispatch(getRequests());
  };

  const handleCallPatient = async () => {
    if (!patientPhone) {
      Alert.alert('Phone Not Available', 'Patient phone number is not available.');
      return;
    }

    await Linking.openURL(`tel:${patientPhone}`);
  };

  const handleCallProvider = async () => {
    if (!providerPhone) {
      Alert.alert(
        'Phone Not Available',
        'Provider phone number is not available.',
      );
      return;
    }

    await Linking.openURL(`tel:${providerPhone}`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <PageContainer>
          {isLoading ? (
            <BasicView style={styles.loaderWrap}>
              <ActivityIndicator size="large" color={palette.primaryOrange} />
              <TextView
                fontSize={13}
                color={palette.textMuted}
                style={styles.loaderText}>
                Loading consultation details...
              </TextView>
            </BasicView>
          ) : null}

          {!isLoading && !request ? (
            <BasicView style={styles.emptyStateWrap}>
              <View style={styles.emptyIconWrap}>
                <FontAwesome5
                  name="file-medical"
                  color={palette.primaryBlue}
                  size={28}
                  iconStyle="solid"
                />
              </View>

              <TextView
                fontSize={22}
                color={palette.textDark}
                type="semiBold"
                align="center">
                Consultation not found
              </TextView>

              <TextView
                fontSize={14}
                color={palette.textMuted}
                type="regular"
                align="center"
                style={styles.emptyMessage}>
                This consultation may not be available yet or the selected item
                could not be loaded.
              </TextView>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => navigation.goBack()}>
                <Text style={styles.primaryButtonText}>Go Back</Text>
              </TouchableOpacity>
            </BasicView>
          ) : null}

          {!!request ? (
            <>
              <View style={styles.heroCard}>
                <View style={styles.heroTopRow}>
                  <View style={styles.avatarRing}>
                    <Avatar name={patientName} dimensions={76} />
                  </View>

                  <View style={styles.heroInfo}>
                    <TextView fontSize={13} color="#DCE8FF">
                      Consultation Details
                    </TextView>

                    <TextView
                      fontSize={24}
                      color={palette.white}
                      type="semiBold"
                      style={styles.heroTitle}>
                      {patientName}
                    </TextView>

                    <TextView fontSize={13} color="#DCE8FF">
                      {serviceName}
                    </TextView>
                  </View>
                </View>

                <View style={styles.heroMetaRow}>
                  <View
                    style={[
                      styles.heroStatusPill,
                      {
                        backgroundColor: statusDisplay.background,
                        borderColor: statusDisplay.border,
                      },
                    ]}>
                    <View
                      style={[
                        styles.statusDot,
                        {backgroundColor: statusDisplay.color},
                      ]}
                    />
                    <Text style={[styles.statusText, {color: statusDisplay.color}]}>
                      {statusDisplay.label}
                    </Text>
                  </View>

                  <View style={styles.pricePill}>
                    <Text style={styles.priceText}>
                      {currencyFormatter.format(providerCost)}
                    </Text>
                  </View>
                </View>
              </View>

              {statusLower === 'pending' ? (
                <View style={styles.actionCard}>
                  <View style={styles.sectionTitleRow}>
                    <View style={styles.sectionIcon}>
                      <FontAwesome5
                        name="clipboard-check"
                        color={palette.primaryBlue}
                        size={15}
                        iconStyle="solid"
                      />
                    </View>

                    <View style={styles.sectionTitleText}>
                      <TextView
                        fontSize={17}
                        color={palette.textDark}
                        type="semiBold">
                        Manage Request
                      </TextView>

                      <TextView fontSize={12} color={palette.textMuted}>
                        Accept or decline this consultation request.
                      </TextView>
                    </View>
                  </View>

                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.acceptButton]}
                      onPress={handleAccept}
                      disabled={actionLoading}>
                      <FontAwesome5
                        name="check"
                        color={palette.white}
                        size={14}
                        iconStyle="solid"
                      />
                      <Text style={styles.actionButtonText}>Accept</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionButton, styles.declineButton]}
                      onPress={handleDecline}
                      disabled={actionLoading}>
                      <FontAwesome5
                        name="times"
                        color={palette.white}
                        size={14}
                        iconStyle="solid"
                      />
                      <Text style={styles.actionButtonText}>Decline</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    style={[styles.fullWidthButton, styles.referButton]}
                    onPress={toggleReferModal}
                    disabled>
                    <Text style={styles.disabledButtonText}>Refer unavailable</Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              <View style={styles.summaryGrid}>
                <View style={styles.summaryCard}>
                  <View style={styles.summaryIconBlue}>
                    <FontAwesome5
                      name="stethoscope"
                      color={palette.primaryBlue}
                      size={16}
                      iconStyle="solid"
                    />
                  </View>

                  <TextView fontSize={12} color={palette.textMuted}>
                    Specialty
                  </TextView>

                  <TextView
                    fontSize={15}
                    color={palette.textDark}
                    type="semiBold"
                    style={styles.summaryValue}>
                    {specialtyName}
                  </TextView>
                </View>

                <View style={styles.summaryCard}>
                  <View style={styles.summaryIconOrange}>
                    <FontAwesome5
                      name="calendar-alt"
                      color={palette.primaryOrange}
                      size={16}
                      iconStyle="solid"
                    />
                  </View>

                  <TextView fontSize={12} color={palette.textMuted}>
                    Date
                  </TextView>

                  <TextView
                    fontSize={14}
                    color={palette.textDark}
                    type="semiBold"
                    style={styles.summaryValue}>
                    {formattedConsultationDate}
                  </TextView>
                </View>
              </View>

              <View style={styles.card}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.sectionIcon}>
                    <FontAwesome5
                      name="credit-card"
                      color={paymentDisplay.color}
                      size={15}
                      iconStyle="solid"
                    />
                  </View>

                  <View style={styles.sectionTitleText}>
                    <TextView
                      fontSize={17}
                      color={palette.textDark}
                      type="semiBold">
                      Payment Status
                    </TextView>

                    <TextView fontSize={12} color={palette.textMuted}>
                      Current payment confirmation for this consultation.
                    </TextView>
                  </View>
                </View>

                <View
                  style={[
                    styles.paymentStatusCard,
                    {
                      backgroundColor: paymentDisplay.background,
                      borderColor: paymentDisplay.border,
                    },
                  ]}>
                  <View
                    style={[
                      styles.paymentIconWrap,
                      {backgroundColor: paymentDisplay.color},
                    ]}>
                    <FontAwesome5
                      name={paymentDisplay.icon}
                      color={palette.white}
                      size={18}
                      iconStyle="solid"
                    />
                  </View>

                  <View style={styles.paymentStatusContent}>
                    <Text style={[styles.paymentStatusTitle, {color: paymentDisplay.color}]}>
                      {paymentDisplay.label}
                    </Text>

                    <Text style={styles.paymentStatusDescription}>
                      {paymentDisplay.description}
                    </Text>
                  </View>

                  <View style={styles.amountPill}>
                    <Text style={styles.amountText}>
                      {currencyFormatter.format(providerCost)}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.card}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.sectionIcon}>
                    <FontAwesome5
                      name="user-injured"
                      color={palette.primaryBlue}
                      size={15}
                      iconStyle="solid"
                    />
                  </View>

                  <View style={styles.sectionTitleText}>
                    <TextView
                      fontSize={17}
                      color={palette.textDark}
                      type="semiBold">
                      Patient Information
                    </TextView>

                    <TextView fontSize={12} color={palette.textMuted}>
                      Basic customer contact information.
                    </TextView>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Patient</Text>
                  <Text style={styles.infoValue}>{patientName}</Text>
                </View>

                <TouchableOpacity
                  style={styles.infoRow}
                  onPress={handleCallPatient}
                  activeOpacity={0.75}>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={[styles.infoValue, styles.linkValue]}>
                    {patientPhone || 'Phone not available'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.card}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.sectionIcon}>
                    <FontAwesome5
                      name="user-md"
                      color={palette.primaryOrange}
                      size={15}
                      iconStyle="solid"
                    />
                  </View>

                  <View style={styles.sectionTitleText}>
                    <TextView
                      fontSize={17}
                      color={palette.textDark}
                      type="semiBold">
                      Provider Information
                    </TextView>

                    <TextView fontSize={12} color={palette.textMuted}>
                      Assigned healthcare provider details.
                    </TextView>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Provider</Text>
                  <Text style={styles.infoValue}>{providerName}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Service</Text>
                  <Text style={styles.infoValue}>{serviceName}</Text>
                </View>

                <TouchableOpacity
                  style={styles.infoRow}
                  onPress={handleCallProvider}
                  activeOpacity={0.75}>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={[styles.infoValue, styles.linkValue]}>
                    {providerPhone || 'Phone not available'}
                  </Text>
                </TouchableOpacity>
              </View>

              {!!(request as any)?.review ? (
                <View style={styles.card}>
                  <View style={styles.sectionTitleRow}>
                    <View style={styles.sectionIcon}>
                      <FontAwesome5
                        name="star"
                        color={palette.primaryOrange}
                        size={15}
                        iconStyle="solid"
                      />
                    </View>

                    <View style={styles.sectionTitleText}>
                      <TextView
                        fontSize={17}
                        color={palette.textDark}
                        type="semiBold">
                        Patient Review
                      </TextView>

                      <TextView fontSize={12} color={palette.textMuted}>
                        Feedback submitted after the service.
                      </TextView>
                    </View>
                  </View>

                  <View style={styles.reviewCard}>
                    <View style={styles.ratingWrap}>
                      <RatingStars rating={(request as any).review.rating} />
                    </View>

                    <TextView color={palette.textDark} type="regular" fontSize={15}>
                      {(request as any).review.comment || 'No comment provided.'}
                    </TextView>
                  </View>
                </View>
              ) : (
                <View style={styles.card}>
                  <View style={styles.sectionTitleRow}>
                    <View style={styles.sectionIcon}>
                      <FontAwesome5
                        name="star"
                        color={palette.textMuted}
                        size={15}
                        iconStyle="solid"
                      />
                    </View>

                    <View style={styles.sectionTitleText}>
                      <TextView
                        fontSize={17}
                        color={palette.textDark}
                        type="semiBold">
                        Patient Review
                      </TextView>

                      <TextView fontSize={12} color={palette.textMuted}>
                        No review has been submitted yet.
                      </TextView>
                    </View>
                  </View>
                </View>
              )}
            </>
          ) : null}
        </PageContainer>
      </ScrollView>

      <Modal
        visible={isReferModalVisible}
        transparent
        animationType="slide"
        onRequestClose={toggleReferModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <TextView
              fontSize={22}
              color={palette.textDark}
              type="semiBold"
              align="center">
              Refer to Another Provider
            </TextView>

            <FlatList
              data={providers}
              keyExtractor={(item: any) => String(item.id)}
              style={styles.providerList}
              renderItem={({item}: any) => {
                const isSelected = selectedProvider?.id === item.id;

                return (
                  <TouchableOpacity
                    onPress={() => setSelectedProvider(item)}
                    activeOpacity={0.75}
                    style={[
                      styles.providerItem,
                      isSelected && styles.providerItemSelected,
                    ]}>
                    <Text
                      style={[
                        styles.providerItemText,
                        isSelected && styles.providerItemTextSelected,
                      ]}>
                      {item?.user?.first_name ?? ''} {item?.user?.last_name ?? ''}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />

            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButtonDisabled]}
                disabled>
                <Text style={styles.actionButtonText}>Confirm</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={toggleReferModal}>
                <Text style={styles.actionButtonText}>Cancel</Text>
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
  scrollContent: {
    paddingBottom: 34,
  },
  loaderWrap: {
    marginTop: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    marginTop: 12,
  },
  emptyStateWrap: {
    marginTop: 42,
    paddingVertical: 28,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: palette.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyMessage: {
    marginTop: 8,
    lineHeight: 20,
  },
  heroCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 30,
    paddingVertical: 24,
    paddingHorizontal: 20,
    marginTop: 12,
    marginBottom: 18,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 7,
    },
    elevation: 6,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  heroInfo: {
    flex: 1,
  },
  heroTitle: {
    marginVertical: 4,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    justifyContent: 'space-between',
  },
  heroStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
  },
  pricePill: {
    backgroundColor: palette.primaryOrange,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  priceText: {
    color: palette.white,
    fontSize: 13,
    fontWeight: '800',
  },
  actionCard: {
    backgroundColor: palette.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 3,
  },
  card: {
    backgroundColor: palette.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 2,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sectionTitleText: {
    flex: 1,
  },
  actionRow: {
    marginTop: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    minHeight: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  acceptButton: {
    backgroundColor: palette.success,
    marginRight: 6,
  },
  declineButton: {
    backgroundColor: palette.danger,
    marginLeft: 6,
  },
  actionButtonText: {
    color: palette.white,
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 8,
  },
  fullWidthButton: {
    minHeight: 50,
    marginTop: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  referButton: {
    backgroundColor: palette.lightBlue,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  disabledButtonText: {
    color: palette.primaryBlue,
    fontSize: 14,
    fontWeight: '800',
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: palette.white,
    borderRadius: 22,
    padding: 16,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 2,
  },
  summaryIconBlue: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  summaryIconOrange: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.lightOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  summaryValue: {
    marginTop: 4,
    lineHeight: 20,
  },
  paymentStatusCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  paymentStatusContent: {
    flex: 1,
  },
  paymentStatusTitle: {
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 3,
  },
  paymentStatusDescription: {
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  amountPill: {
    backgroundColor: palette.white,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: palette.border,
    marginLeft: 8,
  },
  amountText: {
    color: palette.textDark,
    fontSize: 12,
    fontWeight: '900',
  },
  infoRow: {
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F7',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    color: palette.textMuted,
    fontSize: 13,
    fontWeight: '700',
    paddingRight: 12,
  },
  infoValue: {
    flex: 1,
    color: palette.textDark,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'right',
  },
  linkValue: {
    color: palette.primaryBlue,
  },
  reviewCard: {
    backgroundColor: palette.neutralBg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 16,
    borderRadius: 18,
  },
  ratingWrap: {
    marginBottom: 10,
  },
  primaryButton: {
    marginTop: 16,
    backgroundColor: palette.primaryBlue,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: palette.white,
    fontSize: 15,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    backgroundColor: palette.white,
    borderRadius: 24,
    width: '88%',
    maxHeight: '74%',
    padding: 20,
  },
  providerList: {
    marginTop: 16,
  },
  providerItem: {
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
    backgroundColor: palette.white,
    borderRadius: 12,
  },
  providerItemSelected: {
    backgroundColor: palette.primaryBlue,
  },
  providerItemText: {
    fontSize: 16,
    color: palette.textDark,
    fontWeight: '700',
  },
  providerItemTextSelected: {
    color: palette.white,
  },
  modalActionRow: {
    flexDirection: 'row',
    marginTop: 18,
  },
  modalButton: {
    flex: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 13,
  },
  confirmButtonDisabled: {
    backgroundColor: palette.success,
    marginRight: 6,
    opacity: 0.5,
  },
  cancelButton: {
    backgroundColor: palette.danger,
    marginLeft: 6,
  },
});

export default ViewConsultation;