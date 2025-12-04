// userNewsSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/axiosConfig";

// Create a news item (multipart/form-data)
export const createUserNews = createAsyncThunk(
  "userNews/createUserNews",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/user-news/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data.data;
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

// add a small helper to normalize different API shapes into an array
// moved above the thunk so the thunk can use it directly
const _normalizeArray = (val) => {
  if (!val) return [];
  // if already an array
  if (Array.isArray(val)) return val;
  // common nested shapes
  if (Array.isArray(val.data)) return val.data;
  if (Array.isArray(val.news)) return val.news;
  if (Array.isArray(val.docs)) return val.docs;
  if (Array.isArray(val.items)) return val.items;
  // sometimes the payload itself is { data: { news: [...] } }
  if (val.data && Array.isArray(val.data.news)) return val.data.news;
  if (val.data && Array.isArray(val.data.items)) return val.data.items;
  return [];
};

// New: fetch current user's news (supports pagination)
export const fetchMyNews = createAsyncThunk(
  "userNews/fetchMyNews",
  async ({ page = 1, limit = 5 } = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/user-news/mine", {
        params: { page, limit },
      });
      // console.log("fetchMyNews response:", response);

      // normalize expected shape so payload.data is always an array
      const raw = response.data?.data ?? response.data ?? {};
      const dataArray = _normalizeArray(raw);
      const pagination = response.data?.pagination ?? ({ page, limit, pages: 1, total: 0 });

      return { data: dataArray, pagination };
    } catch (error) {
      // console.log("fetchMyNews error:", error);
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
  news: [], // keep only a single news list updated on create
  pagination: { page: 1, limit: 5, pages: 1, total: 0 },
  status: "idle",
  error: null,
  createStatus: "idle",
  createError: null,
  // restored myPosts state to support /user-news/mine
  myPosts: [],
  myPostsPagination: { page: 1, limit: 5, pages: 1, total: 0 },
  myPostsStatus: "idle",
  myPostsError: null,
};

const userNewsSlice = createSlice({
  name: "userNews",
  initialState,
  reducers: {
    clearNews: (state) => {
      state.news = [];
      state.status = "idle";
      state.error = null;
      state.pagination = { page: 1, limit: 5, pages: 1, total: 0 };
    },
    clearCreateStatus: (state) => {
      state.createStatus = "idle";
      state.createError = null;
    },
    // new reducer to clear my posts
    clearMyPosts: (state) => {
      state.myPosts = [];
      state.myPostsStatus = "idle";
      state.myPostsError = null;
      state.myPostsPagination = { page: 1, limit: 5, pages: 1, total: 0 };
    },
  },
  extraReducers: (builder) => {
    // Create news
    builder
      .addCase(createUserNews.pending, (state) => {
        state.createStatus = "loading";
        state.createError = null;
      })
      .addCase(createUserNews.fulfilled, (state, action) => {
        state.createStatus = "succeeded";
        // add newly created news at top of the main news list
        state.news.unshift(action.payload);
        // ensure myPosts is an array before unshifting
        if (!Array.isArray(state.myPosts)) {
          state.myPosts = _normalizeArray(state.myPosts);
        }
        state.myPosts.unshift(action.payload);
      })
      .addCase(createUserNews.rejected, (state, action) => {
        state.createStatus = "failed";
        state.createError = action.payload;
      });

    // New: fetch my posts handlers
    builder
      .addCase(fetchMyNews.pending, (state) => {
        state.myPostsStatus = "loading";
        state.myPostsError = null;
      })
      .addCase(fetchMyNews.fulfilled, (state, action) => {
        state.myPostsStatus = "succeeded";
        // thunk now returns payload.data as a normalized array
        state.myPosts = Array.isArray(action.payload?.data) ? action.payload.data : _normalizeArray(action.payload?.data);
        state.myPostsPagination = action.payload.pagination;
      })
      .addCase(fetchMyNews.rejected, (state, action) => {
        state.myPostsStatus = "failed";
        state.myPostsError = action.payload;
      });
  },
});

export const { clearNews, clearCreateStatus, clearMyPosts } = userNewsSlice.actions;

// Safe selectors with optional chaining and sensible defaults
export const selectUserNews = (state) => state?.userNews?.news ?? [];
export const selectUserNewsPagination = (state) =>
  state?.userNews?.pagination ?? { page: 1, limit: 5, pages: 1, total: 0 };
export const selectUserNewsStatus = (state) => state?.userNews?.status ?? "idle";
export const selectUserNewsError = (state) => state?.userNews?.error ?? null;
export const selectCreateNewsStatus = (state) =>
  state?.userNews?.createStatus ?? "idle";
export const selectCreateNewsError = (state) =>
  state?.userNews?.createError ?? null;

// New selectors for my posts (always return array / safe pagination)
export const selectMyPosts = (state) => {
  const v = state?.userNews?.myPosts;
  if (Array.isArray(v)) return v;
  if (Array.isArray(v?.data)) return v.data;
  if (Array.isArray(v?.news)) return v.news;
  if (Array.isArray(v?.docs)) return v.docs;
  return [];
};
export const selectMyPostsPagination = (state) =>
  state?.userNews?.myPostsPagination ?? { page: 1, limit: 5, pages: 1, total: 0 };
export const selectMyPostsStatus = (state) => state?.userNews?.myPostsStatus ?? "idle";
export const selectMyPostsError = (state) => state?.userNews?.myPostsError ?? null;

export default userNewsSlice.reducer;
