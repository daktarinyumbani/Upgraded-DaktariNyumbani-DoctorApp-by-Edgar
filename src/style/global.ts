import {StyleSheet} from 'react-native';
import {colors} from '../utils/colors';

export const globalStyles = StyleSheet.create({
  container: {
    backgroundColor: colors.lightGrey,
    marginHorizontal: 16,
  },

  verticalLogo: {
    width: 160,
    height: 200,
  },

  horizontalLogo: {
    width: 150,
    height: 50,
  },

  centerView: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  centerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  rowBetweenStart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  rowStart: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },

  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  rowWrapStart: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },

  fullWidth: {
    width: '100%',
  },

  largeHeading: {
    fontFamily: 'Prompt-Black',
    textTransform: 'uppercase',
    fontSize: 60,
    textAlign: 'center',
    color: colors.primaryBlue,
  },

  mediumHeading: {
    fontFamily: 'Prompt-Bold',
    textTransform: 'capitalize',
    fontSize: 35,
    textAlign: 'left',
    lineHeight: 40,
    color: colors.primaryBlue,
  },

  errorMessage: {
    color: colors.dangerRed,
    fontFamily: 'Prompt-Regular',
  },

  inputFieldTitle: {
    fontFamily: 'Prompt-Regular',
    color: colors.primaryBlue,
    fontSize: 16,
  },

  touchableOpacityPlain: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },

  touchablePlainTextSecondary: {
    fontFamily: 'Prompt-Regular',
    color: colors.secondaryOrange,
    fontSize: 24,
  },

  primaryButton: {
    backgroundColor: colors.primaryBlue,
    height: 70,
    borderRadius: 6,
    justifyContent: 'center',
  },

  smallTransparentButton: {
    borderRadius: 4,
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  primaryButtonText: {
    fontFamily: 'Prompt-Regular',
    color: colors.white,
    fontSize: 18,
    textAlign: 'center',
  },

  passwordInputContainer: {
    backgroundColor: colors.white,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },

  passwordInputField: {
    fontFamily: 'Prompt-Regular',
    height: 65,
    fontSize: 14,
    width: '90%',
    paddingHorizontal: 10,
  },

  phoneInputContainer: {
    backgroundColor: colors.white,
    width: '100%',
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    height: 70,
  },

  phoneInputTextContainer: {
    paddingHorizontal: 10,
    marginHorizontal: 10,
    backgroundColor: colors.white,
  },

  phoneInputField: {
    fontFamily: 'Prompt-Regular',
    fontSize: 15,
    padding: 0,
  },

  radioButtonLabel: {
    fontFamily: 'Prompt-Regular',
    fontSize: 9,
    textAlign: 'center',
  },

  pickerInput: {
    backgroundColor: colors.white,
    width: '100%',
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },

  filterButton: {
    backgroundColor: colors.secondaryOrange,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },

  sectionBlock: {
    marginTop: 15,
    marginBottom: 25,
  },

  metaBlock: {
    marginVertical: 15,
  },

  smallTopGap: {
    marginTop: 10,
  },

  mediumTopGap: {
    marginTop: 20,
  },

  largeTopGap: {
    marginTop: 30,
  },

  hugeTopGap: {
    marginTop: 60,
  },

  marginTop10: {
    marginTop: 10,
  },

  marginTop20: {
    marginTop: 20,
  },

  marginTop30: {
    marginTop: 30,
  },

  marginTop60: {
    marginTop: 60,
  },
});