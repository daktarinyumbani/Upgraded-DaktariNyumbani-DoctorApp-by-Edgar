import React from 'react';
import {View, ActivityIndicator, StyleSheet} from 'react-native';
import {useSelector} from 'react-redux';

import AuthStack from './AuthNavigator';
import DrawerNavigator from './DrawerNavigator';

const Navigation = () => {
  const authState = useSelector((state: any) => state.user);

  const user = authState?.user;
  const loading = authState?.loading;

  /**
   * Support both possible Redux structures:
   * 1. state.user.token
   * 2. state.user.user.token
   */
  const token = authState?.token || user?.token || '';

  /**
   * This is a service provider app.
   * Some backend responses may still show account: "patient",
   * but if service_provider exists, treat it as provider account.
   */
  const serviceProviderId =
    user?.service_provider?.id ||
    user?.serviceProvider?.id ||
    user?.service_provider_id ||
    null;

  const isLoggedIn = Boolean(token || user?.id);

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#1D4ED8" />
      </View>
    );
  }

  if (!isLoggedIn) {
    return <AuthStack />;
  }

  /**
   * After successful login, show the provider dashboard.
   * Do not check user.business here because this app is for service providers,
   * not business accounts.
   */
  return <DrawerNavigator />;
};

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7FAFF',
  },
});

export default Navigation;