import React, {useMemo} from 'react';
import {Text, StyleSheet} from 'react-native';
import {colors} from '../utils/colors';

const TextView = ({
  color = colors.darkGrey,
  type,
  align = 'left',
  fontSize,
  fontFamily = 'Prompt-Regular',
  textTransform = 'none',
  lineHeight,
  children,
  style,
}: any) => {
  const computed = useMemo(() => {
    let finalFontSize = 14;
    let finalFontFamily = fontFamily;
    let finalColor = color;

    switch (type) {
      case 'pageHeading':
        finalFontFamily = 'Prompt-SemiBold';
        finalFontSize = fontSize ?? 24;
        break;

      case 'tabHeading':
        finalFontFamily = 'Prompt-Light';
        finalFontSize = fontSize ?? 30;
        break;

      case 'cardTitle':
        finalFontFamily = 'Prompt-Regular';
        finalFontSize = fontSize ?? 12;
        break;

      case 'pageSubHeading':
        finalFontFamily = 'Prompt-SemiBold';
        finalFontSize = 20;
        break;

      case 'cardSubHeading':
        finalFontFamily = 'Prompt-SemiBold';
        finalColor = colors.secondaryOrange;
        finalFontSize = fontSize ?? 16;
        break;

      case 'bold':
        finalFontFamily = 'Prompt-Bold';
        break;

      case 'semiBold':
        finalFontFamily = 'Prompt-SemiBold';
        break;

      case 'regular':
        finalFontFamily = 'Prompt-Regular';
        break;

      case 'light':
        finalFontFamily = 'Prompt-Light';
        break;

      default:
        finalFontSize = fontSize ?? 14;
    }

    return {
      color: finalColor,
      textAlign: align,
      fontFamily: finalFontFamily,
      fontSize: finalFontSize,
      textTransform,
      lineHeight,
    };
  }, [type, align, color, fontFamily, fontSize, textTransform, lineHeight]);

  if (children == null) return null;

  return <Text style={[styles.text, computed, style]}>{children}</Text>;
};

const styles = StyleSheet.create({
  text: {
    flexWrap: 'wrap',
  },
});

export default TextView;
