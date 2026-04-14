import React from 'react';
import {View, Dimensions} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import Card from '../../components/Card';
import {stripHtml, truncate} from '../../utils/utilts';
import {BlogImage} from './BlogImage';
import {RowView} from '../../components/Views';

// 1️⃣ Define your navigation param types
type RootStackParamList = {
  Blog: {
    screen: 'ViewBlog';
    params: {id: number};
  };
  // Add more screens here if needed
};

// 2️⃣ Create a type for navigation
type BlogNavProp = NativeStackNavigationProp<RootStackParamList, 'Blog'>;

const width = Dimensions.get('window').width;

// 3️⃣ Define props properly instead of `any`
interface BlogSliderItemProps {
  item: {
    item: {
      id: number;
      title: {rendered: string};
      excerpt: {rendered: string};
      _embedded?: {
        'wp:featuredmedia'?: {source_url: string}[];
      };
    };
  };
  index: number;
}

const BlogSliderItem: React.FC<BlogSliderItemProps> = ({item, index}) => {
  const navigation = useNavigation<BlogNavProp>();

  const title = truncate(item.item.title.rendered, 45);
  const excerpt = truncate(stripHtml(item.item.excerpt.rendered), 150);

  const picture =
    item.item._embedded?.['wp:featuredmedia'] &&
    item.item._embedded['wp:featuredmedia'].length > 0 &&
    item.item._embedded['wp:featuredmedia'][0].source_url
      ? item.item._embedded['wp:featuredmedia'][0].source_url
      : '';

  return (
    <Card
      width={width - 48}
      height={160}
      borderRadius={6}
      elevation={5}
      paddingVertical={0}
      paddingHorizontal={0}
      onPress={() =>
        navigation.navigate('Blog', {
          screen: 'ViewBlog',
          params: {id: item.item.id},
        })
      }>
      <RowView>
        <View style={{flex: 0.4}}>
          <BlogImage
            style={{width: '100%', height: 160, borderRadius: 6}}
            source={{uri: picture}}
            resizeMode={'cover'}
          />
        </View>

        <View
          style={{
            flex: 0.6,
            paddingVertical: 5,
            paddingHorizontal: 8,
            alignItems: 'flex-start',
          }}>
          <TextView color={colors.darkGrey} type="pageSubHeading">
            {title}
          </TextView>

          <TextView color={colors.darkGrey} type="regular" fontSize={12}>
            {excerpt}
          </TextView>
        </View>
      </RowView>
    </Card>
  );
};

export default BlogSliderItem;
