import React, { useRef, useState, useEffect, useContext } from 'react';
import { ThemeContext } from './ThemeContext';

/**
 * LazyVideo Component
 * 
 * A reusable lazy-loading video component with IntersectionObserver
 * Features:
 * - Lazy loads video when it enters viewport
 * - Shows poster image immediately
 * - Optimized preload settings
 * - Preserves all native video attributes
 */
export const LazyVideo = ({ 
  src, 
  poster, 
  className = '',
  autoPlay = false,
  controls = true,
  muted = false,
  loop = false,
  playsInline = false,
  preload,  // Allow override
  loading = 'lazy',
  onError,
  onLoadedMetadata,
  onTimeUpdate,
  onPlay,
  onPause,
  style,
  ...restProps  // Pass through any other video attributes
}) => {
  const { darkMode } = useContext(ThemeContext);
  const videoRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (!videoRef.current || !src) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            observer.disconnect();
          }
        });
      },
      { 
        rootMargin: '200px',  // Load 200px before entering viewport
        threshold: 0.01 
      }
    );

    observer.observe(videoRef.current);
    return () => observer.disconnect();
  }, [src]);

  // Determine optimal preload setting
  const getPreloadSetting = () => {
    if (preload) return preload;
    if (autoPlay) return 'metadata';
    return 'none';
  };

  return (
    <div ref={videoRef} className={`relative ${className}`} style={style}>
      {shouldLoad ? (
        <video
          src={src}
          poster={poster}
          controls={controls}
          autoPlay={autoPlay}
          muted={muted || autoPlay}  // Autoplay requires muted
          loop={loop}
          playsInline={playsInline}
          preload={getPreloadSetting()}
          loading={loading}
          onError={onError}
          onLoadedMetadata={onLoadedMetadata}
          onTimeUpdate={onTimeUpdate}
          onPlay={onPlay}
          onPause={onPause}
          {...restProps}
        />
      ) : (
        // Show poster image until video loads
        poster ? (
          <div 
            className="w-full h-full bg-cover bg-center"
            style={{ 
              backgroundImage: `url(${poster})`,
              minHeight: '200px'
            }}
          />
        ) : (
          // Fallback skeleton if no poster
          <div 
            className={`w-full h-full rounded animate-pulse ${
              darkMode ? 'bg-zinc-700' : 'bg-gray-200'
            }`}
            style={{ minHeight: '200px' }}
          />
        )
      )}
    </div>
  );
};

export default LazyVideo;
