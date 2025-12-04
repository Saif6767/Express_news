// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axiosInstance from "../../services/axiosConfig";

// export const sendOtp = createAsyncThunk(
//   "auth/sendOtp",
//   async (phone, { rejectWithValue }) => {
//     try {
//       const response = await axiosInstance.post(
//         `/user/auth/request-otp`,
//         { phone },
//         { headers: { "Content-Type": "application/json" } }
//       );
//       return response.data;
//     } catch (error) {
//       const message =
//         error.response?.data?.message || error.message || "Network error";
//       return rejectWithValue(message);
//     }
//   }
// );

// export const verifyOtpForNewUser = createAsyncThunk(
//   "auth/verifyOtpForNewUser",
//   async ({ phone, otp, name, email }, { rejectWithValue }) => {
//     try {
//       const response = await axiosInstance.post(
//         `/user/auth/complete-registration`,
//         { phone, otp, fullName: name, email }
//       );
//       return response.data;
//     } catch (error) {
//       const message =
//         error.response?.data?.message || error.message || "Network error";
//       return rejectWithValue(message);
//     }
//   }
// );

// export const verifyOtpForExistingUser = createAsyncThunk(
//   "auth/verifyOtpForExistingUser",
//   async ({ phone, otp }, { rejectWithValue }) => {
//     try {
//       const response = await axiosInstance.post(`/user/auth/verify-otp`, {
//         phone,
//         otp,
//       });
//       return response.data;
//     } catch (error) {
//       const message =
//         error.response?.data?.message || error.message || "Network error";
//       return rejectWithValue(message);
//     }
//   }
// );

// const initialState = {
//   user: JSON.parse(localStorage.getItem("user")) || null,
//   accessToken: localStorage.getItem("accessToken") || null,
//   refreshToken: localStorage.getItem("refreshToken") || null,
//   isAuthenticated: !!JSON.parse(localStorage.getItem("user")),
//   status: "idle",
//   error: null,
//   loginStatus: "idle",
//   signupStatus: "idle",
// };

// const authSlice = createSlice({
//   name: "auth",
//   initialState,
//   reducers: {
//     clearError: (state) => {
//       state.error = null;
//     },
//     clearCredentials: (state) => {
//       state.user = null;
//       state.accessToken = null;
//       state.refreshToken = null;
//       state.isAuthenticated = false;
//       localStorage.removeItem("accessToken");
//       localStorage.removeItem("refreshToken");
//       localStorage.removeItem("user");
//     },
//     updateUser: (state, action) => {
//       state.user = { ...state.user, ...action.payload };
//       localStorage.setItem("user", JSON.stringify(state.user));
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(sendOtp.pending, (state) => {
//         state.loginStatus = "loading";
//         state.error = null;
//       })
//       .addCase(sendOtp.fulfilled, (state, action) => {
//         state.loginStatus = "succeeded";
//         state.error = null;
//       })
//       .addCase(sendOtp.rejected, (state, action) => {
//         state.loginStatus = "failed";
//         state.error = action.payload;
//       })
//       .addCase(verifyOtpForNewUser.fulfilled, (state, action) => {
//         state.signupStatus = "succeeded";
//         state.user = action.payload.data.user;
//         state.accessToken = action.payload.data.tokens.accessToken;
//         state.refreshToken = action.payload.data.tokens.refreshToken;
//         state.isAuthenticated = true;
//         localStorage.setItem("accessToken", action.payload.data.tokens.accessToken);
//         localStorage.setItem("refreshToken", action.payload.data.tokens.refreshToken);
//         localStorage.setItem("user", JSON.stringify(action.payload.data.user));
//       })
//       .addCase(verifyOtpForNewUser.rejected, (state, action) => {
//         state.signupStatus = "failed";
//         state.error = action.payload;
//       })
//       .addCase(verifyOtpForExistingUser.fulfilled, (state, action) => {
//         state.loginStatus = "succeeded";
//         state.user = action.payload.data.user;
//         state.accessToken = action.payload.data.tokens.accessToken;
//         state.refreshToken = action.payload.data.tokens.refreshToken;
//         state.isAuthenticated = true;
//         localStorage.setItem("accessToken", action.payload.data.tokens.accessToken);
//         localStorage.setItem("refreshToken", action.payload.data.tokens.refreshToken);
//         localStorage.setItem("user", JSON.stringify(action.payload.data.user));
//       })
//       .addCase(verifyOtpForExistingUser.rejected, (state, action) => {
//         state.loginStatus = "failed";
//         state.error = action.payload;
//       });
//   },
// });

// export const { clearError, clearCredentials,updateUser } = authSlice.actions;
// export default authSlice.reducer;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/axiosConfig";

// 🔹 Safe JSON parser to prevent "undefined" JSON errors
const safeJSONParse = (key) => {
  try {
    const value = localStorage.getItem(key);
    return value && value !== "undefined" ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

// 🔹 Thunks
export const sendOtp = createAsyncThunk(
  "auth/sendOtp",
  async (phone, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `/user/auth/request-otp`,
        { phone },
        { headers: { "Content-Type": "application/json" } }
      );
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Network error";
      return rejectWithValue(message);
    }
  }
);

export const verifyOtpForNewUser = createAsyncThunk(
  "auth/verifyOtpForNewUser",
  async ({ phone, otp, name, email }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `/user/auth/complete-registration`,
        { phone, otp, fullName: name, email }
      );
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Network error";
      return rejectWithValue(message);
    }
  }
);

