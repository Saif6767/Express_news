import React, { useState } from 'react';
import { getFallbackUrl } from '../utils/cdnHelper';

/**
 * SafeImage Component
 * Automatically falls back to origin server if CDN fails
 * Provides better error handling and loading states
 */
const SafeImage = ({ 
  src, 
  alt = '', 
  className = '', 
  fallbackSrc = null,
  onLoad = null,
  onError = null,
  ...props 
}) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Handle image load error
   * Automatically tries fallback URL if CDN fails
   */
  const handleError = (e) => {
    if (!hasError) {
      // First error - try fallback to origin server
      const fallback = fallbackSrc || getFallbackUrl(extractImagePath(src));
      
      if (fallback && fallback !== imgSrc) {
        console.warn(`CDN failed for ${src}, falling back to origin server`);
        setImgSrc(fallback);
        setHasError(true);
      }
    }
    
    // Call custom onError handler if provided
    if (onError) {
      onError(e);
    }
  };

  /**
   * Handle successful image load
   */
  const handleLoad = (e) => {
    setIsLoading(false);
    
    // Call custom onLoad handler if provided
    if (onLoad) {
      onLoad(e);
    }
  };

  /**
   * Extract image path from full URL
   * Helps determine fallback URL
   */
  const extractImagePath = (url) => {
    if (!url) return '';
    
    // Extract path after /uploads/
    const match = url.match(/\/uploads\/(.+)/);
    return match ? match[1] : url;
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={handleError}
      onLoad={handleLoad}
      {...props}
    />
  );
};

export default SafeImage;
