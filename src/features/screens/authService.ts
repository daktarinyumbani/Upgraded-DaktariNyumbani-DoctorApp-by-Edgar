import axios from 'axios';
import {API_URL} from '../../utils/config';

export interface SetPasswordPayload {
  phone: string;
  password: string;
  password_confirmation: string;
}

export interface SetPasswordResponse {
  success?: boolean;
  message: string;
}

export const setPassword = async (
  data: SetPasswordPayload,
): Promise<SetPasswordResponse> => {

  try { 
    const response = await axios.post(`${API_URL}/auth/set-password`, data, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });

    return response.data;
  } catch (error: any) {
    if (error.response) {
      return {
        success: false,
        message: error.response.data?.message || 'Failed to set password.',
      };
    }

    return {
      success: false,
      message: 'Network error. Please try again.',
    };
  }
};
