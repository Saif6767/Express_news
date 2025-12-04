import React, { useRef, useState, useEffect, useContext } from 'react';
import { ThemeContext } from './ThemeContext';
import { getImageUrl, getFallbackUrl, getResponsiveSrcSet, getResponsiveSizes } from '../utils/cdnHelper';

/**
 * LazyImage Component
 * 
 * A reusable lazy-loading image component with IntersectionObserver
 * Features:
 * - Lazy loads images when they enter viewport
 * - Priority loading for above-the-fold content
 * - CDN fallback support
 * - Skeleton loader with dark mode
 * - Responsive images with srcset
 * - Preserves all native img attributes
 */
export const LazyImage = ({ 
  src, 
  alt = '', 
  className = '',
  priority = false,  // Set true for above-the-fold images
  responsive = true,  // Enable responsive images
  responsiveType = 'default',  // Type for sizes attribute
  customWidths = null,  // Custom widths for srcset
  width,
  height,
  loading,  // Allow override
  fetchPriority,  // Allow override
  decoding = 'async',
  onError,
  onLoad,
  style,
  ...restProps  // Pass through any other img attributes
}) => {
  const { darkMode } = useContext(ThemeContext);
  const imgRef = useRef(null);
  const [isVisible, setIsVisible] = useState(priority);
  const [loadSrc, setLoadSrc] = useState(priority ? getImageUrl(src) : null);
  const [fallbackSrc] = useState(src ? getFallbackUrl(src) : null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Generate responsive srcset if enabled
  const srcSet = responsive && src ? getResponsiveSrcSet(src, customWidths) : null;
  const sizes = responsive ? getResponsiveSizes(responsiveType) : null;

  useEffect(() => {
    // If priority, load immediately
    if (priority || !imgRef.current || !src) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            setLoadSrc(getImageUrl(src));
            observer.disconnect();
          }
        });
      },
      { 
        rootMargin: '100px',  // Load 100px before entering viewport
        threshold: 0.01 
      }
    );

    observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, [src, priority]);

  const handleError = (e) => {
    if (fallbackSrc && e.target.src !== fallbackSrc) {
      console.warn('CDN failed, using fallback for:', src);
      e.target.src = fallbackSrc;
    }
    onError?.(e);
  };

  const handleLoad = (e) => {
    setIsLoaded(true);
    onLoad?.(e);
  };

  return (
    <div ref={imgRef} className={`relative ${className}`} style={style}>
      {isVisible && loadSrc ? (
        <img
          src={loadSrc}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          loading={loading || (priority ? 'eager' : 'lazy')}
          fetchPriority={fetchPriority || (priority ? 'high' : 'low')}
          decoding={decoding}
          width={width}
          height={height}
          onError={handleError}
          onLoad={handleLoad}
          className={`${!isLoaded ? 'opacity-0' : 'opacity-100'} transition-opacity duration-200`}
          {...restProps}
        />
      ) : (
        // Skeleton loader
        <div 
          className={`w-full h-full rounded animate-pulse ${
            darkMode ? 'bg-zinc-700' : 'bg-gray-200'
          }`}
          style={{ minHeight: height || '100px' }}
        />
      )}
    </div>
  );
};

export default LazyImage;
