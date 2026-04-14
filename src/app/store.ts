import {configureStore, combineReducers} from '@reduxjs/toolkit';
import {useDispatch, useSelector, TypedUseSelectorHook} from 'react-redux';
import {
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import userReducer from '../features/auth/userSlice';
import servicesReducer from '../features/services/servicesSlice';
import serviceProvidersReducer from '../features/services/serviceProvidersSlice';
import serviceRequestReducer from '../features/consultations/serviceRequestSlice';
import ambulanceReducer from '../features/ambulance/ambulanceSlice';
import blogReducer from '../features/blog/blogSlice';
import businessesReducer from '../features/businesses/businessesSlice';

const rootReducer = combineReducers({
  user: userReducer,
  services: servicesReducer,
  serviceProviders: serviceProvidersReducer,
  serviceRequest: serviceRequestReducer,
  ambulance: ambulanceReducer,
  blog: blogReducer,
  businesses: businessesReducer,
});

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['user', 'services', 'serviceRequest'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
      immutableCheck: false,
    }),
  devTools: __DEV__,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;