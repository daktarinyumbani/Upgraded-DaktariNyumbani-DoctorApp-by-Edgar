import React, {useCallback} from 'react';
import {SafeAreaView, View} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from '../../app/store';
import TextView from '../../components/TextView';
import Button from '../../components/Button';
import {
  acceptServiceRequest,
  cancelServiceRequest,
} from '../consultations/serviceRequestSlice';

export default function RequestActionScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const {request} = route.params ?? {};

  const providerId = useAppSelector(
    state => state.user.user?.service_provider?.id ?? null,
  );

  const actionLoading = useAppSelector(
    state => state.serviceRequest.actionLoading,
  );

  /* ================= ACCEPT REQUEST ================= */
  const handleAccept = useCallback(async () => {
    if (!providerId || !request?.id) return;

    try {
      const result = await dispatch(
        acceptServiceRequest({
          providerId,
          requestId: request.id,
        }),
      ).unwrap();

      if (result?.request) {
        navigation.replace('ConsultationScreen', {
          fallbackRequest: result.request, // status = ACCEPTED
        });
      }
    } catch (e: any) {
      console.log('Accept error:', e?.message || e);
    }
  }, [dispatch, providerId, request, navigation]);

  /* ================= CANCEL REQUEST ================= */
  const handleCancel = useCallback(async () => {
    if (!providerId || !request?.id) return;

    try {
      await dispatch(
        cancelServiceRequest({
          providerId,
          requestId: request.id,
        }),
      ).unwrap();

      navigation.goBack();
    } catch (e: any) {
      console.log('Cancel error:', e?.message || e);
    }
  }, [dispatch, providerId, request, navigation]);

  /* ================= NO REQUEST ================= */
  if (!request) {
    return (
      <SafeAreaView
        style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <TextView>No request found.</TextView>
      </SafeAreaView>
    );
  }

  /* ================= UI ================= */
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#f4f7fb', padding: 20}}>
      <TextView type="semiBold" fontSize={22}>
        Request Details
      </TextView>

      <View
        style={{
          marginTop: 16,
          backgroundColor: '#fff',
          borderRadius: 16,
          padding: 16,
          shadowColor: '#000',
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 2,
        }}>
        <TextView>
          👤 {request.user?.first_name} {request.user?.last_name}
        </TextView>
        <TextView>📞 {request.user?.phone}</TextView>
        <TextView>📍 {request.location}</TextView>
        <TextView>🩺 {request.consultation_type}</TextView>
      </View>

      <View style={{marginTop: 30}}>
        <Button
          title="Accept Request"
          onPress={handleAccept}
          disabled={actionLoading}
        />

        <View style={{height: 14}} />

        <Button
          title="Cancel Request"
          backgroundColor="red"
          onPress={handleCancel}
          disabled={actionLoading}
        />
      </View>
    </SafeAreaView>
  );
}
