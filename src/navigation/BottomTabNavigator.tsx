import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Feather as Icon} from '@react-native-vector-icons/feather';

import Home from '../features/home/Home';
import RequestActionScreen from '../features/screens/RequestActionScreen';
import ConsultationScreen from '../features/screens/ConsultationScreen';
// import ReferScreen from '../features/screens/ReferScreen';

import Blog from '../features/blog/Blog';
import ViewBlog from '../features/blog/ViewBlog';
import Consultations from '../features/consultations/Consultations';
import Account from '../features/account/Account';

import {colors} from '../utils/colors';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const stackNavOptions = {
  headerShown: false,
};

const HomeStack = () => (
  <Stack.Navigator screenOptions={stackNavOptions}>
    <Stack.Screen name="HomePage" component={Home} />
    <Stack.Screen name="RequestActionScreen" component={RequestActionScreen} />
    <Stack.Screen name="ConsultationScreen" component={ConsultationScreen} />
    {/* <Stack.Screen name="ReferScreen" component={ReferScreen} /> */}
  </Stack.Navigator>
);

const BlogStack = () => (
  <Stack.Navigator screenOptions={stackNavOptions}>
    <Stack.Screen name="BlogPage" component={Blog} />
    <Stack.Screen name="ViewBlog" component={ViewBlog} />
  </Stack.Navigator>
);

const renderHomeIcon = ({
  color,
  size,
}: {
  color: string;
  size: number;
}) => <Icon name="home" size={size} color={color} />;

const renderConsultationsIcon = ({
  color,
  size,
}: {
  color: string;
  size: number;
}) => <Icon name="calendar" size={size} color={color} />;

const renderBlogIcon = ({
  color,
  size,
}: {
  color: string;
  size: number;
}) => <Icon name="book-open" size={size} color={color} />;

const renderProfileIcon = ({
  color,
  size,
}: {
  color: string;
  size: number;
}) => <Icon name="user" size={size} color={color} />;

const tabNavScreenOptions = ({route}: any) => {
  let tabBarIcon;

  switch (route.name) {
    case 'Home':
      tabBarIcon = renderHomeIcon;
      break;
    case 'Consultations':
      tabBarIcon = renderConsultationsIcon;
      break;
    case 'Blog':
      tabBarIcon = renderBlogIcon;
      break;
    case 'Profile':
      tabBarIcon = renderProfileIcon;
      break;
    default:
      tabBarIcon = renderHomeIcon;
      break;
  }

  return {
    headerShown: false,
    tabBarIcon,
    tabBarActiveTintColor: colors.secondaryOrange,
    tabBarInactiveTintColor: colors.alsoGrey || 'gray',
  };
};

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator screenOptions={tabNavScreenOptions}>
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Consultations" component={Consultations} />
      <Tab.Screen name="Blog" component={BlogStack} />
      <Tab.Screen name="Profile" component={Account} />
    </Tab.Navigator>
  );
}