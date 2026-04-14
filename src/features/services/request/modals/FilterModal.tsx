import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import styled from 'styled-components/native';
import Modal from 'react-native-modal';
import {RadioButton} from 'react-native-paper';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {colors} from '../../../../utils/colors';
import {BasicView} from '../../../../components/BasicView';
import {globalStyles} from '../../../../style/global';
import GooglePlacesInput from '../../../../components/GooglePlacesInput';
import TextView from '../../../../components/TextView';
import Card from '../../../../components/Card';
import {services} from '../../../../utils/app-services';

const width = Dimensions.get('window').width;
const height = Dimensions.get('window').height;

export const ModalView = styled.SafeAreaView`
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
`;

export const Container = styled.View`
  width: ${width}px;
  height: ${height * 0.65}px;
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

export const ModalFooter = styled.View`
  width: ${width}px;
  min-height: 80px;
  background-color: ${colors.white};
  padding-vertical: 10px;
`;

type FilterItem = {
  id?: number | string;
  key: string;
  name: string;
  icon?: string;
};

type FilterModalProps = {
  categories: FilterItem[];
  specialties: FilterItem[];
  service?: FilterItem | null;
  visible: boolean;
  cancel: () => void;
  selectSpecialty: (item: FilterItem | null) => void;
  selectCategory: (item: FilterItem | null) => void;
  selectService: (item: FilterItem | null) => void;
  selectLocation: (item: any) => void;
};

type CategoryRadioCardProps = {
  item: FilterItem;
  selectedKey: string;
  onSelect: (item: FilterItem) => void;
};

function CategoryRadioCard({
  item,
  selectedKey,
  onSelect,
}: CategoryRadioCardProps) {
  return (
    <Card
      width={(width - 64) / 4}
      paddingHorizontal={2}
      paddingVertical={0}
      marginVertical={20}
      borderRadius={8}
      elevation={4}
      height={70}>
      <RadioButton.Item
        style={styles.radioItem}
        label={item.name}
        labelStyle={globalStyles.radioButtonLabel}
        color={colors.secondaryOrange}
        position="trailing"
        value={item.key}
        status={selectedKey === item.key ? 'checked' : 'unchecked'}
        onPress={() => onSelect(item)}
      />
    </Card>
  );
}

type SpecialtyCardProps = {
  item: FilterItem;
  selectedKey: string;
  onSelect: (item: FilterItem) => void;
};

function SpecialtyCard({item, selectedKey, onSelect}: SpecialtyCardProps) {
  const isSelected = selectedKey === item.key;

  return (
    <Card
      width={(width - 64) / 4}
      paddingHorizontal={2}
      paddingVertical={0}
      marginHorizontal={4}
      marginVertical={10}
      borderRadius={8}
      elevation={4}
      height={70}
      onPress={() => onSelect(item)}>
      <FontAwesome5
        name={(item.icon as any) || 'user-md'}
        color={isSelected ? colors.secondaryOrange : colors.primaryBlue}
        size={30}
        iconStyle="solid"
      />
      <TextView
        color={isSelected ? colors.secondaryOrange : colors.darkGrey}
        type="cardTitle"
        align="center">
        {item.name}
      </TextView>
    </Card>
  );
}

type ServiceCardProps = {
  item: FilterItem;
  selectedKey: string;
  onSelect: (item: FilterItem) => void;
};

function ServiceCard({item, selectedKey, onSelect}: ServiceCardProps) {
  const isSelected = selectedKey === item.key;

  return (
    <TouchableOpacity
      onPress={() => onSelect(item)}
      style={[
        styles.serviceChip,
        isSelected && styles.serviceChipSelected,
      ]}>
      <TextView
        type="semiBold"
        fontSize={13}
        color={isSelected ? colors.white : colors.primaryBlue}>
        {item.name}
      </TextView>
    </TouchableOpacity>
  );
}

function FilterModal({
  categories = [],
  specialties = [],
  service,
  visible,
  cancel,
  selectSpecialty,
  selectCategory,
  selectService,
  selectLocation,
}: FilterModalProps) {
  const [category, setCategory] = useState<string>('');
  const [selectedService, setSelectedService] = useState<string>(
    service?.key ?? '',
  );
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [locationInputKey, setLocationInputKey] = useState(0);

  const scrollViewRef = useRef<ScrollView | null>(null);
  const [scrollOffset, setScrollOffset] = useState(0);

  useEffect(() => {
    setSelectedService(service?.key ?? '');
  }, [service]);

  const handleCategorySelect = (item: FilterItem) => {
    setCategory(item.key);
    selectCategory(item);
  };

  const handleSpecialtySelect = (item: FilterItem) => {
    setSelectedSpecialty(item.key);
    selectSpecialty(item);
  };

  const handleServiceSelect = (item: FilterItem) => {
    setSelectedService(item.key);
    selectService(item);
  };

  const handleClear = () => {
    setCategory('');
    setSelectedService('');
    setSelectedSpecialty('');
    setLocationInputKey(prev => prev + 1);
    setScrollOffset(0);

    selectCategory(null);
    selectSpecialty(null);
    selectService(null);
    selectLocation(null);
  };

  const handleOnScroll = (event: any) => {
    setScrollOffset(event.nativeEvent.contentOffset.y);
  };

  const handleScrollTo = (params: {x?: number; y?: number; animated?: boolean}) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo(params);
    }
  };

  return (
    <View style={styles.root}>
      <Modal
        style={styles.modal}
        isVisible={visible}
        swipeDirection="up"
        useNativeDriver
        onBackdropPress={cancel}
        hideModalContentWhileAnimating
        scrollTo={handleScrollTo}
        scrollOffset={scrollOffset}
        scrollOffsetMax={400}
        propagateSwipe>
        <ModalView>
          <Container>
            <ModalHandle />

            <BasicView style={globalStyles.marginTop30}>
              <TextView
                type="semiBold"
                color={colors.primaryBlue}
                fontSize={30}>
                Filter doctors
              </TextView>
            </BasicView>

            <ScrollView
              ref={scrollViewRef}
              keyboardShouldPersistTaps="handled"
              onScroll={handleOnScroll}
              scrollEventThrottle={16}>
              <BasicView>
                <TextView
                  type="semiBold"
                  color={colors.secondaryOrange}
                  fontSize={20}>
                  Select service
                </TextView>
              </BasicView>

              <BasicView style={[globalStyles.marginTop10, styles.servicesWrap]}>
                {services.map((item: any) => (
                  <ServiceCard
                    key={item.key}
                    item={item}
                    selectedKey={selectedService}
                    onSelect={handleServiceSelect}
                  />
                ))}
              </BasicView>

              <BasicView style={globalStyles.marginTop20}>
                <GooglePlacesInput
                  key={locationInputKey}
                  placeholder="Enter location"
                  setLocation={selectLocation}
                />
              </BasicView>

              <BasicView style={[globalStyles.marginTop10, styles.categoriesWrap]}>
                {categories.map((item: FilterItem) => (
                  <CategoryRadioCard
                    key={String(item.id ?? item.key)}
                    item={item}
                    selectedKey={category}
                    onSelect={handleCategorySelect}
                  />
                ))}
              </BasicView>

              <BasicView>
                {specialties.length > 0 && (
                  <TextView
                    type="semiBold"
                    color={colors.secondaryOrange}
                    fontSize={20}>
                    Select specialty
                  </TextView>
                )}
              </BasicView>

              <BasicView style={[globalStyles.marginTop10, styles.specialtiesWrap]}>
                {specialties.map((item: FilterItem) => (
                  <SpecialtyCard
                    key={String(item.id ?? item.key)}
                    item={item}
                    selectedKey={selectedSpecialty}
                    onSelect={handleSpecialtySelect}
                  />
                ))}
              </BasicView>
            </ScrollView>
          </Container>

          <ModalFooter>
            <BasicView style={styles.footerButtons}>
              <TouchableOpacity
                onPress={handleClear}
                style={globalStyles.smallTransparentButton}>
                <TextView
                  type="semiBold"
                  fontSize={16}
                  color={colors.primaryBlue}>
                  Clear filters
                </TextView>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={cancel}
                style={globalStyles.smallTransparentButton}>
                <TextView
                  type="semiBold"
                  fontSize={16}
                  color={colors.dangerRed}>
                  Cancel
                </TextView>
              </TouchableOpacity>
            </BasicView>
          </ModalFooter>
        </ModalView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  modal: {
    margin: 0,
    padding: 0,
  },
  radioItem: {
    borderRadius: 8,
    width: '100%',
    flexDirection: 'column-reverse',
  },
  servicesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  serviceChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primaryBlue,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: colors.white,
  },
  serviceChipSelected: {
    backgroundColor: colors.primaryBlue,
  },
  categoriesWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
  specialtiesWrap: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
  footerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default FilterModal;