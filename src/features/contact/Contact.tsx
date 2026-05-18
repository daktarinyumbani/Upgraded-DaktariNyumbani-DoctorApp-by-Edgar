import React, {useCallback} from 'react';
import {ScrollView, Linking, Alert, StyleSheet, View} from 'react-native';
import styled from 'styled-components/native';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {TouchableInfoColumn} from '../../components/list/TouchableInfo';

const palette = {
  primaryBlue: '#1D4ED8',
  deepBlue: '#163EAA',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  deepOrange: '#EA580C',
  lightOrange: '#FFF1E8',
  softOrange: '#FFF7F2',
  white: '#FFFFFF',
  background: '#F7FAFF',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
};

const SafeAreaViewContainer = styled.SafeAreaView`
  flex: 1;
  background-color: ${palette.background};
`;

function Contact() {
  const openExternalLink = useCallback(async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);

      if (!supported) {
        Alert.alert('Unavailable', 'Unable to open this link right now.');
        return;
      }

      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Error', 'Something went wrong while opening the link.');
    }
  }, []);

  return (
    <SafeAreaViewContainer>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <PageContainer>
          <BasicView>
            <View style={styles.headerCard}>
              <TextView fontSize={14} color="#DCE8FF" align="center">
                Support Center
              </TextView>
              <TextView
                type="semiBold"
                color={palette.white}
                fontSize={28}
                align="center">
                Contact Us
              </TextView>
              <TextView fontSize={13} color="#DCE8FF" align="center">
                Reach our team quickly for help, information, and important policies
              </TextView>
            </View>
          </BasicView>

          <BasicView>
            <View style={styles.sectionHeader}>
              <TextView type="semiBold" fontSize={20} color={palette.textDark}>
                Support Information
              </TextView>
              <TextView fontSize={13} color={palette.textMuted}>
                Tap any item below to open it
              </TextView>
            </View>
          </BasicView>

          <BasicView>
            <View style={styles.listCard}>
              <TouchableInfoColumn
                onPress={() => openExternalLink('tel:+255774541017')}>
                <View style={styles.itemRow}>
                  <View style={[styles.iconWrap, {backgroundColor: palette.lightOrange}]}>
                    <TextView type="semiBold" color={palette.deepOrange}>
                      ☎
                    </TextView>
                  </View>
                  <View style={styles.itemTextWrap}>
                    <TextView fontSize={18} color={palette.textDark} type="semiBold">
                      Phone
                    </TextView>
                    <TextView fontSize={14} color={palette.textMuted} type="regular">
                      +255774541017
                    </TextView>
                  </View>
                </View>
              </TouchableInfoColumn>

              <View style={styles.border} />

              <TouchableInfoColumn
                onPress={() =>
                  openExternalLink('https://myweb.admindaktarinyumbani.org')
                }>
                <View style={styles.itemRow}>
                  <View style={[styles.iconWrap, {backgroundColor: palette.lightBlue}]}>
                    <TextView type="semiBold" color={palette.primaryBlue}>
                      🌐
                    </TextView>
                  </View>
                  <View style={styles.itemTextWrap}>
                    <TextView fontSize={18} color={palette.textDark} type="semiBold">
                      Website
                    </TextView>
                    <TextView fontSize={14} color={palette.textMuted} type="regular">
                      Official website
                    </TextView>
                  </View>
                </View>
              </TouchableInfoColumn>

              <View style={styles.border} />

              <TouchableInfoColumn
                onPress={() =>
                  openExternalLink(
                    'https://myweb.admindaktarinyumbani.org/terms-and-conditions/',
                  )
                }>
                <View style={styles.itemRow}>
                  <View style={[styles.iconWrap, {backgroundColor: palette.lightOrange}]}>
                    <TextView type="semiBold" color={palette.deepOrange}>
                      📄
                    </TextView>
                  </View>
                  <View style={styles.itemTextWrap}>
                    <TextView fontSize={18} color={palette.textDark} type="semiBold">
                      Terms and Conditions
                    </TextView>
                    <TextView fontSize={14} color={palette.textMuted} type="regular">
                      Read the terms
                    </TextView>
                  </View>
                </View>
              </TouchableInfoColumn>

              <View style={styles.border} />

              <TouchableInfoColumn
                onPress={() =>
                  openExternalLink(
                    'https://myweb.admindaktarinyumbani.org/privacy-policy/',
                  )
                }>
                <View style={styles.itemRow}>
                  <View style={[styles.iconWrap, {backgroundColor: palette.lightBlue}]}>
                    <TextView type="semiBold" color={palette.primaryBlue}>
                      🔒
                    </TextView>
                  </View>
                  <View style={styles.itemTextWrap}>
                    <TextView fontSize={18} color={palette.textDark} type="semiBold">
                      Privacy Policy
                    </TextView>
                    <TextView fontSize={14} color={palette.textMuted} type="regular">
                      Read the privacy policy
                    </TextView>
                  </View>
                </View>
              </TouchableInfoColumn>
            </View>
          </BasicView>

          <BasicView>
            <View style={styles.footerNoteCard}>
              <TextView type="semiBold" fontSize={16} color={palette.textDark}>
                Need assistance?
              </TextView>
              <TextView fontSize={13} color={palette.textMuted}>
                Use the phone option for direct support, or open the website and policy
                pages for more information.
              </TextView>
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaViewContainer>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  sectionHeader: {
    marginTop: 20,
    marginBottom: 12,
  },
  listCard: {
    backgroundColor: palette.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    overflow: 'hidden',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  itemTextWrap: {
    flex: 1,
  },
  border: {
    height: 1,
    backgroundColor: palette.border,
    marginHorizontal: 16,
  },
  footerNoteCard: {
    marginTop: 18,
    marginBottom: 24,
    backgroundColor: palette.softOrange,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#FFE4D1',
  },
});

export default Contact;