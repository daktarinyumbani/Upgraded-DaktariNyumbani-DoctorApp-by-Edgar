import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import dayjs from 'dayjs';

import {useAppDispatch, useAppSelector} from '../../app/store';
import TextView from '../../components/TextView';
import {getPosts} from './blogSlice';
import {stripHtml, truncate} from '../../utils/utilts';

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
  dangerBg: '#FFF1F2',
};

type BlogPost = {
  id: number | string;
  date?: string;
  title?: {
    rendered?: string;
  };
  excerpt?: {
    rendered?: string;
  };
  content?: {
    rendered?: string;
  };
  _embedded?: {
    'wp:featuredmedia'?: Array<{
      source_url?: string;
    }>;
  };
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

const getPostImage = (item: BlogPost) => {
  return (
    item?._embedded?.['wp:featuredmedia']?.[0]?.source_url ||
    ''
  );
};

function Blog({navigation}: any) {
  const dispatch = useAppDispatch();
  const {width} = useWindowDimensions();

  const {loading, posts, error} = useAppSelector(state => state.blog);

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(getPosts());
  }, [dispatch]);

  const cardWidth = useMemo(() => {
    const horizontalPadding = 32;
    const gap = 12;
    const availableWidth = width - horizontalPadding - gap;

    return availableWidth / 2;
  }, [width]);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return posts || [];
    }

    return (posts || []).filter((item: BlogPost) => {
      const title = decodeHtml(item?.title?.rendered || '');
      const excerpt = decodeHtml(stripHtml(item?.excerpt?.rendered || ''));

      return `${title} ${excerpt}`.toLowerCase().includes(query);
    });
  }, [posts, searchQuery]);

  const handleRefresh = useCallback(() => {
    dispatch(getPosts());
  }, [dispatch]);

  const renderBlogPostItem = ({item}: {item: BlogPost}) => {
    const title = truncate(decodeHtml(item?.title?.rendered || 'Untitled'), 42);

    const excerpt = truncate(
      decodeHtml(stripHtml(item?.excerpt?.rendered || '')),
      96,
    );

    const picture = getPostImage(item);

    const readableDate = item?.date
      ? dayjs(item.date).format('MMM D, YYYY')
      : 'Health Update';

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        style={[styles.card, {width: cardWidth}]}
        onPress={() => navigation.navigate('ViewBlog', {id: item.id})}>
        <View style={styles.imageWrap}>
          {picture ? (
            <Image
              source={{uri: picture}}
              style={styles.postImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Icon
                name="file-text"
                color={palette.primaryBlue}
                size={26}
              />
            </View>
          )}

          <View style={styles.categoryPill}>
            <Text style={styles.categoryText}>Health</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.postDate}>{readableDate}</Text>

          <Text numberOfLines={2} style={styles.postTitle}>
            {title}
          </Text>

          {!!excerpt ? (
            <Text numberOfLines={3} style={styles.postExcerpt}>
              {excerpt}
            </Text>
          ) : (
            <Text numberOfLines={3} style={styles.postExcerpt}>
              Tap to read this health article.
            </Text>
          )}

          <View style={styles.readMoreRow}>
            <Text style={styles.readMoreText}>Read article</Text>
            <Icon
              name="arrow-right"
              color={palette.primaryOrange}
              size={14}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.headerWrap}>
      <View style={styles.heroCard}>
        <View style={styles.heroIcon}>
          <Icon name="heart" color={palette.white} size={22} />
        </View>

        <View style={styles.heroTextWrap}>
          <TextView fontSize={13} color="#DCE8FF">
            Health Education
          </TextView>

          <TextView type="semiBold" color={palette.white} fontSize={26}>
            Health Blog
          </TextView>

          <TextView fontSize={13} color="#DCE8FF" style={styles.heroSubtitle}>
            Read professional health updates, wellness guidance, and care tips.
          </TextView>
        </View>
      </View>

      <View style={styles.searchCard}>
        <Icon name="search" color={palette.textMuted} size={18} />

        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search health articles..."
          placeholderTextColor="#94A3B8"
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {searchQuery ? (
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setSearchQuery('')}
            style={styles.clearSearchButton}>
            <Icon name="x" color={palette.textMuted} size={16} />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <View style={styles.statAccentBlue} />
          <Text style={styles.statLabel}>Articles</Text>
          <Text style={styles.statValue}>{posts?.length || 0}</Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statAccentOrange} />
          <Text style={styles.statLabel}>Showing</Text>
          <Text style={[styles.statValue, styles.statValueOrange]}>
            {filteredPosts.length}
          </Text>
        </View>
      </View>

      <View style={styles.sectionTitleWrap}>
        <Text style={styles.sectionTitle}>Latest Health Articles</Text>
        <Text style={styles.sectionSubtitle}>
          Tap any article to read full details.
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => {
    if (loading) {
      return null;
    }

    return (
      <View style={styles.emptyCard}>
        <View style={styles.emptyIcon}>
          <Icon
            name={error ? 'wifi-off' : 'file-text'}
            color={error ? palette.danger : palette.primaryBlue}
            size={28}
          />
        </View>

        <Text style={styles.emptyTitle}>
          {error ? 'Unable to load blog posts' : 'No blog articles found'}
        </Text>

        <Text style={styles.emptySubtitle}>
          {error ||
            (searchQuery
              ? 'No articles match your search. Try another keyword.'
              : 'Health articles will appear here once they are available.')}
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleRefresh}
          style={styles.retryButton}>
          <Icon name="refresh-cw" color={palette.white} size={16} />
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={filteredPosts}
        keyExtractor={(item: BlogPost) => String(item.id)}
        renderItem={renderBlogPostItem}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
        }
      />

      {loading && (!posts || posts.length === 0) ? (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={palette.primaryOrange} />
            <Text style={styles.loadingText}>Loading health articles...</Text>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 34,
  },
  headerWrap: {
    paddingTop: 12,
  },
  heroCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 28,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    elevation: 5,
  },
  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  heroTextWrap: {
    flex: 1,
  },
  heroSubtitle: {
    marginTop: 4,
    lineHeight: 19,
  },
  searchCard: {
    minHeight: 56,
    backgroundColor: palette.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    color: palette.textDark,
    fontSize: 14,
    paddingHorizontal: 10,
  },
  clearSearchButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: palette.white,
    borderRadius: 18,
    padding: 14,
    marginRight: 8,
    borderWidth: 1,
    borderColor: palette.border,
  },
  statAccentBlue: {
    width: 34,
    height: 4,
    borderRadius: 999,
    backgroundColor: palette.primaryBlue,
    marginBottom: 10,
  },
  statAccentOrange: {
    width: 34,
    height: 4,
    borderRadius: 999,
    backgroundColor: palette.primaryOrange,
    marginBottom: 10,
  },
  statLabel: {
    fontSize: 12,
    color: palette.textMuted,
    fontWeight: '700',
  },
  statValue: {
    marginTop: 4,
    fontSize: 24,
    color: palette.primaryBlue,
    fontWeight: '900',
  },
  statValueOrange: {
    color: palette.primaryOrange,
  },
  sectionTitleWrap: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 19,
    color: palette.textDark,
    fontWeight: '900',
  },
  sectionSubtitle: {
    marginTop: 3,
    fontSize: 12,
    color: palette.textMuted,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: palette.white,
    borderRadius: 22,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 9,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 2,
  },
  imageWrap: {
    height: 128,
    backgroundColor: palette.lightBlue,
  },
  postImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: palette.lightOrange,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  categoryText: {
    color: palette.deepOrange,
    fontSize: 10,
    fontWeight: '900',
  },
  cardBody: {
    padding: 12,
  },
  postDate: {
    fontSize: 10,
    color: palette.textMuted,
    fontWeight: '700',
    marginBottom: 6,
  },
  postTitle: {
    fontSize: 14,
    color: palette.textDark,
    fontWeight: '900',
    lineHeight: 18,
  },
  postExcerpt: {
    marginTop: 7,
    fontSize: 11,
    color: palette.textMuted,
    lineHeight: 16,
  },
  readMoreRow: {
    marginTop: 10,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  readMoreText: {
    color: palette.primaryOrange,
    fontSize: 11,
    fontWeight: '900',
  },
  emptyCard: {
    marginTop: 16,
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
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(247,250,255,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingCard: {
    backgroundColor: palette.white,
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  loadingText: {
    marginTop: 12,
    color: palette.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
});

export default Blog;