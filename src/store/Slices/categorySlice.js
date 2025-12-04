import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../services/axiosConfig";

const API_BASE_URL = import.meta.env.VITE_BASE_URL || "https://nexnews.nexprism.in";

// **Get token header**
const getAuthHeader = () => {
  const token = localStorage.getItem("accessToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// **Thunk: Fetch Active Categories**
export const fetchActiveCategories = createAsyncThunk(
  "category/fetchActive",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`${API_BASE_URL}/category?status=active&limit=10000000&sortBy=order`, {
        headers: getAuthHeader(),
      });

      // Normalize response shapes:
      // - possible shapes:
      //   { success: true, data: [ ... ] }
      //   { success: true, data: { categories: [ ... ], pagination: { ... } } }
      //   { success: true, categories: [ ... ] }
      const payload = response.data || {};
      const data = payload.data || payload; // data may be array or object
      let categories = [];

      if (Array.isArray(data)) {
        categories = data;
      } else if (Array.isArray(data?.categories)) {
        categories = data.categories;
      } else if (Array.isArray(payload?.categories)) {
        categories = payload.categories;
      } else {
        // fallback: if nothing found, try to return empty array rather than throwing
        categories = [];
      }

      // console.log("Fetched categories (normalized):", categories);

      return categories;
    } catch (err) {
      // console.error("fetchActiveCategories error:", err);
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// **Initial State**
const initialState = {
  categories: [],
  loading: false,
  error: null,
};

// **Slice**
const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    clearCategoryError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchActiveCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActiveCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchActiveCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch active categories";
      });
  },
});

export const { clearCategoryError } = categorySlice.actions;
export default categorySlice.reducer;
