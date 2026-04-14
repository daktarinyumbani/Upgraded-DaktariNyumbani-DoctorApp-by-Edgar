import React from 'react';
import styled from 'styled-components/native';
import {ActivityIndicator, Pressable, Text, ViewStyle} from 'react-native';
import {colors} from '../utils/colors';

const StyledButton = styled(Pressable)<{
  bg: string;
  h: number;
  elevation: number;
}>`
  background-color: ${({bg}) => bg};
  align-items: center;
  justify-content: center;
  height: ${({h}) => h}px;
  width: 100%;
  border-radius: 12px;
  margin-vertical: 15px;
  elevation: ${({elevation}) => elevation};
`;

interface ButtonProps {
  title: string; // ✅ NEW
  loading?: boolean;
  onPress?: () => void;
  height?: number;
  backgroundColor?: string;
  elevation?: number;
  disabled?: boolean;
  style?: ViewStyle | ViewStyle[];
}

const textStyle = {color: colors.white, fontWeight: 'bold' as const, fontSize: 16};

const Button: React.FC<ButtonProps> = ({
  title,
  loading = false,
  onPress,
  height = 56,
  backgroundColor = colors.primaryBlue,
  elevation = 0,
  disabled = false,
  style,
}) => {
  return (
    <StyledButton
      bg={backgroundColor}
      h={height}
      elevation={elevation}
      onPress={() => {
        if (!loading && !disabled) onPress?.();
      }}
      disabled={disabled || loading}
      style={({pressed}) => [{opacity: pressed ? 0.7 : 1}, style]}>
      {loading ? (
        <ActivityIndicator size="small" color={colors.white} />
      ) : (
        <Text style={textStyle}>
          {title}
        </Text>
      )}
    </StyledButton>
  );
};

export default Button;
