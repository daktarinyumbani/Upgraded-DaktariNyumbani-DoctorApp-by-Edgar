import React, {useCallback} from 'react';
import {
  SafeAreaView,
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from '../../app/store';
import TextView from '../../components/TextView';
import {
  acceptServiceRequest,
  cancelServiceRequest,
} from '../consultations/serviceRequestSlice';

type RequestItem = {
  id?: number | string;
  location?: string;
  consultation_type?: string;
  created_at?: string;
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
};

export default function RequestActionScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const {request} = (route.params ?? {}) as {request?: RequestItem};

  const rawProviderId = useAppSelector(
    state => state.user.user?.service_provider?.id ?? null,
  );

  const providerId =
    rawProviderId !== null && rawProviderId !== undefined
      ? Number(rawProviderId)
      : null;

  const actionLoading = useAppSelector(
    state => state.serviceRequest.actionLoading,
  );

  const customerName =
    `${request?.user?.first_name || ''} ${request?.user?.last_name || ''}`.trim() ||
    'Unknown Customer';

  const customerPhone = request?.user?.phone || 'Not provided';
  const customerEmail = request?.user?.email || 'Not provided';
  const customerLocation = request?.location || 'Location not provided';
  const consultationType =
    request?.consultation_type || 'Consultation type not specified';

  const handleAccept = useCallback(async () => {
    const requestId =
      request?.id !== undefined && request?.id !== null
        ? Number(request.id)
        : null;

    if (
      providerId === null ||
      requestId === null ||
      Number.isNaN(providerId) ||
      Number.isNaN(requestId)
    ) {
      Alert.alert('Missing Data', 'Unable to process this request.');
      return;
    }

    try {
      const result = await dispatch(
        acceptServiceRequest({
          providerId,
          requestId,
        }),
      ).unwrap();

      if (result?.request) {
        navigation.replace('ConsultationScreen', {
          fallbackRequest: result.request,
        });
      }
    } catch (e: any) {
      Alert.alert(
        'Accept Failed',
        e?.message || 'Something went wrong while accepting the request.',
      );
    }
  }, [dispatch, providerId, request, navigation]);

  const handleCancel = useCallback(() => {
    const requestId =
      request?.id !== undefined && request?.id !== null
        ? Number(request.id)
        : null;

    if (
      providerId === null ||
      requestId === null ||
      Number.isNaN(providerId) ||
      Number.isNaN(requestId)
    ) {
      Alert.alert('Missing Data', 'Unable to cancel this request.');
      return;
    }

    Alert.alert(
      'Cancel Request',
      'Are you sure you want to cancel this request?',
      [
        {text: 'No', style: 'cancel'},
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(
                cancelServiceRequest({
                  providerId,
                  requestId,
                }),
              ).unwrap();

              navigation.goBack();
            } catch (e: any) {
              Alert.alert(
                'Cancel Failed',
                e?.message || 'Something went wrong while cancelling.',
              );
            }
          },
        },
      ],
    );
  }, [dispatch, providerId, request, navigation]);

  if (!request) {
    return (
      <SafeAreaView style={styles.emptyScreen}>
        <View style={styles.emptyCard}>
          <TextView type="semiBold" fontSize={20} color={palette.textDark}>
            No request found
          </TextView>
          <TextView
            fontSize={14}
            color={palette.textMuted}
            align="center"
            style={styles.emptyText}>
            The selected request could not be loaded.
          </TextView>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <TextView type="semiBold" color={palette.white}>
              Go Back
            </TextView>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerCard}>
          <View style={styles.headerRow}>
            <View style={styles.headerTextWrap}>
              <TextView fontSize={14} color="#DCE8FF">
                Service Request
              </TextView>
              <TextView type="semiBold" fontSize={24} color={palette.white}>
                Request Details
              </TextView>
              <TextView fontSize={13} color="#DCE8FF">
                Review the request and take action
              </TextView>
            </View>

            <View style={styles.newBadge}>
              <TextView type="semiBold" fontSize={12} color={palette.white}>
                NEW
              </TextView>
            </View>
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            <View style={styles.avatarCircle}>
              <TextView type="semiBold" fontSize={20} color={palette.white}>
                {customerName.charAt(0).toUpperCase()}
              </TextView>
            </View>

            <View style={styles.profileInfo}>
              <TextView type="semiBold" fontSize={18} color={palette.textDark}>
                {customerName}
              </TextView>
              <TextView fontSize={13} color={palette.textMuted}>
                Patient / Customer Request
              </TextView>
            </View>
          </View>

          <View style={styles.infoBlock}>
            <TextView type="semiBold" fontSize={13} color={palette.primaryBlue}>
              Phone
            </TextView>
            <TextView fontSize={14} color={palette.textDark}>
              {customerPhone}
            </TextView>
          </View>

          <View style={styles.infoBlock}>
            <TextView type="semiBold" fontSize={13} color={palette.primaryBlue}>
              Email
            </TextView>
            <TextView fontSize={14} color={palette.textDark}>
              {customerEmail}
            </TextView>
          </View>

          <View style={styles.infoBlock}>
            <TextView type="semiBold" fontSize={13} color={palette.primaryBlue}>
              Location
            </TextView>
            <TextView fontSize={14} color={palette.textDark}>
              {customerLocation}
            </TextView>
          </View>

          <View style={styles.infoBlock}>
            <TextView type="semiBold" fontSize={13} color={palette.primaryBlue}>
              Consultation Type
            </TextView>
            <TextView fontSize={14} color={palette.textDark}>
              {consultationType}
            </TextView>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <TextView type="semiBold" fontSize={16} color={palette.textDark}>
            Request Summary
          </TextView>
          <TextView fontSize={13} color={palette.textMuted} style={styles.summaryText}>
            This request is waiting for your response. Accept it to continue to
            the consultation screen, or cancel it if you cannot proceed.
          </TextView>
        </View>

        <View style={styles.actionSection}>
          <TouchableOpacity
            style={[
              styles.acceptButton,
              actionLoading && styles.buttonDisabled,
            ]}
            onPress={handleAccept}
            disabled={actionLoading}>
            {actionLoading ? (
              <ActivityIndicator color={palette.white} />
            ) : (
              <TextView type="semiBold" color={palette.white} fontSize={15}>
                Accept Request
              </TextView>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.cancelButton,
              actionLoading && styles.buttonDisabled,
            ]}
            onPress={handleCancel}
            disabled={actionLoading}>
            <TextView type="semiBold" color={palette.primaryBlue} fontSize={15}>
              Cancel Request
            </TextView>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
  },
  headerCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTextWrap: {
    flex: 1,
    paddingRight: 12,
  },
  newBadge: {
    backgroundColor: palette.primaryOrange,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileCard: {
    backgroundColor: palette.white,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  avatarCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: palette.primaryOrange,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  profileInfo: {
    flex: 1,
  },
  infoBlock: {
    backgroundColor: palette.softBlue,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E9F0FA',
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: palette.softOrange,
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FFE4D1',
  },
  summaryText: {
    marginTop: 8,
    lineHeight: 20,
  },
  actionSection: {
    marginTop: 4,
  },
  acceptButton: {
    backgroundColor: palette.primaryOrange,
    borderRadius: 16,
    minHeight: 54,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EA580C',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  cancelButton: {
    backgroundColor: palette.white,
    borderRadius: 16,
    minHeight: 54,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
    borderWidth: 1.5,
    borderColor: '#CFE0F7',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  emptyScreen: {
    flex: 1,
    backgroundColor: palette.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyCard: {
    width: '100%',
    backgroundColor: palette.white,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  emptyText: {
    marginTop: 8,
  },
  backButton: {
    marginTop: 18,
    backgroundColor: palette.primaryBlue,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
  },
});