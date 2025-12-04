import React, { useRef, useEffect, useState } from "react";

export default function Marquee({ topics, darkMode }) {
  const marqueeRef = useRef(null);
  const containerRef = useRef(null);
  const [contentWidth, setContentWidth] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (marqueeRef.current) {
      setContentWidth(marqueeRef.current.scrollWidth / 2);
    }
  }, [topics]);

  // Animation duration based on content width for faster speed
  const duration = contentWidth ? contentWidth / 80 : 10;

  const handleInteractionStart = () => {
    setIsPaused(true);
  };

  const handleInteractionEnd = () => {
    setIsPaused(false);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-x-auto overflow-y-hidden no-scrollbar"
      onMouseEnter={handleInteractionStart}
      onMouseLeave={handleInteractionEnd}
      onTouchStart={handleInteractionStart}
      onTouchEnd={handleInteractionEnd}
      onScroll={handleInteractionStart}
    >
      <div
        ref={marqueeRef}
        className="flex gap-2 whitespace-nowrap"
        style={{
          animation: `marquee ${duration}s linear infinite`,
          animationPlayState: isPaused ? "paused" : "running",
        }}
      >
        {[...topics, ...topics].map((topic, idx) => (
          <span
            key={idx}
            className={`inline-block text-xs font-semibold px-3 py-1 rounded-full hover:bg-[#FF0009] cursor-pointer ${
              darkMode ? "bg-gray-800 text-white" : "bg-gray-200 text-black"
            }`}
          >
            {topic}
          </span>
        ))}
      </div>
    </div>
  );
}
