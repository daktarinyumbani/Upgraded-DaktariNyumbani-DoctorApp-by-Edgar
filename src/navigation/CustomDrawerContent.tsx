import React, {useMemo} from 'react';
import {Alert, ScrollView} from 'react-native';
import styled from 'styled-components/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import {useDispatch, useSelector} from 'react-redux';

import {userLogout} from './../features/auth/userSlice';
import TextView from '../components/TextView';

const palette = {
  primaryBlue: '#1D4ED8',
  deepBlue: '#163EAA',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  lightOrange: '#FFF1E8',
  white: '#FFFFFF',
  background: '#F7FAFF',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  success: '#16A34A',
  danger: '#DC2626',
  dangerBg: '#FFF1F2',
};

type DrawerItemType = {
  name: string;
  subtitle: string;
  icon: string;
  screen: string;
  params?: any;
};

const Root = styled(SafeAreaView)`
  flex: 1;
  background-color: ${palette.background};
`;

const DrawerContainer = styled.View`
  flex: 1;
  padding-horizontal: 14px;
  padding-bottom: 14px;
`;

const DrawerHeader = styled.View`
  background-color: ${palette.primaryBlue};
  border-radius: 28px;
  padding: 18px;
  margin-top: 10px;
  margin-bottom: 14px;
  shadow-color: #0f172a;
  shadow-opacity: 0.14;
  shadow-radius: 12px;
  elevation: 5;
`;

const LogoCard = styled.View`
  background-color: ${palette.white};
  border-radius: 20px;
  padding-horizontal: 12px;
  padding-vertical: 10px;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
`;

const LogoImage = styled.Image`
  width: 100%;
  height: 48px;
`;

const ProfileRow = styled.View`
  flex-direction: row;
  align-items: center;
`;

const AvatarCircle = styled.View`
  width: 50px;
  height: 50px;
  border-radius: 25px;
  background-color: ${palette.primaryOrange};
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  border-width: 2px;
  border-color: rgba(255, 255, 255, 0.35);
`;

const ProfileTextWrap = styled.View`
  flex: 1;
`;

const StatusPill = styled.View`
  margin-top: 8px;
  align-self: flex-start;
  flex-direction: row;
  align-items: center;
  background-color: rgba(255, 255, 255, 0.16);
  padding-horizontal: 10px;
  padding-vertical: 6px;
  border-radius: 999px;
`;

const StatusDot = styled.View`
  width: 7px;
  height: 7px;
  border-radius: 4px;
  background-color: #22c55e;
  margin-right: 7px;
`;

const VersionBadge = styled.View`
  margin-top: 14px;
  align-self: flex-start;
  background-color: ${palette.lightBlue};
  padding-horizontal: 11px;
  padding-vertical: 6px;
  border-radius: 999px;
`;

const MenuSection = styled.View`
  flex: 1;
  min-height: 0px;
`;

const SectionLabel = styled.View`
  margin-bottom: 8px;
  padding-horizontal: 6px;
`;

const MenuScrollCard = styled.View`
  flex: 1;
  background-color: ${palette.white};
  border-radius: 26px;
  padding-vertical: 8px;
  padding-horizontal: 8px;
  border-width: 1px;
  border-color: ${palette.border};
  shadow-color: #0f172a;
  shadow-opacity: 0.04;
  shadow-radius: 8px;
  elevation: 2;
`;

const DrawerRow = styled.TouchableOpacity<{$active?: boolean}>`
  flex-direction: row;
  align-items: center;
  padding-vertical: 11px;
  padding-horizontal: 12px;
  border-radius: 18px;
  margin-vertical: 3px;
  background-color: ${({$active}: {$active?: boolean}) =>
    $active ? palette.lightBlue : palette.white};
`;

const DrawerIconContainer = styled.View<{$active?: boolean}>`
  width: 42px;
  height: 42px;
  border-radius: 21px;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  background-color: ${({$active}: {$active?: boolean}) =>
    $active ? palette.primaryBlue : palette.softBlue};
`;

const DrawerTextWrap = styled.View`
  flex: 1;
`;

const ActiveIndicator = styled.View`
  width: 5px;
  height: 30px;
  border-radius: 999px;
  background-color: ${palette.primaryOrange};
  margin-left: 8px;
`;

const FooterFixed = styled.View`
  margin-top: 14px;
`;

const HelpCard = styled.View`
  background-color: ${palette.softBlue};
  border-radius: 20px;
  padding: 14px;
  border-width: 1px;
  border-color: #dcecff;
  margin-bottom: 12px;
`;

const LogoutCard = styled.View`
  background-color: ${palette.white};
  border-radius: 24px;
  padding: 12px;
  border-width: 1px;
  border-color: ${palette.border};
`;

const LogoutRow = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  padding-vertical: 12px;
  padding-horizontal: 12px;
  border-radius: 18px;
  background-color: ${palette.dangerBg};
`;

const LogoutIconBox = styled.View`
  width: 42px;
  height: 42px;
  border-radius: 21px;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  background-color: #fee2e2;
