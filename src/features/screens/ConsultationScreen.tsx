import React, {useCallback, useMemo, useEffect, useState} from 'react';
import {SafeAreaView, View, Alert, ActivityIndicator} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import {useAppDispatch, useAppSelector} from '../../app/store';
import TextView from '../../components/TextView';
import Button from '../../components/Button';
import {
  startServiceRequest,
  finishServiceRequest,
} from '../consultations/serviceRequestSlice';

dayjs.extend(duration);

export default function ConsultationScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();

  const providerId = useAppSelector(
    state => state.user.user?.service_provider?.id ?? null,
  );
  const actionLoading = useAppSelector(
    state => state.serviceRequest.actionLoading,
  );

  const fallbackRequest = route.params?.fallbackRequest;
  const requestFromStore = useAppSelector(state =>
    state.serviceRequest.requests.find(r => r.id === fallbackRequest?.id),
  );
  const request = requestFromStore ?? fallbackRequest;

  const [startedAt, setStartedAt] = useState<string | null>(
    request?.started_at ?? null,
  );
  const [endedAt, setEndedAt] = useState<string | null>(
    request?.ended_at ?? null,
  );
  const [timer, setTimer] = useState(dayjs.duration(0));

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
    if (!providerId || !request?.id) {
      return Alert.alert('Error', 'Request not found');
    }

    try {
      const result = await dispatch(
        startServiceRequest({providerId, requestId: request.id}),
      ).unwrap();

      const startTime = result.request?.started_at ?? dayjs().toISOString();
      setStartedAt(startTime);
      setEndedAt(null);

      Alert.alert('Success', 'Consultation started');
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to start consultation');
    }
  }, [dispatch, providerId, request]);

  const handleFinish = useCallback(async () => {
    if (!providerId || !request?.id) {
      return Alert.alert('Error', 'Request not found');
    }

    try {
      const result = await dispatch(
        finishServiceRequest({providerId, requestId: request.id}),
      ).unwrap();

      const endTime = result.request?.ended_at ?? dayjs().toISOString();
      setEndedAt(endTime);

      Alert.alert('Success', 'Consultation completed');
      navigation.navigate('Home');
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to finish consultation');
    }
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

  if (actionLoading && !request) {
    return (
      <SafeAreaView
        style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" />
        <TextView style={{marginTop: 12}}>Loading consultation…</TextView>
      </SafeAreaView>
    );
  }

  if (!request) {
    return (
      <SafeAreaView
        style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <TextView>No active consultation</TextView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{flex: 1, padding: 20}}>
      <TextView type="semiBold" fontSize={22}>
        Consultation
      </TextView>

      <View style={{marginTop: 20}}>
        <TextView>
          👤 {request.user?.first_name} {request.user?.last_name}
        </TextView>
        <TextView>🩺 {request.consultation_type}</TextView>
      </View>

      <View style={{marginTop: 30}}>
        <Button
          title="Start Consultation"
          onPress={handleStart}
          disabled={actionLoading || request.status !== 'ACCEPTED'}
        />
        <View style={{height: 12}} />
        <Button
          title="Complete Consultation"
          onPress={handleFinish}
          disabled={actionLoading || request.status !== 'STARTED'}
        />
      </View>

      <View style={{marginTop: 40}}>
        <TextView type="semiBold">⏱ Time Taken</TextView>
        <TextView>{renderDuration}</TextView>
      </View>
    </SafeAreaView>
  );
}