import React, {useCallback, useEffect} from 'react';
import {
  SafeAreaView,
  ScrollView,
  Dimensions,
  View,
  ActivityIndicator,
} from 'react-native';
import Carousel from 'react-native-snap-carousel';
import {useAppDispatch, useAppSelector} from '../../app/store';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';

import GooglePlacesInput from '../../components/GooglePlacesInput';
import {globalStyles} from '../../style/global';
import BlogSliderItem from '../../components/blog/BlogSliderItem';
import Button from '../../components/Button';
import List from '../../components/list/List';
import {getPostsByCategoryId} from '../blog/blogSlice';
import {services} from '../../utils/app-services';

const width = Dimensions.get('window').width;

function Services({navigation}: any) {
  const dispatch = useAppDispatch();

  const {loading, categoryPosts} = useAppSelector(state => state.blog);

  useEffect(() => {
    dispatch(getPostsByCategoryId({id: 2}));
  }, [dispatch]);

  const handleLocationSelect = useCallback((locationSelected: any) => {
    console.log('Location selected ::');
    console.log(locationSelected);
  }, []);

  const handleBrowseServices = useCallback(() => {
    navigation.navigate('SearchStack', {
      screen: 'Search',
      params: {
        currentService: services[0],
      },
    });
  }, [navigation]);

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView style={globalStyles.marginTop30}>
            <TextView lineHeight={35} color={colors.darkGrey} type="tabHeading">
              Choose the{'\n'}
              <TextView
                type="semiBold"
                color={colors.primaryBlue}
                fontSize={30}>
                Doctor
              </TextView>{' '}
              you want
            </TextView>
          </BasicView>

          <BasicView style={globalStyles.marginTop20}>
            <GooglePlacesInput
              placeholder="What's your location?"
              setLocation={handleLocationSelect}
            />
          </BasicView>

          <BasicView style={globalStyles.marginTop20}>
            <TextView color={colors.darkGrey} type="pageSubHeading">
              Your next appointment
            </TextView>

            <List />

            <TextView
              color={colors.darkGrey}
              type="regular"
              fontSize={10}
              align="center">
              No appointment set. Set one now.
            </TextView>

            <Button
              title="Browse Services"
              loading={false}
              onPress={handleBrowseServices}
            />
          </BasicView>

          <BasicView style={globalStyles.marginTop20}>
            <TextView color={colors.darkGrey} type="pageSubHeading">
              Daktari TV
            </TextView>
          </BasicView>

          <View>
            {loading && (
              <BasicView style={globalStyles.marginTop30}>
                <ActivityIndicator size={30} color={colors.secondaryOrange} />
              </BasicView>
            )}

            {categoryPosts && (
              <Carousel
                data={
                  categoryPosts as {
                    id: number;
                    title: {rendered: string};
                    excerpt: {rendered: string};
                    _embedded?: {
                      'wp:featuredmedia'?: {source_url: string}[];
                    };
                  }[]
                }
                renderItem={({item, index}) => {
                  return <BlogSliderItem item={{item}} index={index} />;
                }}
                sliderWidth={width}
                itemWidth={width - 32}
                inactiveSlideOpacity={1}
                inactiveSlideScale={1}
                sliderHeight={180}
                itemHeight={160}
                loop
              />
            )}
          </View>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

// const styles = StyleSheet.create({});

export default Services;