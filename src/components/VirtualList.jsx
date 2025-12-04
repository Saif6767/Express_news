import React, { useRef, useState, useEffect, useCallback } from "react";

// Simple virtual list component
// Props:
// - items: array
// - itemHeight: number (px)
// - renderItem: (item, index) => ReactNode
// - overscan: number
// - height: CSS height for the scroll container (string, e.g. '60vh' or '400px')
export default function VirtualList({
  items = [],
  itemHeight = 120,
  renderItem,
  overscan = 5,
  height = "60vh",
  topArticle,
}) {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);

  const onScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    node.addEventListener("scroll", onScroll, { passive: true });
    return () => node.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  const total = items.length;
  const containerHeight = typeof height === "number" ? `${height}px` : height;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount =
    Math.ceil((parseInt(containerHeight) || 600) / itemHeight) + overscan * 2;
  const endIndex = Math.min(total - 1, startIndex + visibleCount);

  const offsetTop = startIndex * itemHeight;

  console.log("items ====> ", items);
  console.log("top articles ====> ", topArticle);

  return (
    <div
      ref={containerRef}
      className="virtual-list"
      style={{
        height: "fit-content",
        overflowY: "visible",
      }}
    >
      <div style={{ height: "fit-content", position: "relative" }}>
        {items.map((item, i) => {
          if (item._id === topArticle?._id) {
            return null;
          }
          return (
            <div
              key={item?.slug || item?._id || item?.id || i}
              style={{ height: "auto" }}
            >
              {renderItem(item, i)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
