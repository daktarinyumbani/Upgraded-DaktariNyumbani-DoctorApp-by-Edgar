import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';

import {BLOG_URL} from '../../utils/config';

type BlogState = {
  posts: any[];
  categoryPosts: any[];
  post: any;
  loading: boolean;
  error: string | null;
  status: string | null;
};

const initialState: BlogState = {
  posts: [],
  categoryPosts: [],
  post: null,
  loading: false,
  error: null,
  status: null,
};

const getBlogEndpoint = (path: string) => {
  const baseUrl = String(BLOG_URL || '').replace(/\/$/, '');
  const cleanPath = String(path || '').replace(/^\//, '');

  return `${baseUrl}/${cleanPath}`;
};

const parseBlogResponse = async (response: Response) => {
  const text = await response.text();

  let json: any = null;

  try {
    json = text ? JSON.parse(text) : null;
  } catch (error) {
    throw new Error('Blog server returned an invalid response.');
  }

  if (!response.ok) {
    const message =
      json?.message ||
      json?.error ||
      `Blog request failed with status ${response.status}.`;

    throw new Error(message);
  }

  return json;
};

const normalizePostsPayload = (payload: any): any[] => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.posts)) {
    return payload.posts;
  }

  return [];
};

export const getPosts = createAsyncThunk<
  any[],
  void,
  {rejectValue: string}
>('blog/getPosts', async (_, {rejectWithValue}) => {
  try {
    const endpoint = getBlogEndpoint('posts?_embed=1&per_page=100');

    console.log('BLOG GET POSTS REQUEST:', endpoint);

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    const json = await parseBlogResponse(response);
    const posts = normalizePostsPayload(json);

    console.log('BLOG GET POSTS RESPONSE COUNT:', posts.length);

    return posts;
  } catch (error: any) {
    console.log('BLOG GET POSTS ERROR:', error?.message || error);

    return rejectWithValue(
      error?.message || 'Unable to load blog posts. Please try again.',
    );
  }
});

export const getPostsByCategoryId = createAsyncThunk<
  any[],
  {id: number | string},
  {rejectValue: string}
>('blog/getPostsByCategoryId', async ({id}, {rejectWithValue}) => {
  try {
    const endpoint = getBlogEndpoint(
      `posts?_embed=1&categories=${encodeURIComponent(
        String(id),
      )}&per_page=100`,
    );

    console.log('BLOG GET CATEGORY POSTS REQUEST:', endpoint);

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    const json = await parseBlogResponse(response);
    const posts = normalizePostsPayload(json);

    console.log('BLOG GET CATEGORY POSTS RESPONSE COUNT:', posts.length);

    return posts;
  } catch (error: any) {
    console.log('BLOG GET CATEGORY POSTS ERROR:', error?.message || error);

    return rejectWithValue(
      error?.message || 'Unable to load category posts. Please try again.',
    );
  }
});

export const getPost = createAsyncThunk<
  any,
  {id: number | string},
  {rejectValue: string}
>('blog/getPost', async ({id}, {rejectWithValue}) => {
  try {
    const endpoint = getBlogEndpoint(
      `posts/${encodeURIComponent(String(id))}?_embed=1`,
    );

    console.log('BLOG GET POST REQUEST:', endpoint);

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    const json = await parseBlogResponse(response);

    console.log('BLOG GET POST RESPONSE:', {
      id: json?.id,
      title: json?.title?.rendered,
    });

    return json;
  } catch (error: any) {
    console.log('BLOG GET POST ERROR:', error?.message || error);

    return rejectWithValue(
      error?.message || 'Unable to load blog article. Please try again.',
    );
  }
});

const blogSlice = createSlice({
  name: 'blog',
  initialState,
  reducers: {
    clearMessage(state) {
      state.status = null;
      state.error = null;
    },
    clearPost(state) {
      state.post = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(getPosts.pending, state => {
      state.loading = true;
      state.error = null;
      state.status = null;
    });

    builder.addCase(getPosts.fulfilled, (state, action) => {
      state.posts = Array.isArray(action.payload) ? action.payload : [];
      state.loading = false;
      state.error = null;
    });

    builder.addCase(getPosts.rejected, (state, action) => {
      state.loading = false;
      state.error =
        action.payload ||
        action.error.message ||
        'Unable to load blog posts. Please try again.';
    });

    builder.addCase(getPostsByCategoryId.pending, state => {
      state.loading = true;
      state.error = null;
      state.status = null;
    });

    builder.addCase(getPostsByCategoryId.fulfilled, (state, action) => {
      state.categoryPosts = Array.isArray(action.payload) ? action.payload : [];
      state.loading = false;
      state.error = null;
    });

    builder.addCase(getPostsByCategoryId.rejected, (state, action) => {
      state.loading = false;
      state.error =
        action.payload ||
        action.error.message ||
        'Unable to load category posts. Please try again.';
    });

    builder.addCase(getPost.pending, state => {
      state.loading = true;
      state.error = null;
      state.status = null;
      state.post = null;
    });

    builder.addCase(getPost.fulfilled, (state, action) => {
      state.post = action.payload || null;
      state.loading = false;
      state.error = null;
    });

    builder.addCase(getPost.rejected, (state, action) => {
      state.loading = false;
      state.post = null;
      state.error =
        action.payload ||
        action.error.message ||
        'Unable to load blog article. Please try again.';
    });
  },
});

export const {clearMessage, clearPost} = blogSlice.actions;

export default blogSlice.reducer;