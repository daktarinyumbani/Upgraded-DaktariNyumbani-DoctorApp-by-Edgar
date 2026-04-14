import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';

import {API_URL} from './../../utils/config';

interface SearchNearbyDTO {
  latitude: string;
  longitude: string;
  service: string;
  specialty: string;
}

export const getCategories = createAsyncThunk(
  'services/getCategories',
  async () => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/categories`, {
      method: 'GET',
      headers: header,
    });
    return (await response.json()) as any;
  },
);

export const searchNearby = createAsyncThunk(
  'services/searchNearby',
  async (data: SearchNearbyDTO) => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/service-providers/search-nearby`, {
      method: 'POST',
      headers: header,
      body: JSON.stringify(data),
    });
    return (await response.json()) as any;
  },
);

const servicesSlice = createSlice({
  name: 'services',
  initialState: {
    categories: [],
    providers: [] as any,
    loading: false,
  },
  reducers: {
    clearMessage(state: any) {
      state.status = null;
    },
  },
  extraReducers: builder => {
    //GET CATEGORIES
    builder.addCase(getCategories.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(getCategories.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.categories = action.payload.data.categories;
      }

      state.loading = false;
    });
    builder.addCase(getCategories.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });

    //FETCH SEARCH RESULTS
    builder.addCase(searchNearby.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(searchNearby.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.providers = action.payload.data.providers;
      }

      state.loading = false;
    });
    builder.addCase(searchNearby.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });
  },
});

export const {clearMessage} = servicesSlice.actions;

export default servicesSlice.reducer;
