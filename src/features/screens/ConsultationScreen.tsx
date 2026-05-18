import React, {useCallback, useMemo, useEffect, useState} from 'react';
import {
  SafeAreaView,
  View,
  Alert,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import {useAppDispatch, useAppSelector} from '../../app/store';
import TextView from '../../components/TextView';
import {
  startServiceRequest,
  finishServiceRequest,
} from '../consultations/serviceRequestSlice';

dayjs.extend(duration);

type RequestStatus = 'ACCEPTED' | 'STARTED' | 'FINISHED' | string;

type RequestItem = {
  id?: number | string;
  consultation_type?: string;
  started_at?: string | null;
  ended_at?: string | null;
  status?: RequestStatus;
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
  success: '#16A34A',
  warning: '#F59E0B',
};

export default function ConsultationScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();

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

  const fallbackRequest = route.params?.fallbackRequest as RequestItem | undefined;

  const requestFromStore = useAppSelector(state =>
    state.serviceRequest.requests.find(
      (r: RequestItem) => String(r.id) === String(fallbackRequest?.id),
    ),
  );

  const request: RequestItem | undefined = requestFromStore ?? fallbackRequest;

  const [startedAt, setStartedAt] = useState<string | null>(
    request?.started_at ?? null,
  );
  const [endedAt, setEndedAt] = useState<string | null>(
    request?.ended_at ?? null,
  );
  const [timer, setTimer] = useState(dayjs.duration(0));

  const customerName =
    `${request?.user?.first_name || ''} ${request?.user?.last_name || ''}`.trim() ||
    'Unknown Customer';

  const consultationType =
    request?.consultation_type || 'Consultation type not specified';

  useEffect(() => {
    if (!startedAt || request?.status === 'FINISHED') {
      return;
    }

    const interval = setInterval(() => {
      const start = dayjs(startedAt);
      const end = endedAt ? dayjs(endedAt) : dayjs();

      if (start.isValid() && end.isValid()) {
        setTimer(dayjs.duration(end.diff(start)));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [startedAt, endedAt, request?.status]);

  const handleStart = useCallback(async () => {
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
      Alert.alert('Error', 'Request not found');
      return;
    }

    try {
      const result = await dispatch(
        startServiceRequest({providerId, requestId}),
      ).unwrap();

      const startTime = result.request?.started_at ?? dayjs().toISOString();
      setStartedAt(startTime);
      setEndedAt(null);

      Alert.alert('Success', 'Consultation started successfully');
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to start consultation');
    }
  }, [dispatch, providerId, request]);

  const handleFinish = useCallback(async () => {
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
      Alert.alert('Error', 'Request not found');
      return;
    }

    Alert.alert(
      'Complete Consultation',
      'Are you sure you want to complete this consultation?',
      [
        {text: 'No', style: 'cancel'},
        {
          text: 'Yes, Complete',
          onPress: async () => {
            try {
              const result = await dispatch(
                finishServiceRequest({providerId, requestId}),
              ).unwrap();

              const endTime = result.request?.ended_at ?? dayjs().toISOString();
              setEndedAt(endTime);

              Alert.alert('Success', 'Consultation completed successfully');
              navigation.navigate('Home');
            } catch (e: any) {
              Alert.alert('Error', e?.message || 'Failed to finish consultation');
            }
          },
        },
      ],
    );
  }, [dispatch, providerId, request, navigation]);

  const renderDuration = useMemo(() => {
    if (!startedAt) {
      return '--';
    }

    if (!endedAt) {
      return `${timer.hours()}h ${timer.minutes()}m ${timer.seconds()}s`;
    }

    const start = dayjs(startedAt);
    const end = dayjs(endedAt);

    if (!start.isValid() || !end.isValid()) {
      return '--';
    }

    const finalDuration = dayjs.duration(end.diff(start));
    return `${finalDuration.hours()}h ${finalDuration.minutes()}m ${finalDuration.seconds()}s`;
  }, [startedAt, endedAt, timer]);

  const statusConfig = useMemo(() => {
    switch (request?.status) {
      case 'STARTED':
        return {
          label: 'In Progress',
          bg: palette.lightBlue,
          text: palette.primaryBlue,
        };
      case 'FINISHED':
        return {
          label: 'Completed',
          bg: '#EAF8F1',
          text: palette.success,
        };
      case 'ACCEPTED':
      default:
        return {
          label: 'Ready to Start',
          bg: palette.lightOrange,
          text: palette.deepOrange,
        };
    }
  }, [request?.status]);

  if (actionLoading && !request) {
    return (
      <SafeAreaView style={styles.centeredScreen}>
        <ActivityIndicator size="large" color={palette.primaryOrange} />
        <TextView style={styles.loadingText} color={palette.textMuted}>
          Loading consultation...
        </TextView>
      </SafeAreaView>
    );
  }

  if (!request) {
    return (
      <SafeAreaView style={styles.centeredScreen}>
        <View style={styles.emptyCard}>
          <TextView type="semiBold" fontSize={20} color={palette.textDark}>
            No active consultation
          </TextView>
          <TextView
            fontSize={14}
            color={palette.textMuted}
            align="center"
            style={styles.emptyText}>
            There is no consultation data available right now.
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
                Healthcare Session
              </TextView>
              <TextView type="semiBold" fontSize={24} color={palette.white}>
                Consultation
              </TextView>
              <TextView fontSize={13} color="#DCE8FF">
                Manage and complete the patient request
              </TextView>
            </View>

            <View style={[styles.statusBadge, {backgroundColor: statusConfig.bg}]}>
              <TextView
                type="semiBold"
                fontSize={11}
                color={statusConfig.text}>
                {statusConfig.label}
              </TextView>
            </View>
          </View>
        </View>

        <View style={styles.patientCard}>
          <View style={styles.patientTopRow}>
            <View style={styles.avatarCircle}>
              <TextView type="semiBold" fontSize={20} color={palette.white}>
                {customerName.charAt(0).toUpperCase()}
              </TextView>
            </View>

            <View style={styles.patientInfo}>
              <TextView type="semiBold" fontSize={18} color={palette.textDark}>
                {customerName}
              </TextView>
              <TextView fontSize={13} color={palette.textMuted}>
                Patient / Customer
              </TextView>
            </View>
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

        <View style={styles.timerCard}>
          <TextView type="semiBold" fontSize={16} color={palette.textDark}>
            Consultation Timer
          </TextView>

          <TextView
            type="semiBold"
            fontSize={28}
            color={palette.primaryOrange}
            style={styles.timerValue}>
            {renderDuration}
          </TextView>

          <TextView fontSize={13} color={palette.textMuted}>
            The timer starts when the consultation begins and stops when it is completed.
          </TextView>
        </View>

        <View style={styles.actionCard}>
          <TextView type="semiBold" fontSize={16} color={palette.textDark}>
            Actions
          </TextView>

          <TouchableOpacity
            style={[
              styles.primaryButton,
              (actionLoading || request.status !== 'ACCEPTED') &&
                styles.buttonDisabled,
            ]}
            onPress={handleStart}
            disabled={actionLoading || request.status !== 'ACCEPTED'}>
            {actionLoading && request.status === 'ACCEPTED' ? (
              <ActivityIndicator color={palette.white} />
            ) : (
              <TextView type="semiBold" color={palette.white} fontSize={15}>
                Start Consultation
              </TextView>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.secondaryButton,
              (actionLoading || request.status !== 'STARTED') &&
                styles.buttonDisabled,
            ]}
            onPress={handleFinish}
            disabled={actionLoading || request.status !== 'STARTED'}>
            {actionLoading && request.status === 'STARTED' ? (
              <ActivityIndicator color={palette.primaryBlue} />
            ) : (
              <TextView type="semiBold" color={palette.primaryBlue} fontSize={15}>
                Complete Consultation
              </TextView>
            )}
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
  centeredScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: palette.background,
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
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
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  patientCard: {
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
  patientTopRow: {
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
  patientInfo: {
    flex: 1,
  },
  infoBlock: {
    backgroundColor: palette.softBlue,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E9F0FA',
  },
  timerCard: {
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
  timerValue: {
    marginTop: 10,
    marginBottom: 8,
  },
  actionCard: {
    backgroundColor: palette.softOrange,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#FFE4D1',
  },
  primaryButton: {
    backgroundColor: palette.primaryOrange,
    borderRadius: 16,
    minHeight: 54,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#EA580C',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  secondaryButton: {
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
    opacity: 0.55,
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