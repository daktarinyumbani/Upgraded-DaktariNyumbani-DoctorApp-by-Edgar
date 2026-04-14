import {
  createSlice,
  createAsyncThunk,
  isAnyOf,
  PayloadAction,
} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';

/* ============================ TYPES ============================ */
export type ServiceRequestStatus =
  | 'NEW'
  | 'PENDING'
  | 'ACCEPTED'
  | 'STARTED'
  | 'FINISHED'
  | 'CANCELED'
  | 'REFERRED';

export interface ServiceRequest {
  id: number;
  status: ServiceRequestStatus;
  started_at: string | null;
  ended_at: string | null;
  [key: string]: any;
}

export interface ServiceRequestDTO {
  service_id: number;
  service_provider_id: number;
  date: string;
}

export interface NormalizedPayload {
  request: ServiceRequest | null;
  requests: ServiceRequest[];
  isAvailable?: boolean;
  message?: string | null;
  aborted?: boolean;
}

interface ServiceRequestState {
  requests: ServiceRequest[];
  isAvailable: boolean;
  requestsLoading: boolean;
  actionLoading: boolean;
  message: string | null;
}

/* ============================ HELPERS ============================ */
const safeJson = async (res: Response, signal?: AbortSignal) => {
  if (signal?.aborted) {
    const error = new Error('Aborted');
    error.name = 'AbortError';
    throw error;
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : {};

  if (!res.ok) {
    throw data;
  }

  return data;
};

const normalizeRequest = (req: any): ServiceRequest | null => {
  if (!req || typeof req !== 'object' || typeof req.id !== 'number') {
    return null;
  }

  const status = String(req.status ?? 'NEW').toUpperCase() as ServiceRequestStatus;

  let started_at: string | null = req.started_at ?? null;
  let ended_at: string | null = req.ended_at ?? null;

  if (status === 'STARTED' && !started_at) {
    started_at = new Date().toISOString();
  }

  if (status === 'FINISHED') {
    started_at = started_at ?? new Date().toISOString();
    ended_at = ended_at ?? new Date().toISOString();
  }

  return {
    ...req,
    user: req.user ?? null,
    serviceProvider: req.serviceProvider ?? null,
    status,
    started_at,
    ended_at,
  };
};

const normalizeResponse = (res: any): NormalizedPayload => {
  const payload = res?.data ?? res ?? {};
  const rawRequest =
    payload.request ?? (typeof payload.id === 'number' ? payload : null);

  return {
    request: normalizeRequest(rawRequest),
    requests: Array.isArray(payload.requests)
      ? payload.requests
          .map(normalizeRequest)
          .filter((r: unknown): r is ServiceRequest => Boolean(r))
      : [],
    isAvailable:
      typeof payload.available === 'boolean'
        ? payload.available
        : payload.isAvailable,
    message: payload.message ?? res?.message ?? null,
  };
};

const abortGuard = (error: any, rejectWithValue: any) => {
  if (error?.name === 'AbortError') {
    return rejectWithValue({aborted: true});
  }

  return rejectWithValue(error);
};

/* ============================ THUNKS ============================ */
export const getRequests = createAsyncThunk<
  NormalizedPayload,
  void,
  {rejectValue: any}
>('serviceRequest/getRequests', async (_, thunkAPI) => {
  try {
    const token = await AsyncStorage.getItem('token');

    if (!token) {
      return thunkAPI.rejectWithValue({message: 'No token'});
    }

    const res = await fetch(`${API_URL}/provider/service-requests`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const json = await safeJson(res);

    if (!json?.status) {
      return thunkAPI.rejectWithValue({
        message: json?.message || 'Failed to load requests',
      });
    }

    return normalizeResponse(json);
  } catch (error: any) {
    return thunkAPI.rejectWithValue({
      message: error?.message || 'Failed to load requests',
    });
  }
});

export const postRequest = createAsyncThunk<
  NormalizedPayload,
  ServiceRequestDTO,
  {rejectValue: any}
>('serviceRequest/postRequest', async (payload, {rejectWithValue, signal}) => {
  try {
    const res = await fetch(`${API_URL}/service-requests`, {
      method: 'POST',
      headers: {
        ...(await authHeader()),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal,
    });

    return normalizeResponse(await safeJson(res, signal));
  } catch (error) {
    return abortGuard(error, rejectWithValue);
  }
});

export const updateAvailability = createAsyncThunk<
  {isAvailable: boolean},
  {providerId: number; isAvailable: boolean},
  {rejectValue: string}
>(
  'serviceRequest/updateAvailability',
  async ({providerId, isAvailable}, thunkAPI) => {
    try {
      const token = await AsyncStorage.getItem('token');

      if (!token) {
        return thunkAPI.rejectWithValue('No auth token found');
      }

      const res = await fetch(
        `${API_URL}/provider/service-providers/${providerId}/availability`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({available: isAvailable}),
        },
      );

      const text = await res.text();
      const json = text ? JSON.parse(text) : {};

      if (!res.ok || !json.status) {
        return thunkAPI.rejectWithValue(
          json.message || 'Availability update failed',
        );
      }

      return {isAvailable: json.data.available};
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.message || 'Network error');
    }
  },
);

/* ============================ PROVIDER ACTIONS ============================ */
const providerLifecycle = (name: string, action: string) =>
  createAsyncThunk<
    NormalizedPayload,
    {providerId: number; requestId: number},
    {rejectValue: any}
  >(
    `serviceRequest/${name}`,
    async ({providerId, requestId}, {rejectWithValue, signal}) => {
      try {
        const res = await fetch(
          `${API_URL}/provider/service-providers/${providerId}/${action}-request/${requestId}`,
          {
            method: 'POST',
            headers: await authHeader(),
            signal,
          },
        );

        return normalizeResponse(await safeJson(res, signal));
      } catch (error) {
        return abortGuard(error, rejectWithValue);
      }
    },
  );

export const acceptServiceRequest = providerLifecycle('accept', 'accept');
export const startServiceRequest = providerLifecycle('start', 'start');
export const finishServiceRequest = providerLifecycle('finish', 'finish');
export const cancelServiceRequest = providerLifecycle('cancel', 'cancel');

/* ============================ STATE ============================ */
const initialState: ServiceRequestState = {
  requests: [],
  isAvailable: false,
  requestsLoading: false,
  actionLoading: false,
  message: null,
};

/* ============================ SLICE ============================ */
const serviceRequestSlice = createSlice({
  name: 'serviceRequest',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      /* ===== GET REQUESTS ===== */
      .addCase(getRequests.pending, state => {
        state.requestsLoading = true;
        state.message = null;
      })
      .addCase(
        getRequests.fulfilled,
        (state, action: PayloadAction<NormalizedPayload>) => {
          state.requestsLoading = false;
          state.message = null;
          state.requests = action.payload.requests;

          if (typeof action.payload.isAvailable === 'boolean') {
            state.isAvailable = action.payload.isAvailable;
          }
        },
      )

      /* ===== AVAILABILITY ===== */
      .addCase(updateAvailability.pending, state => {
        state.actionLoading = true;
        state.message = null;
      })
      .addCase(updateAvailability.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.isAvailable = action.payload.isAvailable;
      })
      .addCase(updateAvailability.rejected, (state, action) => {
        state.actionLoading = false;
        state.message =
          (action.payload as string) ||
          action.error?.message ||
          'Availability update failed';
      })

      /* ===== ACTION LOADING ===== */
      .addMatcher(
        isAnyOf(
          postRequest.pending,
          acceptServiceRequest.pending,
          startServiceRequest.pending,
          finishServiceRequest.pending,
          cancelServiceRequest.pending,
        ),
        state => {
          state.actionLoading = true;
          state.message = null;
        },
      )

      /* ===== ACTION SUCCESS ===== */
      .addMatcher(
        isAnyOf(
          postRequest.fulfilled,
          acceptServiceRequest.fulfilled,
          startServiceRequest.fulfilled,
          finishServiceRequest.fulfilled,
          cancelServiceRequest.fulfilled,
        ),
        (state, action: PayloadAction<NormalizedPayload>) => {
          if (action.payload?.aborted) {
            return;
          }

          state.actionLoading = false;
          state.message = null;

          const updated = action.payload.request;

          if (updated) {
            const index = state.requests.findIndex(r => r.id === updated.id);

            if (index >= 0) {
              state.requests[index] = updated;
            } else {
              state.requests.push(updated);
            }
          }

          if (typeof action.payload.isAvailable === 'boolean') {
            state.isAvailable = action.payload.isAvailable;
          }
        },
      )

      /* ===== GLOBAL ERRORS ===== */
      .addMatcher(
        isAnyOf(
          getRequests.rejected,
          postRequest.rejected,
          updateAvailability.rejected,
          acceptServiceRequest.rejected,
          startServiceRequest.rejected,
          finishServiceRequest.rejected,
          cancelServiceRequest.rejected,
        ),
        (state, action: any) => {
          if (action.payload?.aborted) {
            return;
          }

          state.requestsLoading = false;
          state.actionLoading = false;
          state.message =
            action.payload?.message ||
            action.payload ||
            action.error?.message ||
            'Something went wrong';
        },
      );
  },
});

/* ============================ SELECTORS ============================ */
export const selectNewRequests = (state: any) =>
  (state.serviceRequest.requests || []).filter(
    (r: ServiceRequest) => r.status === 'NEW',
  );

export const selectHandledRequests = (state: any) =>
  (state.serviceRequest.requests || []).filter((r: ServiceRequest) =>
    ['ACCEPTED', 'STARTED', 'FINISHED', 'CANCELED', 'REFERRED'].includes(
      r.status,
    ),
  );

export const selectRequestById = (state: any, id: number) =>
  state.serviceRequest.requests.find((r: ServiceRequest) => r.id === id) ??
  null;

export default serviceRequestSlice.reducer;