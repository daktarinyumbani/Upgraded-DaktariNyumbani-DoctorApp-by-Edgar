import React from 'react';
import {Image, TouchableOpacity, StyleSheet} from 'react-native';
import {
  createDrawerNavigator,
  DrawerContentComponentProps,
  DrawerNavigationOptions,
} from '@react-navigation/drawer';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Feather as Icon} from '@react-native-vector-icons/feather';

import BottomTabNavigator from './BottomTabNavigator';
import CustomDrawerContent from './CustomDrawerContent';
import {globalStyles} from '../style/global';
import {colors} from '../utils/colors';

import Consultations from '../features/consultations/Consultations';
import ViewConsultation from '../features/consultations/ViewConsultation';
import AmbulanceRequests from '../features/ambulance-requests/AmbulanceRequests';
import ViewAmbulanceRequest from '../features/ambulance-requests/ViewAmbulanceRequest';
import Search from '../features/services/request/Search';
import Profile from '../features/services/profile/Profile';
import Contact from '../features/contact/Contact';
import Businesses from '../features/businesses/Businesses';
import ViewBusiness from '../features/businesses/ViewBusiness';
import Account from '../features/account/Account';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

const stackNavOptions = {
  headerShown: false,
};

const HeaderTitle = () => (
  <Image
    source={require('../../assets/images/logo-horiz.png')}
    style={globalStyles.horizontalLogo}
    resizeMode="contain"
  />
);

const MenuButton = ({onPress}: {onPress: () => void}) => (
  <TouchableOpacity onPress={onPress} style={styles.menuButton}>
    <Icon name="menu" size={24} color={colors.primaryBlue} />
  </TouchableOpacity>
);

const dashboardOptions: DrawerNavigationOptions = {
  drawerIcon: ({color, size}) => (
    <Icon name="grid" color={color} size={size} />
  ),
};

const consultationsOptions: DrawerNavigationOptions = {
  drawerIcon: ({color, size}) => (
    <Icon name="message-square" color={color} size={size} />
  ),
};

const ambulanceOptions: DrawerNavigationOptions = {
  drawerIcon: ({color, size}) => (
    <Icon name="truck" color={color} size={size} />
  ),
};

const searchOptions: DrawerNavigationOptions = {
  drawerIcon: ({color, size}) => (
    <Icon name="search" color={color} size={size} />
  ),
};

const businessesOptions: DrawerNavigationOptions = {
  drawerIcon: ({color, size}) => (
    <Icon name="briefcase" color={color} size={size} />
  ),
};

const contactOptions: DrawerNavigationOptions = {
  drawerIcon: ({color, size}) => (
    <Icon name="phone" color={color} size={size} />
  ),
};

const accountOptions: DrawerNavigationOptions = {
  drawerIcon: ({color, size}) => (
    <Icon name="user" color={color} size={size} />
  ),
};

const renderDrawerContent = (props: DrawerContentComponentProps) => (
  <CustomDrawerContent {...props} />
);

const ConsultationStack = () => (
  <Stack.Navigator screenOptions={stackNavOptions}>
    <Stack.Screen name="Consultations" component={Consultations} />
    <Stack.Screen name="ViewConsultation" component={ViewConsultation} />
  </Stack.Navigator>
);

const AmbulanceRequestsStack = () => (
  <Stack.Navigator screenOptions={stackNavOptions}>
    <Stack.Screen name="AmbulanceRequests" component={AmbulanceRequests} />
    <Stack.Screen
      name="ViewAmbulanceRequest"
      component={ViewAmbulanceRequest}
    />
  </Stack.Navigator>
);

const SearchStack = () => (
  <Stack.Navigator screenOptions={stackNavOptions}>
    <Stack.Screen name="Search" component={Search} />
    <Stack.Screen name="Profile" component={Profile} />
  </Stack.Navigator>
);

const BusinessesStack = () => (
  <Stack.Navigator screenOptions={stackNavOptions}>
    <Stack.Screen name="Businesses" component={Businesses} />
    <Stack.Screen name="ViewBusiness" component={ViewBusiness} />
  </Stack.Navigator>
);

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      initialRouteName="Dashboard"
      drawerContent={renderDrawerContent}
      screenOptions={({navigation}) => ({
        headerShown: true,
        headerTitle: HeaderTitle,
        headerTitleAlign: 'center',
        headerTintColor: colors.primaryBlue,
        drawerActiveTintColor: colors.primaryBlue,
        drawerInactiveTintColor: colors.alsoGrey,
        headerLeft: () => (
          <MenuButton onPress={() => navigation.openDrawer()} />
        ),
      })}>
      <Drawer.Screen
        name="Dashboard"
        component={BottomTabNavigator}
        options={dashboardOptions}
      />
      <Drawer.Screen
        name="Consultations"
        component={ConsultationStack}
        options={consultationsOptions}
      />
      <Drawer.Screen
        name="Ambulance Requests"
        component={AmbulanceRequestsStack}
        options={ambulanceOptions}
      />
      <Drawer.Screen
        name="Search"
        component={SearchStack}
        options={searchOptions}
      />
      <Drawer.Screen
        name="Businesses"
        component={BusinessesStack}
        options={businessesOptions}
      />
      <Drawer.Screen
        name="Contact"
        component={Contact}
        options={contactOptions}
      />
      <Drawer.Screen
        name="Account"
        component={Account}
        options={accountOptions}
      />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  menuButton: {
    marginLeft: 16,
    padding: 6,
  },
});