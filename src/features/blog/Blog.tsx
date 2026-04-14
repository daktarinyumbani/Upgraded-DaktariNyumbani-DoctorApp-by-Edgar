import React, {useEffect} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import {FlatList} from 'react-native-gesture-handler';
import {useAppDispatch, useAppSelector} from '../../app/store';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';

import {globalStyles} from '../../style/global';
import Card from '../../components/Card';
import {BlogImage} from '../../components/blog/BlogImage';
import {getPosts} from './blogSlice';
import {stripHtml, truncate} from '../../utils/utilts';

const width = Dimensions.get('window').width;

function Blog({navigation}: any) {
  const dispatch = useAppDispatch();
  const {loading, posts} = useAppSelector(state => state.blog);

  useEffect(() => {
    dispatch(getPosts());
  }, [dispatch]);

  const blogPostItem = ({item}: any) => {
    const title = truncate(item.title.rendered, 30);
    const excerpt = truncate(stripHtml(item.excerpt.rendered), 120);

    const picture =
      item?._embedded?.['wp:featuredmedia'] &&
      item._embedded['wp:featuredmedia'].length > 0 &&
      item._embedded['wp:featuredmedia'][0]?.source_url
        ? item._embedded['wp:featuredmedia'][0].source_url
        : '';

    return (
      <Card
        width={(width - 32) / 2}
        height={180}
        paddingHorizontal={0}
        paddingVertical={0}
        marginVertical={10}
        marginHorizontal={8}
        borderRadius={8}
        elevation={8}
        justifyContent="flex-start"
        onPress={() => {
          navigation.navigate('ViewBlog', {id: item.id});
        }}>
        <BlogImage
          style={{width: '100%', height: 160, borderRadius: 6}}
          source={{uri: picture}}
          resizeMode="cover"
        />

        <View
          style={{
            width: '100%',
            paddingHorizontal: 8,
            paddingVertical: 8,
          }}>
          <TextView color={colors.darkGrey} type="pageSubHeading">
            {title}
          </TextView>

          <TextView color={colors.darkGrey} type="regular" fontSize="12">
            {excerpt}
          </TextView>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView style={globalStyles.marginTop30}>
            <TextView type="semiBold" color={colors.primaryBlue} fontSize="30">
              Blog
            </TextView>
          </BasicView>

          {loading && (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          <FlatList
            style={{width}}
            contentContainerStyle={{paddingBottom: 20}}
            data={posts || []}
            keyExtractor={(item: any) => String(item.id)}
            renderItem={blogPostItem}
            horizontal={false}
            numColumns={2}
          />
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default Blog;