`;

const drawerItems: DrawerItemType[] = [
  {
    name: 'Dashboard',
    subtitle: 'New patient requests',
    icon: 'grid',
    screen: 'Dashboard',
  },
  {
    name: 'Requests & Consultations',
    subtitle: 'Handled consultation records',
    icon: 'message-square',
    screen: 'Consultations',
  },
  {
    name: 'Account',
    subtitle: 'Service provider profile',
    icon: 'user',
    screen: 'Account',
  },
  {
    name: 'Contact Us',
    subtitle: 'Support assistance',
    icon: 'phone',
    screen: 'Contact',
  },
];

const CustomDrawerContent = (props: any) => {
  const dispatch = useDispatch();

  const user = useSelector((state: any) => state?.user?.user);

  const activeRouteName = props?.state?.routeNames?.[props?.state?.index];

  const providerName = useMemo(() => {
    const firstName = user?.first_name || '';
    const lastName = user?.last_name || '';

    return `${firstName} ${lastName}`.trim() || 'Healthcare Provider';
  }, [user?.first_name, user?.last_name]);

  const initials = useMemo(() => {
    const names = providerName.split(' ').filter(Boolean);

    if (names.length === 1) {
      return names[0].charAt(0).toUpperCase();
    }

    return `${names[0]?.charAt(0) || ''}${names[1]?.charAt(0) || ''}`.toUpperCase();
  }, [providerName]);

  const providerRole = useMemo(() => {
    const specialty =
      user?.service_provider?.specialty?.name ||
      user?.serviceProvider?.specialty?.name ||
      user?.specialty?.name ||
      '';

    if (specialty) {
      return `${specialty} Service Provider`;
    }

    return 'Service Provider Account';
  }, [user]);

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
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          dispatch(userLogout());
        },
      },
    ]);
  };

  return (
    <Root edges={['top', 'bottom']}>
      <DrawerContainer>
        <DrawerHeader>
          <LogoCard>
            <LogoImage
              source={require('./../../assets/images/logo-horiz.png')}
              resizeMode="contain"
            />
          </LogoCard>

          <ProfileRow>
            <AvatarCircle>
              <TextView fontSize={17} color={palette.white} type="semiBold">
                {initials}
              </TextView>
            </AvatarCircle>

            <ProfileTextWrap>
              <TextView
                fontSize={15}
                color={palette.white}
                type="semiBold"
                numberOfLines={1}>
                {providerName}
              </TextView>

              <TextView
                fontSize={12}
                color="#DCE8FF"
                type="regular"
                numberOfLines={1}>
                {providerRole}
              </TextView>

              <StatusPill>
                <StatusDot />
                <TextView fontSize={11} color={palette.white} type="semiBold">
                  Service Provider Portal
                </TextView>
              </StatusPill>
            </ProfileTextWrap>
          </ProfileRow>

          <VersionBadge>
            <TextView fontSize={11} color={palette.primaryBlue} type="semiBold">
              Version 3.0.0
            </TextView>
          </VersionBadge>
        </DrawerHeader>

        <MenuSection>
          <SectionLabel>
            <TextView fontSize={12} color={palette.textMuted} type="semiBold">
              MAIN MENU
            </TextView>
          </SectionLabel>

          <MenuScrollCard>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{paddingBottom: 8}}>
              {drawerItems.map(item => {
                const active = activeRouteName === item.screen;

                return (
                  <DrawerRow
                    key={item.name}
                    $active={active}
                    activeOpacity={0.78}
                    onPress={() => handleNavigate(item.screen, item.params)}>
                    <DrawerIconContainer $active={active}>
                      <Icon
                        name={item.icon as any}
                        color={active ? palette.white : palette.primaryBlue}
                        size={20}
                      />
                    </DrawerIconContainer>

                    <DrawerTextWrap>
                      <TextView
                        fontSize={14}
                        color={active ? palette.primaryBlue : palette.textDark}
                        type="semiBold"
                        numberOfLines={1}>
                        {item.name}
                      </TextView>

                      <TextView
                        fontSize={11}
                        color={palette.textMuted}
                        type="regular"
                        numberOfLines={1}>
                        {item.subtitle}
                      </TextView>
                    </DrawerTextWrap>

                    {active ? <ActiveIndicator /> : null}
                  </DrawerRow>
                );
              })}
            </ScrollView>
          </MenuScrollCard>
        </MenuSection>

        <FooterFixed>
          <HelpCard>
            <TextView fontSize={13} color={palette.textDark} type="semiBold">
              Provider Support
            </TextView>

            <TextView
              fontSize={11}
              color={palette.textMuted}
              type="regular"
              style={{marginTop: 4}}>
              Manage patient requests, consultations, and your provider account
              securely.
            </TextView>
          </HelpCard>

          <LogoutCard>
            <LogoutRow activeOpacity={0.78} onPress={confirmLogout}>
              <LogoutIconBox>
                <Icon name="log-out" color={palette.danger} size={20} />
              </LogoutIconBox>

              <DrawerTextWrap>
                <TextView fontSize={14} color={palette.danger} type="semiBold">
                  Logout
                </TextView>

                <TextView fontSize={11} color={palette.textMuted} type="regular">
                  Securely end your provider session
                </TextView>
              </DrawerTextWrap>
            </LogoutRow>
          </LogoutCard>
        </FooterFixed>
      </DrawerContainer>
    </Root>
  );
};

export default CustomDrawerContent;