import React from 'react';
import {Alert} from 'react-native';
import {DrawerContentScrollView} from '@react-navigation/drawer';
import styled from 'styled-components/native';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import {useDispatch} from 'react-redux';

import {userLogout} from './../features/auth/userSlice';
import {colors} from '../utils/colors';
import TextView from '../components/TextView';

const StyledDrawerScrollView = styled(DrawerContentScrollView)`
  flex: 1;
  background-color: ${colors.white};
`;

const DrawerHeader = styled.View`
  height: 120px;
  align-items: flex-start;
  justify-content: center;
  margin-left: 10px;
  padding-top: 35px;
`;

const LogoImage = styled.Image`
  width: 90%;
  height: 82px;
`;

const VersionContainer = styled.View`
  margin-top: 20px;
`;

const DrawerRowsContainer = styled.View`
  margin-top: 10px;
`;

const DrawerRow = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  padding-vertical: 8px;
`;

const DrawerIconContainer = styled.View`
  width: 75px;
  padding: 15px;
  padding-right: 20px;
  align-items: center;
  justify-content: center;
`;

const drawerItems: Array<{
  name: string;
  icon: string;
  screen: string;
  params?: any;
}> = [
  {
    name: 'Dashboard',
    icon: 'grid',
    screen: 'Dashboard',
  },
  {
    name: 'Requests & Consultations',
    icon: 'message-square',
    screen: 'Consultations',
  },
  {
    name: 'Account',
    icon: 'user',
    screen: 'Account',
  },
  {
    name: 'Contact Us',
    icon: 'phone',
    screen: 'Contact',
  },
];

const CustomDrawerContent = (props: any) => {
  const dispatch = useDispatch();

  const handleNavigate = (screen: string, params?: any) => {
    if (params) {
      props.navigation.navigate(screen, params);
    } else {
      props.navigation.navigate(screen);
    }

    props.navigation.closeDrawer();
  };

  const confirmLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'OK',
        onPress: () => {
          dispatch(userLogout());
        },
      },
    ]);
  };

  return (
    <StyledDrawerScrollView {...props}>
      <DrawerHeader>
        <LogoImage source={require('./../../assets/images/logo-horiz.png')} />

        <VersionContainer>
          <TextView fontSize={11} color={colors.primaryBlue} type="regular">
            Version 3.0.0
          </TextView>
        </VersionContainer>
      </DrawerHeader>

      <DrawerRowsContainer>
        {drawerItems.map(item => (
          <DrawerRow
            key={item.name}
            onPress={() => handleNavigate(item.screen, item.params)}>
            <DrawerIconContainer>
              <Icon name={item.icon as any} color={colors.alsoGrey} size={22} />
            </DrawerIconContainer>

            <TextView fontSize={14} color={colors.alsoGrey} type="regular">
              {item.name}
            </TextView>
          </DrawerRow>
        ))}

        <DrawerRow onPress={confirmLogout}>
          <DrawerIconContainer>
            <Icon name="log-out" color={colors.alsoGrey} size={22} />
          </DrawerIconContainer>

          <TextView fontSize={14} color={colors.alsoGrey} type="regular">
            Logout
          </TextView>
        </DrawerRow>
      </DrawerRowsContainer>
    </StyledDrawerScrollView>
  );
};

export default CustomDrawerContent;