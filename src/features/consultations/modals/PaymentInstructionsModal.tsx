import React from 'react';
import {View, TouchableOpacity, useWindowDimensions} from 'react-native';
import styled from 'styled-components/native';
import Modal from 'react-native-modal';
import RenderHTML from 'react-native-render-html';

import {colors} from '../../../utils/colors';
import {BasicView} from '../../../components/BasicView';
import {globalStyles} from '../../../style/global';
import TextView from '../../../components/TextView';
import {RowView} from '../../../components/Views';

export const ModalView = styled.View`
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
`;

export const Container = styled.View<{modalHeight: number; modalWidth: number}>`
  width: ${({modalWidth}) => `${modalWidth}px`};
  height: ${({modalHeight}) => `${modalHeight}px`};
  background-color: ${colors.white};
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  padding-top: 10px;
`;

export const ModalHandle = styled.View`
  width: 100px;
  height: 7px;
  background-color: ${colors.primaryBlue};
  border-radius: 10px;
  align-self: center;
`;

export const ModalFooter = styled.View<{modalWidth: number}>`
  width: ${({modalWidth}) => `${modalWidth}px`};
  height: 80px;
  background-color: ${colors.white};
  padding-vertical: 10px;
`;

function PaymentInstructionsModal({visible, cancel, paymentMethod}: any) {
  const {width, height} = useWindowDimensions();

  return (
    <View style={{flex: 1, borderWidth: 1}}>
      <Modal
        style={{margin: 0, padding: 0}}
        isVisible={visible}
        swipeDirection="up"
        useNativeDriver
        onBackdropPress={cancel}
        hideModalContentWhileAnimating>
        <ModalView>
          <Container modalWidth={width} modalHeight={height * 0.45}>
            <ModalHandle />

            <BasicView style={globalStyles.marginTop30}>
              <TextView fontSize="26" color={colors.darkGrey} type="tabHeading">
                Payment Instructions
              </TextView>
            </BasicView>

            <BasicView>
              <TextView
                fontSize="20"
                color={colors.primaryBlue}
                type="semiBold">
                {paymentMethod?.name}
              </TextView>
            </BasicView>

            <BasicView style={globalStyles.marginTop20}>
              <RenderHTML
                contentWidth={width}
                source={{html: paymentMethod?.instructions || ''}}
              />
            </BasicView>
          </Container>

          <ModalFooter modalWidth={width}>
            <BasicView>
              <RowView>
                <TouchableOpacity
                  onPress={cancel}
                  style={globalStyles.smallTransparentButton}>
                  <TextView
                    type="semiBold"
                    fontSize="16"
                    color={colors.dangerRed}>
                    Cancel
                  </TextView>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={cancel}
                  style={[
                    globalStyles.smallTransparentButton,
                    {
                      backgroundColor: colors.primaryBlue,
                      paddingVertical: 10,
                      paddingHorizontal: 20,
                    },
                  ]}>
                  <TextView
                    type="semiBold"
                    fontSize="16"
                    color={colors.white}>
                    Ok
                  </TextView>
                </TouchableOpacity>
              </RowView>
            </BasicView>
          </ModalFooter>
        </ModalView>
      </Modal>
    </View>
  );
}

export default PaymentInstructionsModal;