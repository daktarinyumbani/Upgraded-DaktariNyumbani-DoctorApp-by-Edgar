import AsyncStorage from '@react-native-async-storage/async-storage';
import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {API_URL} from '../../utils/config';

// ----------------- TYPES -----------------
interface Specialty {
  id: number;
  category_id: string;
  name: string;
  icon: string;
  created_at: string | null;
  updated_at: string | null;
}

interface ServiceProvider {
  id: number;
  user_id: string;
  specialty_id: string;
  company_name?: string | null;
  qualification: string;
  reg_number: string;
  board_status: string;
  current_hospital: string;
  bio: string;
  available: string;
  address: string;
  latitude: string;
  longitude: string;
  cost: string;
  active: string;
  created_at: string;
  updated_at: string;
  specialty: Specialty;
}

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  token?: string;
  service_provider?: ServiceProvider | null;
}

interface UserData {
  status: boolean;
  user: User;
  token?: string;
  config?: object;
  message?: string;
}

interface UserLoginDTO {
  phone: string;
  password: string;
}

interface UserRegisterDTO {
  first_name: string;
  last_name: string;
  phone: string;
  password: string;
}

interface PhoneVerificationDTO {
  user_id: string;
  code: string;
}

interface ForgotPasswordDTO {
  phone: string;
}

interface ResetPasswordDTO {
  phone: string;
  code: string;
  password: string;
}

interface UserState {
  user: User;
  loading: boolean;
  status: string;
}

// ----------------- THUNKS -----------------
export const userLogin = createAsyncThunk<UserData, UserLoginDTO>(
  'users/userLogin',
  async (data, thunkAPI) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data),
      });

      const text = await res.text();
      console.log('RAW LOGIN RESPONSE =>', text);

      let json: UserData;
      try {
        json = JSON.parse(text);
      } catch {
        return thunkAPI.rejectWithValue('Server returned non-JSON response');
      }

      if (!res.ok || !json.status) {
        return thunkAPI.rejectWithValue(json.message || 'Login failed');
      }

      if (!json.user?.service_provider?.id) {
        return thunkAPI.rejectWithValue('The user is not a provider');
      }

      return json;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Network error');
    }
  },
);

export const userRegister = createAsyncThunk<UserData, UserRegisterDTO>(
  'users/userRegister',
  async data => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data),
    });
    return (await res.json()) as UserData;
  },
);

export const resendOtp = createAsyncThunk(
  'users/resendOtp',
  async ({user_id, phone}: {user_id: string; phone: string}) => {
    const res = await fetch(`${API_URL}/auth/send-otp`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({userId: user_id, phone}),
    });
    return await res.json();
  },
);

export const userVerify = createAsyncThunk(
  'users/userVerify',
  async ({user_id, code}: PhoneVerificationDTO) => {
    const res = await fetch(`${API_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({userId: user_id, code}),
    });
    return await res.json();
  },
);

export const forgotPassword = createAsyncThunk(
  'users/forgotPassword',
  async (data: ForgotPasswordDTO) => {
    const res = await fetch(`${API_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data),
    });
    return await res.json();
  },
);

export const resetPassword = createAsyncThunk<UserData, ResetPasswordDTO>(
  'users/resetPassword',
  async data => {
    const res = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data),
    });
    return (await res.json()) as UserData;
  },
);

// ----------------- HELPERS -----------------
function logout(state: UserState) {
  state.user = {} as User;
  state.status = '';
  AsyncStorage.removeItem('token');
}

function setStatus(state: UserState, message?: string) {
  state.status = message || '';
}

// ----------------- INITIAL STATE -----------------
const initialState: UserState = {
  user: {} as User,
  loading: false,
  status: '',
};

// ----------------- SLICE -----------------
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    userLogout: logout,
    clearMessage(state) {
      state.status = '';
    },
  },
  extraReducers: builder => {
    // --- LOGIN ---
    builder
      .addCase(userLogin.pending, state => {
        state.loading = true;
        state.status = '';
      })
      .addCase(
        userLogin.fulfilled,
        (state, action: PayloadAction<UserData>) => {
          state.loading = false;
          state.user = action.payload.user;
          state.user.token = action.payload.token;

          if (action.payload.token) {
            AsyncStorage.setItem('token', action.payload.token);
          }

          state.status = 'Login successful';
        },
      )
      .addCase(userLogin.rejected, (state, action: any) => {
        state.loading = false;
        state.user = {} as User;
        AsyncStorage.removeItem('token');
        state.status = action.payload || 'Login failed';
      });

    // --- REGISTER ---
    builder
      .addCase(userRegister.pending, state => {
        state.loading = true;
        setStatus(state, '');
      })
      .addCase(
        userRegister.fulfilled,
        (state, action: PayloadAction<UserData>) => {
          state.loading = false;
          if (action.payload.status) {
            state.user = action.payload.user;
            setStatus(state, 'Registration successful. OTP sent!');
          } else {
            setStatus(state, 'Registration failed');
          }
        },
      )
      .addCase(userRegister.rejected, (state, action) => {
        state.loading = false;
        setStatus(state, action.error.message);
      });

    // --- RESEND OTP ---
    builder
      .addCase(resendOtp.pending, state => {
        state.loading = true;
        setStatus(state, '');
      })
      .addCase(resendOtp.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        setStatus(
          state,
          action.payload.success
            ? action.payload.message || 'OTP sent successfully'
            : action.payload.message || 'Failed to send OTP',
        );
      })
      .addCase(resendOtp.rejected, (state, action) => {
        state.loading = false;
        setStatus(state, action.error.message);
      });

    // --- VERIFY OTP ---
    builder
      .addCase(userVerify.pending, state => {
        state.loading = true;
        setStatus(state, '');
      })
      .addCase(userVerify.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        if (action.payload.success) {
          setStatus(state, 'OTP verified successfully!');
          if (action.payload.token) {
            state.user.token = action.payload.token;
            AsyncStorage.setItem('token', action.payload.token);
          }
        } else {
          setStatus(state, action.payload.message || 'OTP verification failed');
        }
      })
      .addCase(userVerify.rejected, (state, action) => {
        state.loading = false;
        setStatus(state, action.error.message);
      });

    // --- FORGOT PASSWORD ---
    builder
      .addCase(forgotPassword.pending, state => {
        state.loading = true;
        setStatus(state, '');
      })
      .addCase(forgotPassword.fulfilled, (state, action: any) => {
        state.loading = false;
        setStatus(
          state,
          action.payload.status ? 'OTP sent for password reset' : 'Failed',
        );
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        setStatus(state, action.error.message);
      });

    // --- RESET PASSWORD ---
    builder
      .addCase(resetPassword.pending, state => {
        state.loading = true;
        setStatus(state, '');
      })
      .addCase(
        resetPassword.fulfilled,
        (state, action: PayloadAction<UserData>) => {
          state.loading = false;
          if (action.payload.status && action.payload.token) {
            state.user.token = action.payload.token;
            AsyncStorage.setItem('token', action.payload.token);
          }
          setStatus(
            state,
            action.payload.status
              ? 'Password reset successfully'
              : 'Reset failed',
          );
        },
      )
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        setStatus(state, action.error.message);
      });
  },
});

export const {userLogout, clearMessage} = userSlice.actions;
export default userSlice.reducer;