export const verifyOtpForExistingUser = createAsyncThunk(
  "auth/verifyOtpForExistingUser",
  async ({ phone, otp }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`/user/auth/verify-otp`, {
        phone,
        otp,
      });
      return response.data;
    } catch (error) {
      // console.log("Verify OTP error:", error?.response?.data?.message);
      const message =
        error?.response?.data?.message || error.message || "Network error";
      return rejectWithValue(message);
    }
  }
);

export const getProfile = createAsyncThunk(
  "auth/getProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/user/profile`);
      localStorage.setItem("user", JSON.stringify(response.data.data));
      return response.data;
    } catch (error) {
      // console.log("Get Profile error:", error);
      const message =
        error.response?.data?.message || error.message || "Network error";
      return rejectWithValue(message);
    }
  }
);

// 🔹 Initial State
const initialState = {
  user: safeJSONParse("user"),
  accessToken: localStorage.getItem("accessToken") || null,
  refreshToken: localStorage.getItem("refreshToken") || null,
  isAuthenticated: !!safeJSONParse("user"),
  status: "idle",
  error: null,
  loginStatus: "idle",
  signupStatus: "idle",
};

// 🔹 Slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem("user", JSON.stringify(state.user));
    },
  },
  extraReducers: (builder) => {
    builder
      // 🔹 Send OTP
      .addCase(sendOtp.pending, (state) => {
        state.loginStatus = "loading";
        state.error = null;
      })
      .addCase(sendOtp.fulfilled, (state) => {
        state.loginStatus = "succeeded";
        state.error = null;
      })
      .addCase(sendOtp.rejected, (state, action) => {
        state.loginStatus = "failed";
        state.error = action.payload;
      })

      // 🔹 Verify OTP (New User)
      .addCase(verifyOtpForNewUser.fulfilled, (state, action) => {
        const data = action.payload?.data;
        if (data?.user && data?.tokens) {
          state.signupStatus = "succeeded";
          state.user = data.user;
          state.accessToken = data.tokens.accessToken;
          state.refreshToken = data.tokens.refreshToken;
          state.isAuthenticated = true;
          localStorage.setItem("accessToken", data.tokens.accessToken);
          localStorage.setItem("refreshToken", data.tokens.refreshToken);
          localStorage.setItem("user", JSON.stringify(data.user));
        }
      })
      .addCase(verifyOtpForNewUser.rejected, (state, action) => {
        state.signupStatus = "failed";
        state.error = action.payload;
      })

      // 🔹 Verify OTP (Existing User)
      .addCase(verifyOtpForExistingUser.fulfilled, (state, action) => {
        const data = action.payload?.data;
        if (data?.user && data?.tokens) {
          state.loginStatus = "succeeded";
          state.user = data.user;
          state.accessToken = data.tokens.accessToken;
          state.refreshToken = data.tokens.refreshToken;
          state.isAuthenticated = true;
          localStorage.setItem("accessToken", data.tokens.accessToken);
          localStorage.setItem("refreshToken", data.tokens.refreshToken);
          localStorage.setItem("user", JSON.stringify(data.user));
        }
      })
      .addCase(verifyOtpForExistingUser.rejected, (state, action) => {
        state.loginStatus = "failed";
        state.error = action.payload;
      })

      .addCase(getProfile.fulfilled, (state, action) => {
        const data = action.payload?.data;
        if (data?.user) {
          state.user = data.user;
        }
      })
      .addCase(getProfile.rejected, (state, action) => {
        // console.log("Get Profile rejected:", action.payload);
        state.error = action.payload;
      });
  },
});

export const selectCurrentUser = (state) => state?.user?.user;
export const selectToken = (state) => state.user.token;
export const selectIsAuthenticated = (state) => state.user.isAuthenticated;
export const selectAuthStatus = (state) => state.user.status;
export const selectAuthError = (state) => state.user.error;
export const selectLoginStatus = (state) => state.user.loginStatus;
export const selectSignupStatus = (state) => state.user.signupStatus;
export const { clearError, clearCredentials, updateUser } = authSlice.actions;
export default authSlice.reducer;
