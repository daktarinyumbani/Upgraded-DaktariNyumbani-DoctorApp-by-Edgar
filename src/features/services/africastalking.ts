import axios from 'axios';
import {AT_USERNAME, AT_API_KEY, AT_BASE_URL} from '@env';

export const sendSMS = async (phone: string, message: string) => {
  try {
    const body = `username=${encodeURIComponent(
      AT_USERNAME,
    )}&to=${encodeURIComponent(phone)}&message=${encodeURIComponent(message)}`;

    const response = await axios.post(AT_BASE_URL, body, {
      headers: {
        apikey: AT_API_KEY,
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      timeout: 15000,
    });

    const result = response.data;

    if (
      result?.SMSMessageData?.Recipients &&
      result.SMSMessageData.Recipients.length > 0
    ) {
      const failed = result.SMSMessageData.Recipients.filter(
        (r: any) => r.status !== 'Success',
      );

      if (failed.length) {
        return {success: false, error: failed};
      }

      return {success: true};
    }

    return {success: false, error: "Invalid Africa's Talking response"};
  } catch (error: any) {
    console.log(
      'AFRICASTALKING ERROR:',
      error?.response?.data || error.message,
    );

    return {
      success: false,
      error: error?.response?.data || error.message,
    };
  }
};