import React, { useContext, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  fetchTrendingTopics,
  selectTrendingPagination,
  selectTrendingTopics,
} from "../store/Slices/trendingTopicsSlice";
import { ThemeContext } from "./ThemeContext";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { selectCurrentUser } from "../store/Slices/authSlice";

function StateAndCity() {
  const { darkMode } = useContext(ThemeContext);
  const useris = useSelector((state) => state.user);

  const dispatch = useDispatch();
  const pagination = useSelector(selectTrendingPagination);
  const desktopScrollRef = useRef(null);
  const mobileScrollRef = useRef(null);
  const activeTabRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const pathname = useLocation().pathname;
  const currentUser = useSelector(selectCurrentUser) || {};
  const { selectedCities = [], selectedStates = [] } = currentUser;
  let params = useParams();
  const SelectedCity = params.city;
  const SelectedState = params.state;

  //console.log("Current user is =====> ", useris);

  //console.log("pathname =====>", pathname);

  const navigate = useNavigate();

  const scrollRight = () => {
    if (desktopScrollRef.current) {
      desktopScrollRef.current.scrollBy({
        left: 200,
        behavior: "smooth",
      });
    }
  };

  const scrollLeft = () => {
    if (desktopScrollRef.current) {
      desktopScrollRef.current.scrollBy({
        left: -200,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    const el = desktopScrollRef.current;
    if (!el) return;

    setShowLeftArrow(el.scrollLeft > 10);
    setShowRightArrow(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  };

  // Check scroll arrows on mount and when content changes
  useEffect(() => {
    const checkScrollArrows = () => {
      const el = desktopScrollRef.current;
      if (!el) return;

      setShowLeftArrow(el.scrollLeft > 10);
      setShowRightArrow(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
    };

    // Check immediately
    setTimeout(checkScrollArrows, 100);

    // Add resize observer to check when content changes
    const resizeObserver = new ResizeObserver(checkScrollArrows);
    if (desktopScrollRef.current) {
      resizeObserver.observe(desktopScrollRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [selectedCities, selectedStates]);

  // Scroll active tab into view on mount or when selected city changes
  useEffect(() => {
    if (activeTabRef.current) {
      // Delay to ensure DOM is fully rendered
      setTimeout(() => {
        activeTabRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      }, 150);
    }
  }, [SelectedCity]);

  useEffect(() => {
    dispatch(
      fetchTrendingTopics({ page: pagination.page, limit: pagination.limit })
    );
  }, [dispatch, pagination.page, pagination.limit]);

  // Determine if we are showing only state news (initially from बीकानेर click)
  const isStateOnlyView = SelectedState && !SelectedCity;

  // Filter out cities named "other" or "others" (case-insensitive)
  const filterValidCities = (cities) =>
    cities.filter(
      (city) =>
        city?.name &&
        !["other", "others"].includes(city.name.trim().toLowerCase())
    );

  // Declare allCities only once
  const allCities = useSelector((state) => state.location.cities) || [];
  // Find state object by slug, fallback to "bikaner" if not found
  let selectedStateObj = selectedStates.find((state) => state.slug === SelectedState);
  if (!selectedStateObj && selectedStates.length > 0) {
    selectedStateObj = selectedStates.find(
      (state) => state.slug === "bikaner" || state.name?.trim().toLowerCase() === "बीकानेर"
    );
  }

  // Get cities for the selected state
  const stateCities =
    selectedStateObj
      ? filterValidCities(
          selectedStateObj.cities ||
          allCities.filter((city) => city.state?._id === selectedStateObj._id)
        )
      : filterValidCities(selectedCities);

  const cityTabs = stateCities.map((city) => ({
    ...city,
    type: "city",
    link: `/local/${selectedStateObj?.slug || "bikaner"}/${city?.slug}`,
    isActive: city.slug === SelectedCity,
  }));

  // Handle click on city/state item
  const handleItemClick = (item) => {
    navigate(item.link);
  };

  // Get current city and state names for breadcrumb
  const getCurrentStateName = () => {
    if (SelectedState) {
      const currentState = selectedStates.find(
        (state) => state.slug === SelectedState
      );
      return currentState?.name || "बीकानेर";
    }
    return "";
  };

  const getCurrentCityName = () => {
    if (SelectedCity) {
      const currentCity =
        stateCities.find((city) => city.slug === SelectedCity) ||
        selectedCities.find((city) => city.slug === SelectedCity);
      return currentCity?.name || "शहर";
    }
    return "";
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="text-xs hidden md:flex mb-2 px-3 text-gray-500">
        <span className="text-gray-500">हिन्दी</span>
        {getCurrentStateName() && (
          <>
            <span className="mx-1 text-gray-400">/</span>
            <span className="text-gray-500">{getCurrentStateName()}</span>
          </>
        )}
        {getCurrentCityName() && (
          <>
            <span className="mx-1 text-gray-400">/</span>
            <span className="text-gray-500">{getCurrentCityName()}</span>
          </>
        )}
      </div>

      {/* Desktop slider */}
      <div className="relative w-full hidden md:block">
        <div className="flex items-center justify-between mb-2 px-3">
          <h2 className="text-xl font-bold">
            {getCurrentCityName() || getCurrentStateName() || ""}
          </h2>
          {/* <div
            onClick={() => navigate("/select-state-city")}
            className={`px-4 py-1 cursor-pointer rounded-full text-sm font-medium transition-colors ${
              darkMode
                ? "bg-zinc-800 text-white hover:bg-zinc-700"
                : "bg-gray-200 text-black hover:bg-gray-300"
            }`}
          >
            शहर बदलें
          </div> */}
        </div>
        {/* Always show all cities for the selected state */}
        {stateCities.length > 0 && (
          <div className="flex items-center">
            <button
              onClick={scrollLeft}
              className={`flex-shrink-0 w-8 h-8 flex items-center justify-center z-10 ${darkMode ? "text-white" : "text-gray-700"
                }`}
            >
              <ChevronLeft size={24} />
            </button>
            <div
              ref={desktopScrollRef}
              onScroll={handleScroll}
              className="flex gap-6 overflow-auto scrollbar-hide px-3 flex-1 "
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                WebkitScrollbar: { display: "none" },
              }}
            >
              {cityTabs.map((item, idx) => (
                <button
                  key={`${item.type}-${item._id}`}
                  ref={item.isActive ? activeTabRef : null}
                  onClick={() => handleItemClick(item)}
                  className={`relative hover:text-[#FF0009] h-5 text-base text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors duration-200 ${item.isActive
                      ? "text-[#FF0009]" // Active text color is now red
                      : darkMode
                        ? "text-gray-400"
                        : "text-gray-600"
                    }`}
                >
                  {item.name}
                  {/* {item.isActive && (
                    <div
                      className={`absolute -bottom-[5px] left-0 right-0 h-[2px] ${darkMode ? "bg-white" : "bg-black"
                        }`}
                    />
                  )} */}
                </button>
              ))}
            </div>
            <button
              onClick={scrollRight}
              className={`flex-shrink-0 w-8 h-8 flex items-center justify-center z-10 ${darkMode ? "text-white" : "text-gray-700"
                }`}
            >
              <ChevronRight size={24} />
            </button>
          </div>
        )}
      </div>

      {/* Mobile slider - Fixed at bottom */}
      <div className={`md:hidden fixed bottom-12 left-0 right-0 z-40 px-3 py-2 pb-5 border-t ${darkMode
          ? "bg-zinc-900 border-zinc-800"
          : "bg-white border-gray-200"
        }`}>
        {stateCities.length > 0 && (
          <div className="flex items-center gap-2">
            <div
              ref={mobileScrollRef}
              className="flex gap-2 overflow-x-auto scrollbar-hide flex-1"
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
              }}
            >
              {cityTabs.map((item, idx) => (
                <button
                  key={`mobile-${item.type}-${item._id}`}
                  onClick={() => handleItemClick(item)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 flex-shrink-0 ${item.isActive
                      ? "bg-[#FF0009] text-white"
                      : darkMode
                        ? "bg-zinc-800 text-gray-300 hover:bg-zinc-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}

export default StateAndCity;