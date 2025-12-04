// This file sets up Axios with interceptors and default configuration
import axios from "axios";

// You can set a base URL for all API calls
// Replace this with your actual API base URL
const baseUrl = import.meta.env.VITE_BASE_URL;
const API_BASE_URL = `${baseUrl}`;

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 86400000, 
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // You can add auth token here if needed
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
      config.headers["x-access-token"] = token;
      // Also pass refresh token if available
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        config.headers["x-refresh-token"] = refreshToken;
      }
      // Add x-access-token header
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // Any status code within the range of 2xx causes this function to trigger
    return response;
  },
  (error) => {
    // Any status codes outside the range of 2xx cause this function to trigger
    if (error.response && error.response.status === 401) {
      // Handle 401 Unauthorized errors (e.g., redirect to login)
      localStorage.removeItem("token");
      // You can add redirect logic here if needed
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
