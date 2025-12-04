import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/axiosConfig";
import { withCache } from "../../utils/requestCache";

// Fetch articles with pagination
export const fetchArticles = createAsyncThunk(
  "articles/fetchArticles",
  async ({ page = 1, limit = 5 } = {}, { rejectWithValue }) => {
    try {
      // Use cache to prevent duplicate requests
      const data = await withCache(
        'articles',
        { page, limit },
        async () => {
          const response = await axiosInstance.get(
            `/articles?page=${page}&limit=${limit}`
          );
          return response.data;
        }
      );

      // console.log("Articles Response:", data);

      return {
        articles: data.data?.articles || [],
        pagination: data.data?.pagination || {
          page,
          limit,
          pages: 1,
          total: 0,
        },
      };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.err?.message ||
        error.message ||
        "Network error";
      return rejectWithValue(message);
    }
  }
);

export const getArticleDetails = createAsyncThunk(
  "articles/getArticleDetails",
  async (slug, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`articles/slug/${slug}`);

      const data = response.data.data;

      return data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.err?.message ||
        error.message ||
        "Network error";
      return rejectWithValue(message);
    }
  }
);

export const getArticleByCategory = createAsyncThunk(
  "articles/getArticleByCategory",
  async ({ page = 1, limit = 5, category } = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/articles/category/slug/${category}?page=${page}&limit=${limit}`
      );

      const data = response.data;
      // console.log("Articles Response:", data);

      return {
        articles: data.data || [],
        pagination: data.data?.pagination || {
          page,
          limit,
          pages: 1,
          total: 0,
        },
      };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.err?.message ||
        error.message ||
        "Network error";
      return rejectWithValue(message);
    }
  }
);

export const getArticleByCityAndState = createAsyncThunk(
  "articles/getArticleByityAndState",
  async ({ page = 1, limit = 5, state, city } = {}, { rejectWithValue }) => {
    try {
      // console.log("Fetching articles for state and city: ===>", state, city);
      const response = await axiosInstance.get(
        city
          ? `/articles/state/${state}/city/${city}?page=${page}&limit=${limit}`
          : `/articles/state/${state}?page=${page}&limit=${limit}`
      );

      const data = response.data;
      // console.log("Articles Response ======>:", data);

      return {
        articles: data?.data?.articles || data.data || [],
        pagination: data.data?.pagination || {
          page,
          limit,
          pages: 1,
          total: 0,
        },
      };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.err?.message ||
        error.message ||
        "Network error";
      return rejectWithValue(message);
    }
  }
);

export const getArticleTopics = createAsyncThunk(
  "articles/getArticleTopics",
  async ({ page = 1, limit = 5, topic } = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/articles/trending/slug/${topic}?page=${page}&limit=${limit}`
      );

      const data = response.data;
      // console.log("Articles Response:", data);

      return {
        articles: data.data || [],
        pagination: data.data?.pagination || {
          page,
          limit,
          pages: 1,
          total: 0,
        },
      };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.err?.message ||
        error.message ||
        "Network error";
      return rejectWithValue(message);
    }
  }
);

export const fetchTopArticles = createAsyncThunk(
  "articles/fetchTopArticles",
  async ({ page = 1, limit = 5 } = {}, { rejectWithValue }) => {
    try {
      // Use cache to prevent duplicate requests
      const data = await withCache(
        'topArticles',
        { page, limit },
        async () => {
          const response = await axiosInstance.get(
            `/articles?top=true&page=${page}&limit=${limit}`
          );
          return response.data;
        }
      );

      // console.log("top Articles Response:", data);

      return {
        articles: data.data || [],
        pagination: data?.pagination || {
          page,
          limit,
          pages: 1,
          total: 0,
        },
      };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.err?.message ||
        error.message ||
        "Network error";
      return rejectWithValue(message);
    }
  }
);

export const getRecommendedArticles = createAsyncThunk(
  "articles/getRecommendedArticles",
  async ({ categoryId, tags = [], limit = 20 } = {}, { rejectWithValue }) => {
    try {
      let url = `/articles/recommended?limit=${limit}`;
      
      // console.log("Received tags:", tags, "Type:", Array.isArray(tags));
      
      // Use tags if available, otherwise use categoryId
      if (tags && Array.isArray(tags) && tags.length > 0) {
        // Filter and clean tags
        const validTags = tags.filter(tag => tag && typeof tag === 'string' && tag.trim() !== '')
                             .map(tag => tag.trim());
        
        if (validTags.length > 0) {
          const tagsQuery = validTags.join(',');
          url += `&tags=${encodeURIComponent(tagsQuery)}`;
          // console.log("API URL with tags:", url);
          // console.log("Valid tags being sent:", validTags);
        } else if (categoryId && categoryId !== 'undefined') {
          url += `&categoryId=${categoryId}`;
          // console.log("No valid tags, using categoryId instead");
        }
      } else if (tags && typeof tags === 'string' && tags.trim() !== '') {
        url += `&tags=${encodeURIComponent(tags.trim())}`;
        // console.log("API URL with tags (string):", url);
      } else if (categoryId && categoryId !== 'undefined') {
        url += `&categoryId=${categoryId}`;
        // console.log("API URL with categoryId:", url);
      }
      
      const response = await axiosInstance.get(url);

      const data = response.data;
      // console.log("Recommended Articles Response:", data);

      return data.data || [];
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.err?.message ||
        error.message ||
        "Network error";
      return rejectWithValue(message);
    }
  }
);

const initialState = {
  articles: [],
  TopArticles: [],
  recommendedArticles: [],
  pagination: { page: 1, limit: 5, pages: 1, total: 0 },
  status: "idle",
  error: null,
};

const articlesSlice = createSlice({
  name: "articles",
  initialState,
  reducers: {
    clearArticles: (state) => {
      state.articles = [];
      state.recommendedArticles = [];
      state.status = "idle";
      state.error = null;
      state.pagination = { page: 1, limit: 5, pages: 1, total: 0 };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchArticles.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchArticles.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.articles = action.payload.articles;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchArticles.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchTopArticles.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTopArticles.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.TopArticles = action.payload.articles;
        // state.pagination = action.payload.pagination;
      })
      .addCase(fetchTopArticles.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(getArticleDetails.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(getArticleDetails.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Optionally, you can store the detailed article if needed
        // state.articleDetails = action.payload;
      })
      .addCase(getArticleDetails.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(getArticleByCategory.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(getArticleByCategory.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.articles = action.payload.articles;
        state.pagination = action.payload.pagination;
      })
      .addCase(getArticleByCategory.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(getArticleTopics.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(getArticleTopics.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.articles = action.payload.articles;
        state.pagination = action.payload.pagination;
      })
      .addCase(getArticleTopics.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(getRecommendedArticles.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(getRecommendedArticles.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.recommendedArticles = action.payload;
      })
      .addCase(getRecommendedArticles.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { clearArticles } = articlesSlice.actions;
export const selectArticles = (state) => state.articles.articles;
export const selectArticlesPagination = (state) => state.articles.pagination;
export const selectArticlesStatus = (state) => state.articles.status;
export const selectArticlesError = (state) => state.articles.error;
export const selectTopArticles = (state) => state.articles.TopArticles;
export const selectRecommendedArticles = (state) => state.articles.recommendedArticles;

export default articlesSlice.reducer;
