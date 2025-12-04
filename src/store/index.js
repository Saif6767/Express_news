import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./Slices/authSlice";
import categoryReducer from "./Slices/categorySlice";
import trendingTopicsReducer from "./Slices/trendingTopicsSlice";
import articlesReducer from "./Slices/articleSlice";
import locationReducer from "./Slices/stateCity";

export const store = configureStore({
  reducer: {
    user: authReducer,
    category: categoryReducer,
    trendingTopics: trendingTopicsReducer,
    articles: articlesReducer,
    location: locationReducer,
  },
});
