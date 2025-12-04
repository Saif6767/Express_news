import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/axiosConfig";
import { withCache } from "../../utils/requestCache";

// ✅ Async thunk to fetch trending topics with pagination
export const fetchTrendingTopics = createAsyncThunk(
  "trending/fetchTrendingTopics",
  async (
    { page = 1, limit = 10, category = undefined } = {},
    { rejectWithValue }
  ) => {
    try {
      // Use cache to prevent duplicate requests
      const data = await withCache(
        'trendingTopics',
        { page, limit, category },
        async () => {
          // build query params, include category if provided
          let url = `/trending-topics?page=${page}&limit=${limit}`;
          if (category) {
            url += `&category=${encodeURIComponent(category)}`;
          }

          const response = await axiosInstance.get(url);
          return response.data;
        }
      );

      // console.log("Trending Topics Response:", data);

      // Return topics + pagination data
      return {
        topics: data.data?.topics || [],
        pagination: data.data?.pagination || {
          page,
          limit,
          pages: 1,
          total: 0,
        },
      };
    } catch (error) {
      // console.error("Trending topics fetch error:", error);
      const message =
        error.response?.data?.message ||
        error.response?.data?.err?.message ||
        error.message ||
        "Network error";
      return rejectWithValue(message);
    }
  }
);

// ✅ Initial state
const initialState = {
  topics: [],
  pagination: {
    page: 1,
    limit: 10,
    pages: 1,
    total: 0,
  },
  status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

// ✅ Slice
const trendingTopicsSlice = createSlice({
  name: "trendingTopics",
  initialState,
  reducers: {
    clearTrendingError: (state) => {
      state.error = null;
    },
    clearTrendingData: (state) => {
      state.topics = [];
      state.status = "idle";
      state.error = null;
      state.pagination = { page: 1, limit: 10, pages: 1, total: 0 };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTrendingTopics.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTrendingTopics.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.topics = action.payload.topics;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchTrendingTopics.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

// ✅ Export actions
export const { clearTrendingError, clearTrendingData } =
  trendingTopicsSlice.actions;

// ✅ Selectors
// Return only trending topics that are active. This centralizes the "show only
// active topics" rule so any component using this selector will receive only
// topics with status === 'active' (case-insensitive). If a topic does not
// include a status field, treat it as inactive and filter it out.
export const selectTrendingTopics = (state) => {
  const all = state.trendingTopics.topics || [];
  return all.filter((t) => {
    if (!t) return false;
    const s = t.status;
    if (!s) return false;
    return String(s).toLowerCase() === "active";
  });
};
export const selectTrendingPagination = (state) =>
  state.trendingTopics.pagination;
export const selectTrendingStatus = (state) => state.trendingTopics.status;
export const selectTrendingError = (state) => state.trendingTopics.error;

// ✅ Export reducer
export default trendingTopicsSlice.reducer;
