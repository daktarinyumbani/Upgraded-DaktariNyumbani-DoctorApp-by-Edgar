import React from 'react';
import {useSelector} from 'react-redux';
import AuthStack from './AuthNavigator';
import DrawerNavigator from './DrawerNavigator';

const Navigation = () => {
  const {user, loading} = useSelector((state: any) => state.user);

  if (loading) {
    return null;
  }

  if (!user?.token) {
    return <AuthStack />;
  }

  if (!user?.business) {
    return <DrawerNavigator />;
  }

  return <DrawerNavigator />;
};

export default Navigation;