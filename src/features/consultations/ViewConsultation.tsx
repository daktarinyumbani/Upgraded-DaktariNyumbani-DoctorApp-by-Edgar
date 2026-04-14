import React, {useEffect, useMemo, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  ActivityIndicator,
  Linking,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
} from 'react-native';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';
import {useAppDispatch, useAppSelector} from '../../app/store';

import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import Avatar from '../../components/Avatar';
import {BasicView} from '../../components/BasicView';
import RatingModal from './modals/RatingModal';
import {TouchableInfo} from '../../components/list/TouchableInfo';
import {
  getRequests,
  acceptServiceRequest,
  cancelServiceRequest,
  selectRequestById,
} from './serviceRequestSlice';
import {currencyFormatter} from '../../utils/utilts';
import RatingStars from '../../components/RatinsStars';
import PaymentInstructionsModal from './modals/PaymentInstructionsModal';

function ViewConsultation({route, navigation}: any) {
  const requestId = Number(route?.params?.id ?? 0);
  const dispatch = useAppDispatch();

  const {requestsLoading, actionLoading, requests} = useAppSelector(
    state => state.serviceRequest,
  );
  const {user} = useAppSelector(state => state.user);

  const providers = Array.isArray((user as any)?.providers)
    ? (user as any).providers
    : [];
  const config = (user as any)?.config ?? null;

  const request = useMemo(() => {
    if (!requestId) {
      return null;
    }

    return selectRequestById({serviceRequest: {requests}}, requestId);
  }, [requests, requestId]);

  const [isModalVisible, setModalVisible] = useState(false);
  const [isPaymentsModalVisible, setPaymentsModalVisible] = useState(false);
  const [isReferModalVisible, setReferModalVisible] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<any>(null);

  useEffect(() => {
    dispatch(getRequests());
  }, [dispatch]);

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const togglePaymentsModal = () => {
    setPaymentsModalVisible(prev => !prev);
  };

  const toggleReferModal = () => {
    setReferModalVisible(prev => !prev);
  };

  const provider =
    (request as any)?.service_provider ?? (request as any)?.serviceProvider ?? null;
  const providerUser = provider?.user ?? null;

  const firstName = providerUser?.first_name ?? '';
  const lastName = providerUser?.last_name ?? '';
  const providerName = `${firstName} ${lastName}`.trim() || 'Unknown Provider';

  const specialtyName = provider?.specialty?.name ?? 'Specialty';
  const serviceName = (request as any)?.service?.name ?? 'Service';
  const phoneNumber = providerUser?.phone ?? '';
  const requestStatus = (request as any)?.status ?? 'Unknown';
  const statusLower = String(requestStatus).toLowerCase();

  const providerCost =
    typeof provider?.cost === 'number'
      ? provider.cost
      : Number(provider?.cost ?? 0);

  const providerId =
    Number(config?.service_provider_id) ||
    Number(provider?.id) ||
    0;

  const handleAccept = async () => {
    if (!request?.id || !providerId) {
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

  const handleCallProvider = async () => {
    if (!phoneNumber) {
      return;
    }

    const phoneUrl = `tel:${phoneNumber}`;
    await Linking.openURL(phoneUrl);
  };

  const paymentMethod = {
    name: 'Payment',
    instructions: '<p>Payment instructions are not available yet.</p>',
  };

  const isLoading = requestsLoading || actionLoading;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}>
        <PageContainer>
          {isLoading && (
            <BasicView style={styles.loaderWrap}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          {!isLoading && !request && (
            <BasicView style={styles.emptyStateWrap}>
              <TextView
                fontSize={22}
                color={colors.darkGrey}
                type="semiBold"
                align="center">
                Consultation not found
              </TextView>

              <TextView
                fontSize={14}
                color={colors.justGrey}
                type="regular"
                align="center">
                This consultation may not be available yet or the selected item
                could not be loaded.
              </TextView>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => navigation.goBack()}>
                <Text style={styles.primaryButtonText}>Go Back</Text>
              </TouchableOpacity>
            </BasicView>
          )}

          {!!request && (
            <>
              <BasicView style={styles.headerSection}>
                <View style={styles.avatarContainer}>
                  <Avatar name={providerName} dimensions={90} />
                </View>

                <View style={styles.headerInfo}>
                  <TextView
                    fontSize={26}
                    color={colors.darkGrey}
                    type="tabHeading">
                    {providerName}
                  </TextView>

                  <View style={styles.serviceWrap}>
                    <TextView
                      fontSize={14}
                      color={colors.secondaryOrange}
                      type="semiBold">
                      {specialtyName} | {serviceName}
                    </TextView>
                  </View>

                  <View style={styles.statusWrap}>
                    <TextView
                      fontSize={14}
                      color={colors.justGrey}
                      type="light"
                      textTransform="uppercase">
                      <FontAwesome5
                        name="circle"
                        color={
                          statusLower === 'finished'
                            ? colors.successGreen
                            : colors.justGrey
                        }
                        size={11}
                        iconStyle="solid"
                      />{' '}
                      {requestStatus}
                    </TextView>
                  </View>

                  <View style={styles.pricePill}>
                    <TextView fontSize={12} color={colors.white} type="regular">
                      {currencyFormatter.format(providerCost)}
                    </TextView>
                  </View>
                </View>
              </BasicView>

              {statusLower === 'pending' && (
                <BasicView style={styles.sectionWrap}>
                  <TextView
                    fontSize={22}
                    color={colors.darkGrey}
                    type="semiBold">
                    Manage Request
                  </TextView>

                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.acceptButton]}
                      onPress={handleAccept}>
                      <Text style={styles.actionButtonText}>Accept</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionButton, styles.declineButton]}
                      onPress={handleDecline}>
                      <Text style={styles.actionButtonText}>Decline</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    style={[styles.fullWidthButton, styles.referButton]}
                    onPress={toggleReferModal}
                    disabled>
                    <Text style={styles.actionButtonText}>Refer</Text>
                  </TouchableOpacity>
                </BasicView>
              )}

              <View style={styles.border} />

              <BasicView style={styles.sectionWrap}>
                <TextView
                  fontSize={26}
                  color={colors.darkGrey}
                  type="tabHeading">
                  Rating &amp; Contact Details
                </TextView>

                <TouchableInfo onPress={handleCallProvider}>
                  <TextView
                    fontSize={14}
                    color={colors.darkGrey}
                    type="regular">
                    <FontAwesome5
                      name="phone"
                      color={colors.successGreen}
                      size={15}
                      iconStyle="solid"
                    />{' '}
                    {phoneNumber || 'Phone not available'}
                  </TextView>
                </TouchableInfo>

                {!request.review && (
                  <TouchableOpacity
                    onPress={toggleModal}
                    style={[styles.fullWidthButton, styles.rateButton]}
                    disabled>
                    <Text style={styles.largeButtonText}>Rate Service</Text>
                  </TouchableOpacity>
                )}
              </BasicView>

              <View style={styles.border} />

              <BasicView style={styles.sectionWrap}>
                <TouchableOpacity
                  onPress={togglePaymentsModal}
                  style={styles.paymentButton}>
                  <Text style={styles.paymentButtonText}>Make Payment</Text>
                </TouchableOpacity>
              </BasicView>

              {!!request.review && (
                <>
                  <View style={styles.border} />

                  <BasicView style={styles.sectionWrap}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      Review
                    </TextView>

                    <View style={styles.reviewCard}>
                      <View style={styles.reviewContent}>
                        <View style={styles.ratingWrap}>
                          <RatingStars rating={request.review.rating} />
                        </View>

                        <TextView
                          color={colors.darkGrey}
                          type="light"
                          fontSize={20}>
                          {request.review.comment}
                        </TextView>
                      </View>
                    </View>
                  </BasicView>
                </>
              )}
            </>
          )}
        </PageContainer>
      </ScrollView>

      <RatingModal
        cancel={toggleModal}
        confirm={() => {}}
        visible={isModalVisible}
      />

      <PaymentInstructionsModal
        cancel={togglePaymentsModal}
        paymentMethod={paymentMethod}
        visible={isPaymentsModalVisible}
      />

      <Modal
        visible={isReferModalVisible}
        transparent
        animationType="slide"
        onRequestClose={toggleReferModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <TextView
              fontSize={22}
              color={colors.darkGrey}
              type="semiBold"
              align="center">
              Refer to Another Provider
            </TextView>

            <FlatList
              data={providers}
              keyExtractor={(item: any) => String(item.id)}
              renderItem={({item}: any) => {
                const isSelected = selectedProvider?.id === item.id;

                return (
                  <TouchableOpacity
                    onPress={() => setSelectedProvider(item)}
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
    backgroundColor: colors.white,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  loaderWrap: {
    marginTop: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateWrap: {
    marginTop: 30,
    paddingVertical: 24,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  headerSection: {
    marginBottom: 25,
  },
  avatarContainer: {
    alignItems: 'flex-start',
  },
  headerInfo: {
    flex: 0.75,
  },
  serviceWrap: {
    marginTop: 10,
  },
  statusWrap: {
    marginVertical: 15,
  },
  pricePill: {
    paddingHorizontal: 16,
    paddingVertical: 5,
    backgroundColor: colors.secondaryOrange,
    borderRadius: 14,
    alignSelf: 'flex-start',
    elevation: 4,
  },
  sectionWrap: {
    marginTop: 15,
    marginBottom: 25,
  },
  border: {
    borderBottomWidth: 1,
    borderBottomColor: colors.alsoLightGrey,
  },
  actionRow: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: colors.successGreen,
    marginRight: 5,
  },
  declineButton: {
    backgroundColor: colors.dangerRed,
    marginLeft: 5,
  },
  fullWidthButton: {
    padding: 15,
    marginTop: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  referButton: {
    backgroundColor: colors.primaryBlue,
    opacity: 0.5,
  },
  rateButton: {
    backgroundColor: colors.darkGrey,
    height: 55,
    justifyContent: 'center',
    opacity: 0.5,
  },
  paymentButton: {
    backgroundColor: colors.primaryBlue,
    alignItems: 'center',
    borderRadius: 10,
  },
  paymentButtonText: {
    padding: 10,
    color: colors.white,
    fontSize: 20,
  },
  primaryButton: {
    marginTop: 14,
    backgroundColor: colors.primaryBlue,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 16,
  },
  actionButtonText: {
    color: colors.white,
    fontSize: 16,
  },
  largeButtonText: {
    color: colors.white,
    fontSize: 18,
  },
  reviewCard: {
    borderWidth: 1,
    borderColor: colors.justGrey,
    padding: 10,
    borderRadius: 12,
    marginTop: 10,
  },
  reviewContent: {
    flex: 1,
    paddingVertical: 5,
    paddingHorizontal: 8,
    paddingLeft: 15,
  },
  ratingWrap: {
    marginVertical: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    width: '85%',
    maxHeight: '70%',
    padding: 20,
  },
  providerItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGrey,
    backgroundColor: colors.white,
  },
  providerItemSelected: {
    backgroundColor: colors.primaryBlue,
  },
  providerItemText: {
    fontSize: 18,
    color: colors.darkGrey,
  },
  providerItemTextSelected: {
    color: colors.white,
  },
  modalActionRow: {
    flexDirection: 'row',
    marginTop: 15,
  },
  modalButton: {
    flex: 1,
    borderRadius: 8,
    alignItems: 'center',
    padding: 12,
  },
  confirmButtonDisabled: {
    backgroundColor: colors.successGreen,
    marginRight: 5,
    opacity: 0.5,
  },
  cancelButton: {
    backgroundColor: colors.dangerRed,
    marginLeft: 5,
  },
});

export default ViewConsultation;