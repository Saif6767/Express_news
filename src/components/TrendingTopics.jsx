import React, { useContext, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  fetchTrendingTopics,
  selectTrendingPagination,
  selectTrendingTopics,
} from "../store/Slices/trendingTopicsSlice";
import { ThemeContext } from "./ThemeContext";
import { ChevronLeft, ChevronRight } from "lucide-react";

function TrendingTopics({ category }) {
  const { darkMode } = useContext(ThemeContext);

  const dispatch = useDispatch();
  const topics = useSelector(selectTrendingTopics);
  const pagination = useSelector(selectTrendingPagination);
  const scrollRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const pathname = useLocation().pathname;
  let params = useParams();
  const CurrentTopic = params.topic;

  // If a category prop is provided (i.e. not the top-category view),
  // render only the breadcrumb (first) div and skip the 트렌드 / marquee UI.
  if (category) {
    return (
      <div>
        {pathname.split("/").filter(Boolean).length > 0 && (
          <div className="hidden md:flex text-xs mb-2 md:px-3 text-gray-500">
            {["Hindi News", ...pathname.split("/").filter(Boolean)].map(
              (segment, index, arr) => (
                <span className="cursor-pointer" key={index}>
                  <span className="text-gray-500 capitalize">{segment}</span>
                  {index < arr.length - 1 && (
                    <span className="mx-1 text-gray-400">/</span>
                  )}
                </span>
              )
            )}
          </div>
        )}
      </div>
    );
  }

  // derive displayed topics based on optional category filter
  // Behavior: if `category` is provided, only show topics that match the category.
  // If none match, show nothing (per requirement). If `category` is not provided,
  // show the full topics list.
  const displayedTopics = React.useMemo(() => {
    if (!category) return topics || [];
    const cat = String(category).toLowerCase();
    if (!topics || topics.length === 0) return [];

    const filtered = topics.filter((t) => {
      if (!t) return false;

      // check several possible fields that might indicate relation to category
      const candidates = [
        t.categorySlug,
        t.category,
        t.categories,
        t.relatedCategories,
        t.tags,
        t.slug,
        t.name,
      ];

      for (const c of candidates) {
        if (!c) continue;
        if (Array.isArray(c)) {
          for (const v of c) {
            if (String(v).toLowerCase().includes(cat)) return true;
          }
        } else if (String(c).toLowerCase().includes(cat)) {
          return true;
        }
      }

      return false;
    });

    // When a category is provided we DO NOT fallback to the full topics list.
    // Return only the filtered results (possibly empty) so the caller can hide the
    // trending UI when there are no category-specific topics.
    return filtered;
  }, [topics, category]);

  // If category is sports and there are no server/client-matched topics,
  // include a default sports trending topic so users see key sports events.
  const finalTopics = React.useMemo(() => {
    if (displayedTopics && displayedTopics.length > 0) return displayedTopics;

    if (!category) return displayedTopics;

    const cat = String(category).toLowerCase();
    if (cat === "sports" || cat === "sport" || cat === "खेल") {
      // ensure we don't duplicate if API already returned the same slug
      return [
        {
          name: "टी20 विश्व कप 2025",
          slug: "t20-world-cup-2025",
        },
      ];
    }

    return displayedTopics;
  }, [displayedTopics, category]);

  //console.log("CurrentTopic =====>", CurrentTopic);
  //console.log("pathname =====>", pathname);

  const navigate = useNavigate();

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: 200, // adjust scroll distance
        behavior: "smooth",
      });
    }
  };

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: -200, // adjust scroll distance
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;

    setShowLeftArrow(el.scrollLeft > 0);
    setShowRightArrow(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  };

  useEffect(() => {
    // request trending topics from server; include category when provided so backend can return category-specific trends
    dispatch(
      fetchTrendingTopics({
        page: pagination.page,
        limit: pagination.limit,
        category: category,
      })
    );
  }, [dispatch, pagination.page, pagination.limit, category]);

  // If a category filter is active and no topics matched, render nothing
  if (category && (!finalTopics || finalTopics.length === 0)) return null;
  return (
    <div>
      {pathname.split("/").filter(Boolean).length > 0 && (
        <div className="text-xs mb-2 md:px-3 text-gray-500">
          {["Hindi News", ...pathname.split("/").filter(Boolean)] // remove empty strings
            .map((segment, index, arr) => (
              <span className="cursor-pointer" key={index}>
                <span className="text-gray-500 capitalize">{segment}</span>
                {index < arr.length - 1 && (
                  <span className="mx-1 text-gray-400">/</span>
                )}
              </span>
            ))}
        </div>
      )}
      <div className="relative w-full flex font-bold  items-center">
        <span
          className={`flex mb-2  items-center text-[#FF0009] gap-1 pr-3 py-1 rounded-full  text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors duration-200 `}
        >
          ट्रेंड्स
          {showLeftArrow && (
            <ChevronLeft
              onClick={scrollLeft}
              size={20}
              className={darkMode ? "text-white" : "text-black sm:text-[14px]"}
            />
          )}
        </span>

        {/* marquee CSS (scoped) */}
        <style>{`
          .tt-marquee-container { overflow: hidden; width: 100%; }
          .tt-marquee-track { display: inline-flex; align-items: center; gap: 0.5rem; white-space: nowrap;
            will-change: transform;
          }
          @keyframes tt-marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); } /* we duplicate content so -50% moves one copy out */
          }
          /* small visual tweak: keep links inline and spaced */
          .tt-marquee-item { display: inline-flex; }
        `}</style>

        {/* Marquee: duplicate finalTopics for seamless loop.
            animation-duration scales with item count (min 12s). */}
        <div className="tt-marquee-container pr-10 mb-[6px]">
          <div
            className="tt-marquee-track"
            style={{
              // duration scales; tweak factor (2.5) if you want faster/slower
              animation: `tt-marquee ${Math.max(finalTopics.length * 7.5, 12)}s linear infinite`,
            }}
            aria-hidden="false"
          >
            {/* First copy */}
            {finalTopics.map((topic, idx) => (
              <div className="tt-marquee-item" key={`m1-${idx}`}>
                <Link to={`/topics/${topic?.slug}`}>
                  <span
                    className={`flex items-center gap-1 px-3 py-1 rounded-full border text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors duration-200 ${darkMode
                        ? "bg-zinc-800 border-gray-700 hover:bg-zinc-700"
                        : "border-gray-300 hover:bg-gray-200"
                      } ${topic.slug === CurrentTopic ? "text-[#FF0009] " : ""}`}
                  >
                    {topic.name}
                    {topics.includes(topic) && (
                      <ChevronRight
                        size={12}
                        className={darkMode ? "text-white" : "text-black sm:text-[14px]"}
                      />
                    )}
                  </span>
                </Link>
              </div>
            ))}

            {/* Duplicate copy for seamless loop */}
            {finalTopics.map((topic, idx) => (
              <div className="tt-marquee-item" key={`m2-${idx}`}>
                <Link to={`/topics/${topic?.slug}`}>
                  <span
                    className={`flex items-center gap-1 px-3 py-1 rounded-full border text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors duration-200 ${darkMode
                        ? "bg-zinc-800 border-gray-700 hover:bg-zinc-700"
                        : "border-gray-300 hover:bg-gray-200"
                      } ${topic.slug === CurrentTopic ? "text-[#FF0009] " : ""}`}
                  >
                    {topic.name}
                    {topics.includes(topic) && (
                      <ChevronRight
                        size={12}
                        className={darkMode ? "text-white" : "text-black sm:text-[14px]"}
                      />
                    )}
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {showRightArrow && (
          <div
            onClick={scrollRight}
            className={`absolute pb-2  -right-2 top-0  ${darkMode ? "bg-zinc-900" : "bg-white"
              } h-full w-fit md:px-2 flex justify-center items-center`}
          >
            <ChevronRight
              size={20}
              className={darkMode ? "text-white" : "text-black sm:text-[14px]"}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default TrendingTopics;
