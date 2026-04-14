import React, {useEffect} from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  View,
  useWindowDimensions,
} from 'react-native';
import RenderHTML from 'react-native-render-html';
import IframeRenderer, {iframeModel} from '@native-html/iframe-plugin';
import WebView from 'react-native-webview';

import {useAppDispatch, useAppSelector} from '../../app/store';
import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import {globalStyles} from '../../style/global';
import {BlogImage} from '../../components/blog/BlogImage';
import {getPost} from './blogSlice';

const renderers = {
  iframe: IframeRenderer,
};

const customHTMLElementModels = {
  iframe: iframeModel,
};

const tagsStyles = {
  body: {
    whiteSpace: 'normal' as const,
    color: 'gray',
  },
  a: {
    color: 'green',
  },
};

function ViewBlog({route}: any) {
  const dispatch = useAppDispatch();
  const {loading, post} = useAppSelector(state => state.blog);
  const {width} = useWindowDimensions();

  const {id} = route.params;

  useEffect(() => {
    dispatch(getPost({id}));
  }, [dispatch, id]);

  const blogPicture =
    post?._embedded?.['wp:featuredmedia']?.length > 0
      ? post._embedded['wp:featuredmedia'][0]?.source_url || ''
      : '';

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          {loading && (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          {!!post && (
            <>
              <BlogImage
                style={{width: '100%', height: 200, borderRadius: 4}}
                source={{uri: blogPicture}}
                resizeMode="cover"
              />

              <BasicView>
                <View
                  style={{
                    width: '100%',
                    paddingHorizontal: 8,
                    paddingVertical: 8,
                  }}>
                  <TextView color={colors.primaryBlue} type="pageSubHeading">
                    {post?.title?.rendered}
                  </TextView>

                  {!!post?.content?.rendered && (
                    <View style={globalStyles.marginTop20}>
                      <RenderHTML
                        renderers={renderers}
                        WebView={WebView}
                        customHTMLElementModels={customHTMLElementModels}
                        renderersProps={{
                          iframe: {
                            scalesPageToFit: true,
                            webViewProps: {},
                          },
                        }}
                        contentWidth={width}
                        source={{html: post.content.rendered}}
                        tagsStyles={tagsStyles}
                      />
                    </View>
                  )}
                </View>
              </BasicView>
            </>
          )}
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default ViewBlog;