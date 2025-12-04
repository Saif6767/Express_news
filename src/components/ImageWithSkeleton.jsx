import React, { useState } from "react";

const ImageWithSkeleton = ({ src, alt, className, darkMode, onError }) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const handleError = (e) => {
    setError(true);
    if (onError) {
      onError(e);
    } else {
      e.target.src = "https://placehold.co/400x300?text=Image+Error";
    }
  };

  return (
    <div className="relative">
      {!loaded && !error && (
        <div 
          className={`absolute inset-0 ${
            darkMode ? 'bg-zinc-800' : 'bg-gray-200'
          } rounded-md animate-pulse`} 
        />
      )}
      <img
        src={src}
        alt={alt}
        className={`${className} ${
          !loaded && !error ? 'opacity-0' : 'opacity-100'
        } transition-opacity duration-300`}
        onLoad={() => setLoaded(true)}
        onError={handleError}
      />
    </div>
  );
};

export default ImageWithSkeleton;
