/**
 * Bunny CDN Helper Utility
 * Provides CDN URLs with automatic fallback to origin server
 * Ensures website never breaks if CDN has issues
 */

// CDN Configuration
const CDN_URL = import.meta.env.VITE_CDN_URL || 'https://lionexpress.b-cdn.net/uploads';
const ORIGIN_URL = import.meta.env.VITE_IMAGE_URL || 'https://nexnews.nexprism.in/uploads';

// Enable/disable CDN (can be toggled via .env)
const USE_CDN = import.meta.env.VITE_USE_CDN !== 'false'; // Default to true

/**
 * Get the base URL for images
 * @returns {string} CDN URL if enabled, otherwise origin URL
 */
export const getImageBaseUrl = () => {
  return USE_CDN ? CDN_URL : ORIGIN_URL;
};

/**
 * Get full image URL with optional optimizations
 * @param {string} imagePath - Relative path to image (e.g., 'article-123.jpg' or '/article-123.jpg')
 * @param {Object} options - Image transformation options
 * @param {number} options.width - Desired width in pixels
 * @param {number} options.height - Desired height in pixels
 * @param {number} options.quality - Image quality (1-100)
 * @param {string} options.format - Image format ('webp', 'jpg', 'png')
 * @returns {string} Full image URL
 */
export const getImageUrl = (imagePath, options = {}) => {
  if (!imagePath) return '';
  
  const baseUrl = getImageBaseUrl();
  
  // Clean the path - remove leading slash if present to avoid double slashes
  const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  
  // Build query parameters for image optimization (Bunny Optimizer)
  const params = new URLSearchParams();
  
  if (options.width) params.append('width', options.width);
  if (options.height) params.append('height', options.height);
  if (options.quality) params.append('quality', options.quality);
  if (options.format) params.append('format', options.format);
  
  const queryString = params.toString();
  const url = `${baseUrl}/${cleanPath}`;
  
  return queryString ? `${url}?${queryString}` : url;
};

/**
 * Get optimized image URL with automatic WebP conversion
 * @param {string} imagePath - Relative path to image
 * @param {number} width - Desired width (optional)
 * @param {number} quality - Image quality 1-100 (default: 85)
 * @returns {string} Optimized image URL
 */
export const getOptimizedImageUrl = (imagePath, width = null, quality = 85) => {
  const options = { quality };
  if (width) options.width = width;
  
  // Only use WebP if CDN is enabled (origin server might not support it)
  if (USE_CDN) {
    options.format = 'webp';
  }
  
  return getImageUrl(imagePath, options);
};

/**
 * Get responsive image srcset for different screen sizes
 * @param {string} imagePath - Relative path to image
 * @param {Array<number>} customWidths - Custom widths array (optional)
 * @param {number} quality - Image quality (default: 85)
 * @returns {string} srcset attribute value
 */
export const getResponsiveSrcSet = (imagePath, customWidths = null, quality = 85) => {
  if (!USE_CDN) {
    // If CDN is disabled, just return the origin URL
    return getImageUrl(imagePath);
  }
  
  const widths = customWidths || [320, 640, 768, 1024, 1280, 1920];
  return widths
    .map(width => `${getImageUrl(imagePath, { width, quality, format: 'webp' })} ${width}w`)
    .join(', ');
};

/**
 * Get responsive sizes attribute for common use cases
 * @param {string} type - Type of image ('hero', 'card', 'thumbnail', 'logo')
 * @returns {string} sizes attribute value
 */
export const getResponsiveSizes = (type = 'default') => {
  const sizeMap = {
    'hero': '100vw',
    'card': '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw',
    'thumbnail': '(max-width: 768px) 128px, 178px',
    'logo': '(max-width: 768px) 80px, 108px',
    'article-main': '(max-width: 768px) 100vw, 800px',
    'default': '100vw'
  };
  
  return sizeMap[type] || sizeMap.default;
};

/**
 * Get fallback URL (origin server)
 * Used when CDN fails to load
 * @param {string} imagePath - Relative path to image
 * @returns {string} Origin server URL
 */
export const getFallbackUrl = (imagePath) => {
  if (!imagePath) return '';
  const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  return `${ORIGIN_URL}/${cleanPath}`;
};

/**
 * Check if CDN is enabled
 * @returns {boolean} True if CDN is enabled
 */
export const isCDNEnabled = () => USE_CDN;

/**
 * Get CDN status info (useful for debugging)
 * @returns {Object} CDN configuration info
 */
export const getCDNInfo = () => ({
  enabled: USE_CDN,
  cdnUrl: CDN_URL,
  originUrl: ORIGIN_URL,
  currentBaseUrl: getImageBaseUrl()
});

// Default export
export default {
  getImageBaseUrl,
  getImageUrl,
  getOptimizedImageUrl,
  getResponsiveSrcSet,
  getResponsiveSizes,
  getFallbackUrl,
  isCDNEnabled,
  getCDNInfo
};
