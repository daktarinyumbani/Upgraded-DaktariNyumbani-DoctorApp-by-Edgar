import {sendSMS} from './africastalking';

export type SendOTPResponse =
  | {success: true; otp: string}
  | {success: false};

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const sendOTP = async (phone: string): Promise<SendOTPResponse> => {
  const otp = generateOTP();
  const message = `Your verification code is ${otp}. Do not share it with anyone.`;

  try {
    console.log('Sending OTP to:', phone);

    const res = await sendSMS(phone, message);
    console.log('sendSMS response:', res);

    if (!res || res.success !== true) {
      console.error('Failed to send OTP:', res?.error || 'Unknown error');
      return {success: false};
    }

    return {
      success: true,
      otp,
    };
  } catch (error: any) {
    console.error('Error in sendOTP:', error?.response?.data || error.message);
    return {success: false};
  }
};