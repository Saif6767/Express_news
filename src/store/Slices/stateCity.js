import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/axiosConfig";
import { translator } from "../../services/Translator";

// ✅ Update user's selected states on the server
export const updateUserStates = createAsyncThunk(
  "location/updateUserStates",
  async ({ stateIds = [] } = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/user/statess`, {
        stateIds,
      });
      return response.data;
    } catch (error) {
      const message = translator(
        error.response?.data?.message || error.message || "Network error"
      );
      return rejectWithValue(message);
    }
  }
);

// ✅ Update user's selected cities on the server
export const updateUserCities = createAsyncThunk(
  "location/updateUserCities",
  async ({ cityIds = [] } = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/user/citiess`, {
        cityIds,
      });
      return response.data;
    } catch (error) {
      const message = translator(
        error.response?.data?.message || error.message || "Network error"
      );
      return rejectWithValue(message);
    }
  }
);

// ✅ Fetch user profile (includes selectedStates/selectedCities)
export const fetchUserProfile = createAsyncThunk(
  "location/fetchUserProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/user/profile`);
      return response.data;
    } catch (error) {
      const message = translator(
        error.response?.data?.message || error.message || "Network error"
      );
      return rejectWithValue(message);
    }
  }
);

// ✅ Fetch all States with pagination
export const fetchStates = createAsyncThunk(
  "location/fetchStates",
  async ({ page = 1, limit = 10 } = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/states?page=${page}&limit=${limit}`
      );

      const data = response.data;
      // console.log("States Response:", data);

      return {
        states: data.data?.states || [],
        pagination: data.data?.pagination || {
          page,
          limit,
          pages: 1,
          total: 0,
        },
      };
    } catch (error) {
      const message = translator(
        error.response?.data?.message ||
        error.response?.data?.err?.message ||
        error.message ||
        "Network error"
      );
      return rejectWithValue(message);
    }
  }
);

// ✅ Fetch Cities by State ID (or slug)
export const fetchCitiesByState = createAsyncThunk(
  "location/fetchCitiesByState",
  async ({ stateIds, page = 1, limit = 10 } = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/cities/state/${stateIds.join(",")}?page=${page}&limit=${limit}`
      );

      const data = response.data;
      // console.log("Cities Response:", data);

      return {
        cities: data.data || [],
        pagination: data.data?.pagination || {
          page,
          limit,
          pages: 1,
          total: 0,
        },
      };
    } catch (error) {
      const message = translator(
        error.response?.data?.message ||
        error.response?.data?.err?.message ||
        error.message ||
        "Network error"
      );
      return rejectWithValue(message);
    }
  }
);

// try to initialize selected values from localStorage
// Previously we persisted selected IDs in localStorage; that is no longer required.
// We still try to load previously persisted full objects for convenience.
let persistedSelectedStates = [];
let persistedSelectedCities = [];
let persistedSelectedStatesData = [];
let persistedSelectedCitiesData = [];
try {
  const sd = localStorage.getItem("selectedStatesData");
  const cd = localStorage.getItem("selectedCitiesData");
  if (sd) persistedSelectedStatesData = JSON.parse(sd) || [];
  if (cd) persistedSelectedCitiesData = JSON.parse(cd) || [];
  // derive ids from full-data if available
  if (persistedSelectedStatesData.length > 0)
    persistedSelectedStates = persistedSelectedStatesData.map((s) =>
      String(s._id)
    );
  if (persistedSelectedCitiesData.length > 0)
    persistedSelectedCities = persistedSelectedCitiesData.map((c) =>
      String(c._id)
    );
} catch {
  // ignore parse errors
}

const initialState = {
  states: [],
  cities: [],
  pagination: { page: 1, limit: 10, pages: 1, total: 0 },
  status: "idle",
  error: null,
  // track selected ids in the slice so other parts of the app can access them
  selectedStates: persistedSelectedStates,
  selectedCities: persistedSelectedCities,
  // track full selected objects as well
  selectedStatesData: persistedSelectedStatesData,
  selectedCitiesData: persistedSelectedCitiesData,
};

const stateCitySlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    clearLocationData: (state) => {
      state.states = [];
      state.cities = [];
      state.status = "idle";
      state.error = null;
      state.pagination = { page: 1, limit: 10, pages: 1, total: 0 };
    },
    // keep these reducers but remove localStorage persistence for the plain id arrays
    setSelectedStates: (state, action) => {
      state.selectedStates = (action.payload || []).map((id) => String(id));
    },
    setSelectedCities: (state, action) => {
      state.selectedCities = (action.payload || []).map((id) => String(id));
    },
    setSelectedStatesData: (state, action) => {
      state.selectedStatesData = action.payload || [];
      try {
        localStorage.setItem(
          "selectedStatesData",
          JSON.stringify(state.selectedStatesData)
        );
      } catch (e) {
        // console.warn("Failed to persist selectedStatesData:", e);
      }
      // keep ids in sync
      state.selectedStates = (state.selectedStatesData || []).map((s) =>
        String(s._id)
      );
      // we intentionally do not persist the id-only array anymore
    },
    setSelectedCitiesData: (state, action) => {
      state.selectedCitiesData = action.payload || [];
      try {
        localStorage.setItem(
          "selectedCitiesData",
          JSON.stringify(state.selectedCitiesData)
        );
      } catch (e) {
        // console.warn("Failed to persist selectedCitiesData:", e);
      }
      // keep ids in sync
      state.selectedCities = (state.selectedCitiesData || []).map((c) =>
        String(c._id)
      );
      // we intentionally do not persist the id-only array anymore
    },
  },
  // extra async thunks for updating user's selection on the server
  // We'll add them below by augmenting extraReducers
  extraReducers: (builder) => {
    builder
      // ✅ States
      .addCase(fetchStates.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchStates.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.states = action.payload.states;
        state.pagination = action.payload.pagination;
        try {
          // cache full states list locally for offline/quick access
          localStorage.setItem(
            "allStates",
            JSON.stringify(action.payload.states || [])
          );
        } catch (e) {
          // console.warn("Failed to persist allStates:", e);
        }
      })
      .addCase(fetchStates.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // ✅ Cities
      .addCase(fetchCitiesByState.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCitiesByState.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.cities = action.payload.cities;
        state.pagination = action.payload.pagination;
        try {
          // cache cities response as well
          localStorage.setItem(
            "allCities",
            JSON.stringify(action.payload.cities || [])
          );
        } catch (e) {
          // console.warn("Failed to persist allCities:", e);
        }
      })
      .addCase(fetchCitiesByState.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });

    // updateUserStates
    builder
      .addCase(updateUserStates.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateUserStates.fulfilled, (state, action) => {
        state.status = "succeeded";
        // API returns updated selection — keep local slice in sync if provided
        if (action.payload?.data?.selectedStates) {
          const ids = (action.payload.data.selectedStates || []).map((s) =>
            String(s._id || s)
          );
          state.selectedStates = ids;
        }
      })
      .addCase(updateUserStates.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });

    // updateUserCities
    builder
      .addCase(updateUserCities.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateUserCities.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload?.data?.selectedCities) {
          const ids = (action.payload.data.selectedCities || []).map((c) =>
            String(c._id || c)
          );
          state.selectedCities = ids;
        }
      })
      .addCase(updateUserCities.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });

    // fetchUserProfile
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        // don't overwrite list data loading state here; use a neutral status
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        // server may return user.selectedStates and user.selectedCities as ids or full objects
        const user = action.payload?.data || action.payload;
        if (!user) return;

        if (Array.isArray(user.selectedStates)) {
          // if items look like objects with _id, store full data array and derive ids
          if (user.selectedStates.length > 0 && user.selectedStates[0]._id) {
            state.selectedStatesData = user.selectedStates;
            state.selectedStates = user.selectedStates.map((s) =>
              String(s._id)
            );
            try {
              localStorage.setItem(
                "selectedStatesData",
                JSON.stringify(state.selectedStatesData)
              );
            } catch (e) {
              // console.warn("Failed to persist selectedStatesData:", e);
            }
          } else {
            state.selectedStates = user.selectedStates.map((s) => String(s));
          }
        }

        if (Array.isArray(user.selectedCities)) {
          if (user.selectedCities.length > 0 && user.selectedCities[0]._id) {
            state.selectedCitiesData = user.selectedCities;
            state.selectedCities = user.selectedCities.map((c) =>
              String(c._id)
            );
            try {
              localStorage.setItem(
                "selectedCitiesData",
                JSON.stringify(state.selectedCitiesData)
              );
            } catch (e) {
                // console.warn("Failed to persist selectedCitiesData:", e);
            }
          } else {
            state.selectedCities = user.selectedCities.map((c) => String(c));
          }
        }
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearLocationData } = stateCitySlice.actions;

// export new actions (including full-data setters)
export const {
  setSelectedStates,
  setSelectedCities,
  setSelectedStatesData,
  setSelectedCitiesData,
} = stateCitySlice.actions;

// ✅ Selectors
// Return only states/cities that have an explicit status of 'active'.
// This ensures UI components that use these selectors only see active
// locations. If a location object lacks a `status` field, treat it as
// inactive and filter it out (per current requirement).
export const selectStates = (state) => {
  const all = state?.location?.states || [];
  return all.filter((s) => {
    if (!s) return false;
    const st = s.status;
    if (!st) return false;
    return String(st).toLowerCase() === "active";
  });
};

export const selectCities = (state) => {
  const all = state?.location?.cities || [];
  return all.filter((c) => {
    if (!c) return false;
    const st = c.status;
    if (!st) return false;
    return String(st).toLowerCase() === "active";
  });
};
export const selectLocationPagination = (state) => state?.location?.pagination;
export const selectLocationStatus = (state) => state?.location?.status;
export const selectLocationError = (state) => state?.location?.error;
export const selectSelectedStates = (state) => state?.location?.selectedStates;
export const selectSelectedCities = (state) => state?.location?.selectedCities;
export const selectSelectedStatesData = (state) =>
  state?.location?.selectedStatesData;
export const selectSelectedCitiesData = (state) =>
  state?.location?.selectedCitiesData;

export default stateCitySlice.reducer;
