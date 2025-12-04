/**
 * Request Cache Utility
 * Prevents duplicate API calls by caching responses for a short duration
 * Safe implementation that maintains exact current functionality
 */

const cache = new Map();
const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes - short enough to keep data fresh

/**
 * Generate a cache key from request parameters
 */
const generateCacheKey = (endpoint, params) => {
  return `${endpoint}:${JSON.stringify(params || {})}`;
};

/**
 * Get cached data if available and not expired
 */
export const getCachedData = (endpoint, params) => {
  const key = generateCacheKey(endpoint, params);
  const cached = cache.get(key);
  
  if (!cached) {
    return null;
  }
  
  const isExpired = Date.now() - cached.timestamp > CACHE_DURATION;
  
  if (isExpired) {
    cache.delete(key);
    return null;
  }
  
  return cached.data;
};

/**
 * Store data in cache
 */
export const setCachedData = (endpoint, params, data) => {
  const key = generateCacheKey(endpoint, params);
  cache.set(key, {
    data,
    timestamp: Date.now()
  });
};

/**
 * Clear all cached data
 */
export const clearCache = () => {
  cache.clear();
};

/**
 * Clear specific cache entry
 */
export const clearCacheEntry = (endpoint, params) => {
  const key = generateCacheKey(endpoint, params);
  cache.delete(key);
};

/**
 * Wrapper for async thunks to add caching
 * Usage: const result = await withCache('articles', params, () => fetchFunction(params));
 */
export const withCache = async (endpoint, params, fetchFunction) => {
  // Check cache first
  const cached = getCachedData(endpoint, params);
  if (cached) {
    return cached;
  }
  
  // Fetch fresh data
  const data = await fetchFunction();
  
  // Store in cache
  setCachedData(endpoint, params, data);
  
  return data;
};

export default {
  getCachedData,
  setCachedData,
  clearCache,
  clearCacheEntry,
  withCache
};
