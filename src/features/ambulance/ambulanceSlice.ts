import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';

import {API_URL} from '../../utils/config';

export interface AmbulanceRequestDTO {
  ambulance_id: string;
}

export interface ServiceRequestRatingDTO {
  service_request_id: string;
  rating: string;
  comment: string;
}

interface SearchAmbulanceNearbyDTO {
  latitude: string;
  longitude: string;
  type: string;
}

export const getAmbulance = createAsyncThunk(
  'ambulance/getAmbulance',
  async ({id}: any) => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/ambulances/${id}`, {
      method: 'GET',
      headers: header,
    });
    return (await response.json()) as any;
  },
);

export const searchAmbulanceNearby = createAsyncThunk(
  'ambulance/searchAmbulanceNearby',
  async (data: SearchAmbulanceNearbyDTO) => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/ambulances/search-nearby`, {
      method: 'POST',
      headers: header,
      body: JSON.stringify(data),
    });
    return (await response.json()) as any;
  },
);

export const getAmbulanceRequests = createAsyncThunk(
  'ambulance/getAmbulanceRequests',
  async () => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/ambulance-requests`, {
      method: 'GET',
      headers: header,
    });
    return (await response.json()) as any;
  },
);

export const getAmbulanceRequest = createAsyncThunk(
  'ambulance/getAmbulanceRequest',
  async ({id}: any) => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/ambulance-requests/${id}`, {
      method: 'GET',
      headers: header,
    });
    return (await response.json()) as any;
  },
);

export const postAmbulanceRequest = createAsyncThunk(
  'ambulance/postAmbulanceRequest',
  async (data: AmbulanceRequestDTO) => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/ambulance-requests`, {
      method: 'POST',
      headers: header,
      body: JSON.stringify(data),
    });
    return (await response.json()) as any;
  },
);

export const postAmbulanceRating = createAsyncThunk(
  'ambulance/postAmbulanceRating',
  async (data: ServiceRequestRatingDTO) => {
    let header: any = await authHeader();
    const response = await fetch(
      `${API_URL}/ambulance-requests/review/${data.service_request_id}`,
      {
        method: 'POST',
        headers: header,
        body: JSON.stringify(data),
      },
    );
    return (await response.json()) as any;
  },
);

const ambulanceSlice = createSlice({
  name: 'ambulance',
  initialState: {
    ambulances: [],
    ambulance: null as any,
    requests: [],
    request: {} as any,
    loading: false,
  },
  reducers: {
    clearMessage(state: any) {
      state.status = null;
    },
  },
  extraReducers: builder => {
    //FETCH SEARCH RESULTS
    builder.addCase(getAmbulance.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(getAmbulance.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.ambulance = action.payload.data.ambulance;
      }

      state.loading = false;
    });
    builder.addCase(getAmbulance.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });

    //FETCH SEARCH RESULTS
    builder.addCase(searchAmbulanceNearby.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(searchAmbulanceNearby.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.ambulances = action.payload.data.ambulances;
      }

      state.loading = false;
    });
    builder.addCase(searchAmbulanceNearby.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });

    //GET REQUESTS
    builder.addCase(getAmbulanceRequests.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(getAmbulanceRequests.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.requests = action.payload.data.requests;
      }

      state.loading = false;
    });
    builder.addCase(getAmbulanceRequests.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });

    //GET REQUEST
    builder.addCase(getAmbulanceRequest.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(getAmbulanceRequest.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.request = action.payload.data.request;
      }

      state.loading = false;
    });
    builder.addCase(getAmbulanceRequest.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });

    //MAKE SERVICE REQUEST
    builder.addCase(postAmbulanceRequest.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(postAmbulanceRequest.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);
      state.loading = false;
    });
    builder.addCase(postAmbulanceRequest.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });

    //POST REVIEW
    builder.addCase(postAmbulanceRating.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(postAmbulanceRating.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);
      state.loading = false;
    });
    builder.addCase(postAmbulanceRating.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });
  },
});

export const {clearMessage} = ambulanceSlice.actions;

export default ambulanceSlice.reducer;
