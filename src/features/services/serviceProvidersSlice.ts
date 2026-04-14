import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';

/* ===================== GET PROVIDER ===================== */
export const getProvider = createAsyncThunk(
  'serviceProviders/getProvider',
  async ({id}: {id: number}, {rejectWithValue}) => {
    try {
      const header = await authHeader();
      const res = await fetch(`${API_URL}/service-providers/${id}`, {
        method: 'GET',
        headers: header,
      });

      const data = await res.json();
      if (!res.ok || !data.status) {
        return rejectWithValue(data.message || 'Failed to fetch provider');
      }

      return data;
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

/* ===================== UPDATE AVAILABILITY (POST ONLY) ===================== */
export const updateAvailability = createAsyncThunk(
  'serviceProviders/updateAvailability',
  async (
    {id, available}: {id: number; available: boolean},
    {rejectWithValue},
  ) => {
    try {
      const header = await authHeader();

      const res = await fetch(
        `${API_URL}/provider/service-providers/${id}/availability`,
        {
          method: 'POST', // ✅ REQUIRED BY BACKEND
          headers: {
            ...header,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({available}),
        },
      );

      const data = await res.json();
      if (!res.ok || !data.status) {
        return rejectWithValue(data.message || 'Failed to update availability');
      }

      return data;
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

/* ===================== UPDATE PROFILE (BIO ETC) ===================== */
export const updateProfile = createAsyncThunk(
  'serviceProviders/updateProfile',
  async ({id, bio}: {id: number; bio: string}, {rejectWithValue}) => {
    try {
      const header = await authHeader();

      const res = await fetch(`${API_URL}/service-providers/${id}`, {
        method: 'PUT', // ✅ THIS ROUTE ACCEPTS PUT
        headers: {
          ...header,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({bio}),
      });

      const data = await res.json();
      if (!res.ok || !data.status) {
        return rejectWithValue(data.message || 'Failed to update profile');
      }

      return data;
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

/* ===================== SLICE ===================== */
interface ServiceProviderState {
  provider: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: ServiceProviderState = {
  provider: null,
  loading: false,
  error: null,
};

const serviceProvidersSlice = createSlice({
  name: 'serviceProviders',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder

      /* ===== GET PROVIDER ===== */
      .addCase(getProvider.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProvider.fulfilled, (state, action) => {
        state.loading = false;
        state.provider = action.payload.data.provider;
      })
      .addCase(getProvider.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      /* ===== UPDATE AVAILABILITY ===== */
      .addCase(updateAvailability.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAvailability.fulfilled, (state, action) => {
        state.loading = false;
        state.provider = action.payload.data.provider;
      })
      .addCase(updateAvailability.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      /* ===== UPDATE PROFILE ===== */
      .addCase(updateProfile.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.provider = action.payload.data.provider;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {clearError} = serviceProvidersSlice.actions;
export default serviceProvidersSlice.reducer;
