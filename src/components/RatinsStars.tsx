import React from 'react';
import styled from 'styled-components/native';
import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5';

import {colors} from '../utils/colors';

const Container = styled.View`
  flex-direction: row;
  align-self: baseline;
`;

const Star = ({currentIndex, rating}: any) => {
  const iconStyle = rating >= currentIndex ? 'solid' : 'regular';

  return (
    <FontAwesome5 name="star" color={colors.gold} size={15} iconStyle={iconStyle} />
  );
};

const RatingStars = ({rating}: any) => {
  if (rating > 5) {
    rating = 5;
  }

  if (rating <= 0) {
    rating = 0;
  }

  return (
    <Container>
      {[...Array(5)].map((e, i) => (
        <Star currentIndex={i + 1} rating={rating} />
      ))}
    </Container>
  );
};

export default RatingStars;
