import React, {useEffect, useMemo} from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import RenderHTML from 'react-native-render-html';
import IframeRenderer, {iframeModel} from '@native-html/iframe-plugin';
import WebView from 'react-native-webview';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import dayjs from 'dayjs';

import {useAppDispatch, useAppSelector} from '../../app/store';
import TextView from '../../components/TextView';
import {getPost, clearPost} from './blogSlice';
import {stripHtml} from '../../utils/utilts';

const renderers = {
  iframe: IframeRenderer,
};

const customHTMLElementModels = {
  iframe: iframeModel,
};

const palette = {
  primaryBlue: '#1D4ED8',
  deepBlue: '#163EAA',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  deepOrange: '#EA580C',
  lightOrange: '#FFF1E8',
  white: '#FFFFFF',
  background: '#F7FAFF',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  danger: '#DC2626',
};

const decodeHtml = (value: string) => {
  return String(value || '')
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#038;/g, '&')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&hellip;/g, '...')
    .replace(/<[^>]*>/g, '')
    .trim();
};

const getPostImage = (post: any) => {
  return post?._embedded?.['wp:featuredmedia']?.[0]?.source_url || '';
};

const tagsStyles = {
  body: {
    whiteSpace: 'normal' as const,
    color: palette.textDark,
    fontSize: 15,
    lineHeight: 24,
  },
  p: {
    color: palette.textDark,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },
  a: {
    color: palette.primaryBlue,
    textDecorationLine: 'none' as const,
    fontWeight: '700' as const,
  },
  h1: {
    color: palette.textDark,
    fontSize: 24,
    fontWeight: '900' as const,
    marginTop: 18,
    marginBottom: 10,
  },
  h2: {
    color: palette.textDark,
    fontSize: 21,
    fontWeight: '900' as const,
    marginTop: 18,
    marginBottom: 10,
  },
  h3: {
    color: palette.textDark,
    fontSize: 18,
    fontWeight: '900' as const,
    marginTop: 16,
    marginBottom: 8,
  },
  li: {
    color: palette.textDark,
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 6,
  },
  img: {
    borderRadius: 18,
    marginTop: 12,
    marginBottom: 12,
  },
  blockquote: {
    backgroundColor: palette.softBlue,
    borderLeftColor: palette.primaryBlue,
    borderLeftWidth: 4,
    padding: 12,
    borderRadius: 14,
    color: palette.textDark,
  },
};

function ViewBlog({route, navigation}: any) {
  const dispatch = useAppDispatch();

  const {loading, post, error} = useAppSelector(state => state.blog);

  const {width} = useWindowDimensions();

  const id = route?.params?.id;

  useEffect(() => {
    if (id) {
      dispatch(getPost({id}));
    }

    return () => {
      dispatch(clearPost());
    };
  }, [dispatch, id]);

  const blogPicture = getPostImage(post);

  const title = useMemo(() => {
    return decodeHtml(post?.title?.rendered || 'Health Article');
  }, [post?.title?.rendered]);

  const excerpt = useMemo(() => {
    return decodeHtml(stripHtml(post?.excerpt?.rendered || ''));
  }, [post?.excerpt?.rendered]);

  const readableDate = post?.date
    ? dayjs(post.date).format('dddd, MMM D, YYYY')
    : 'Health Education';

  const sourceHtml = useMemo(() => {
    if (!post?.content?.rendered) {
      return '';
    }

    return `
      <article>
        ${post.content.rendered}
      </article>
    `;
  }, [post?.content?.rendered]);

  const handleRetry = () => {
    if (id) {
      dispatch(getPost({id}));
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.page}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => navigation.goBack()}
            style={styles.backButton}>
            <Icon name="arrow-left" color={palette.primaryBlue} size={18} />
            <Text style={styles.backButtonText}>Back to Blog</Text>
          </TouchableOpacity>

          {loading ? (
            <View style={styles.loaderCard}>
              <ActivityIndicator size="large" color={palette.primaryOrange} />
              <Text style={styles.loaderText}>Loading article...</Text>
            </View>
          ) : null}

          {!loading && error ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Icon name="wifi-off" color={palette.danger} size={28} />
              </View>

              <Text style={styles.emptyTitle}>Unable to load article</Text>

              <Text style={styles.emptySubtitle}>{error}</Text>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleRetry}
                style={styles.retryButton}>
                <Icon name="refresh-cw" color={palette.white} size={16} />
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {!loading && !error && !!post ? (
            <>
              <View style={styles.heroCard}>
                <View style={styles.heroImageWrap}>
                  {blogPicture ? (
                    <Image
                      source={{uri: blogPicture}}
                      style={styles.heroImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.heroImagePlaceholder}>
                      <Icon
                        name="file-text"
                        color={palette.primaryBlue}
                        size={34}
                      />
                    </View>
                  )}

                  <View style={styles.healthBadge}>
                    <Icon name="heart" color={palette.primaryOrange} size={13} />
                    <Text style={styles.healthBadgeText}>Health Article</Text>
                  </View>
                </View>

                <View style={styles.articleHeader}>
                  <Text style={styles.articleDate}>{readableDate}</Text>

                  <Text style={styles.articleTitle}>{title}</Text>

                  {!!excerpt ? (
                    <Text style={styles.articleExcerpt}>{excerpt}</Text>
                  ) : null}
                </View>
              </View>

              {!!sourceHtml ? (
                <View style={styles.contentCard}>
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
                    contentWidth={width - 48}
                    source={{html: sourceHtml}}
                    tagsStyles={tagsStyles}
                    ignoredDomTags={['script', 'style']}
                  />
                </View>
              ) : (
                <View style={styles.emptyCard}>
                  <View style={styles.emptyIcon}>
                    <Icon
                      name="file-text"
                      color={palette.primaryBlue}
                      size={28}
                    />
                  </View>

                  <Text style={styles.emptyTitle}>No article content</Text>

                  <Text style={styles.emptySubtitle}>
                    This article does not have readable content yet.
                  </Text>
                </View>
              )}
            </>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    paddingBottom: 34,
  },
  page: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: palette.white,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: palette.border,
  },
  backButtonText: {
    marginLeft: 8,
    color: palette.primaryBlue,
    fontSize: 13,
    fontWeight: '900',
  },
  loaderCard: {
    marginTop: 24,
    backgroundColor: palette.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  loaderText: {
    marginTop: 12,
    color: palette.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  heroCard: {
    backgroundColor: palette.white,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    elevation: 3,
  },
  heroImageWrap: {
    height: 220,
    backgroundColor: palette.lightBlue,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroImagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  healthBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: palette.lightOrange,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
  },
  healthBadgeText: {
    marginLeft: 6,
    color: palette.deepOrange,
    fontSize: 11,
    fontWeight: '900',
  },
  articleHeader: {
    padding: 18,
  },
  articleDate: {
    color: palette.primaryOrange,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
  },
  articleTitle: {
    color: palette.textDark,
    fontSize: 23,
    fontWeight: '900',
    lineHeight: 30,
  },
  articleExcerpt: {
    marginTop: 10,
    color: palette.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  contentCard: {
    marginTop: 16,
    backgroundColor: palette.white,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 2,
  },
  emptyCard: {
    marginTop: 24,
    backgroundColor: palette.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  emptyIcon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: palette.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    color: palette.textDark,
    fontWeight: '900',
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: 8,
    fontSize: 13,
    color: palette.textMuted,
    textAlign: 'center',
    lineHeight: 19,
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: palette.primaryBlue,
    borderRadius: 15,
    paddingVertical: 11,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  retryText: {
    color: palette.white,
    fontSize: 13,
    fontWeight: '900',
    marginLeft: 8,
  },
});

export default ViewBlog;