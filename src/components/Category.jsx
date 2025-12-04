import React, { useContext, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchActiveCategories } from "../store/Slices/categorySlice";
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube, FaWhatsapp } from "react-icons/fa";
import { ThemeContext } from "./ThemeContext";
import { FaXTwitter } from "react-icons/fa6";
import { getProfile, selectCurrentUser } from "../store/Slices/authSlice";
import { updateUserStates, updateUserCities, fetchStates, fetchCitiesByState } from "../store/Slices/stateCity";
import axiosInstance from "../services/axiosConfig";
import { useState, useEffect as useAdEffect, useRef } from "react";
import { CategorySkeleton } from "./SkeletonLoaders";

const IMAGE_BASE_URL = (
  import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads"
).replace(/\/+$/, "");

export default function Category({ mobile }) {
  const { darkMode } = useContext(ThemeContext);
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const { categories, loading, error } = useSelector((state) => state.category);
  const stateList = useSelector((state) => state.location.states) || [];
  const cityList = useSelector((state) => state.location.cities) || [];
  const selectedStateIds = stateList.map((s) => String(s._id));

  // console.log("user data is => ", user);

  // Fetch categories and location lists once
  useEffect(() => {
    dispatch(getProfile());
    dispatch(fetchActiveCategories());
    dispatch(fetchStates({ page: 1, limit: 100 })); // Load all states
  }, [dispatch]);

  // Fetch cities when states are loaded
  useEffect(() => {
    if (selectedStateIds.length > 0) {
      dispatch(fetchCitiesByState({ stateIds: selectedStateIds, page: 1, limit: 100 }));
    }
  }, [dispatch, selectedStateIds.join(',')]); // Use string join to prevent array reference changes

  // Scroll to top when route changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  const getLinkClass = (path) => {
    // Special handling for different paths to ensure only one is active at a time
    let isActive = false;

    if (path === '/') {
      // Home path should only be active on exact match
      isActive = location.pathname === '/';
    } else if (path === 'local') {
      // Local path is active when pathname starts with /local
      isActive = location.pathname.startsWith('/local');
    } else {
      // Other paths use the original logic
      isActive = location.pathname === path || location.pathname.replace("/", "").includes(path);
    }

    return `flex items-center gap-1 sm:gap-3 max-sm:min-w-fit text-base cursor-pointer transition-colors duration-200 ${isActive
        ? "text-[#FF0009] font-semibold"
        : darkMode
          ? "text-white focus:ring-[#FF0009]"
          : "text-black hover:text-[#FF0009]"
      }`;
  };

  // Helper: build image URL for category (fallback to placeholder)
  const getImageUrl = (imgName) => {
    // placeholder served from IMAGE_BASE_URL or public root
    const placeholder = `${IMAGE_BASE_URL}/category-placeholder.png`;
    if (!imgName) return placeholder;
    // if already absolute, return as-is
    if (/^https?:\/\//i.test(imgName)) return imgName;
    // join base and filename without duplicate slashes
    return `${IMAGE_BASE_URL}/${String(imgName).replace(/^\/+/, "")}`;
  };

  const handelNavigation = (cat) => {
    // accept either a slug string or a category object; guard against undefined
    if (!cat) return "/";
    const slug = typeof cat === "string" ? cat : cat && cat.slug;
    if (!slug) return "/";
    if (String(slug).toLowerCase().includes("cricket")) {
      return `/sports/cricket`;
    }
    return `/${String(slug)}`;
  };

  // Special routing: if a category title equals these, map to the special routes.
  const getCategoryLink = (cat) => {
    if (!cat) return "/";
    const name = String(cat.name || "").trim();
    if (name === "टॉक शॉ") return "/talkshow";
    if (name === "मैगजीन") return "/e-paper/magzine";
    // default: always use /category/${cat.slug}
    return `/${cat.slug}`;
  };

  // Handler for बीकानेर click
  const handleStateCityClick = async (e) => {
    e.preventDefault();
    // Find the "बीकानेर" state by name (case-insensitive)
    const bikanerState = stateList.find(
      (s) => s?.name?.trim().toLowerCase() === "बीकानेर"
    );
    if (!bikanerState) {
      alert("बीकानेर राज्य नहीं मिला। कृपया पेज को रीफ्रेश करें।");
      return;
    }
    // Only select बीकानेर state, not all states
    await dispatch(updateUserStates({ stateIds: [bikanerState._id] }));
    localStorage.setItem("selectedStates", JSON.stringify([bikanerState._id]));
    // Fetch and store cities for बीकानेर
    const citiesRes = await dispatch(fetchCitiesByState({ stateIds: [bikanerState._id], page: 1, limit: 100 }));
    const cities = citiesRes?.payload?.cities || [];
    localStorage.setItem("selectedCities", JSON.stringify(cities.map(c => c._id)));
    // Navigate to state-only view using slug, fallback to "bikaner" if missing
    const stateSlug = bikanerState.slug || "bikaner";
    // Pass stateId in navigation state for downstream usage
    navigate(`/local/${stateSlug}`, { state: { stateId: bikanerState._id } });
  };

  // 📱 Mobile View
  if (mobile) {
    const stateCityDisabled = stateList.length === 0 || cityList.length === 0;
    return (
      <div className={`flex gap-4 no-scrollbar pl-[10px] md:pl-0 md:gap-2 pb-2 ${darkMode ? "bg-zinc-900" : "bg-[#FAFAFA]"} overflow-x-auto`}>
        <Link
          to={`/`}
          className={`${location.pathname === "/" ? "text-[#FF0009] font-semibold" : darkMode ? "text-white font-semibold text-sm" : "text-black font-medium text-sm"} flex md:pl-3 items-center gap-1 sm:gap-3 max-sm:min-w-fit text-base cursor-pointer transition-colors duration-200`}
        >
          <img
            src={"/top-news.a4108012.svg"}
            alt={"टॉप न्यूज़"}
            className="w-5 h-5 rounded-full object-cover"
          />
          <span>टॉप न्यूज़</span>
        </Link>

        {/* बीकानेर link */}
        <a
          href="#"
          onClick={handleStateCityClick}
          className={`${location.pathname.startsWith("/local") ? "text-[#FF0009] font-semibold" : darkMode ? "text-white font-semibold text-sm" : "text-black font-medium text-sm"} flex md:pl-3 items-center gap-1 sm:gap-3 max-sm:min-w-fit text-base cursor-pointer transition-colors duration-200${stateCityDisabled ? " opacity-50 pointer-events-none" : ""}`}
          aria-disabled={stateCityDisabled}
        >
          <img
            src={"/location.png"}
            alt={"बीकानेर"}
            className="w-5 h-5 rounded-full object-cover"
          />
          <span>बीकानेर</span>
        </a>

        {/* Dynamic categories */}
        {loading ? (
          <CategorySkeleton mobile />
        ) : error ? (
          <span className="flex items-center px-2 py-1 text-red-500 text-sm">{error}</span>
        ) : (
          categories
            .filter(cat => cat.name !== "global")
            .map((cat, idx) => {
              const linkPath = getCategoryLink(cat);
              const isActive = location.pathname === linkPath;
              return (
                <Link
                  to={linkPath}
                  key={cat._id || idx}
                  className={`flex items-center md:gap-3 gap-2 min-w-fit text-sm px-1 py-1 rounded-md transition-colors duration-150 ${isActive
                    ? "text-[#FF0009] font-semibold"
                    : darkMode
                      ? "text-white"
                      : "text-black"
                    }`}
                >
                  {/* left thumbnail */}
                  <img
                    src={getImageUrl(cat.image)}
                    alt={cat.name}
                    className="w-4 h-4 rounded-full object-cover"
                  />
                  <span className={`truncate ${darkMode ? "font-semibold" : "font-medium"}`}>{cat.name}</span>
                </Link>
              );
            })
        )}
      </div>
    );
  }

  // 💻 Desktop View
  const stateCityDisabled = stateList.length === 0 || cityList.length === 0;
  return (
    <div
      className={`sticky top-20 p-1 lg:p-2 flex flex-col gap-6  font-bold ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
        }`}
    >
      <Link to={`/`} className={getLinkClass(`/`)}>
        {/* left thumbnail */}
        <img
          src={"/top-news.a4108012.svg"}
          alt={"टॉप न्यूज़"}
          className="w-6 h-6 rounded-full  object-cover hover:text-[#FF0009]"
        />
        <span className="hover:text-[#FF0009]">टॉप न्यूज़</span>
      </Link>
      {/* बीकानेर link */}
      <a
        href="#"
        onClick={handleStateCityClick}
        className={getLinkClass(`local`) + (stateCityDisabled ? " opacity-50 pointer-events-none" : "")}
        aria-disabled={stateCityDisabled}
      >
        <img
          src={"/location.webp"}
          alt={"बीकानेर"}
          className="w-6 h-6 rounded-full  object-cover "
        />
        <span className="hover:text-[#FF0009]">बीकानेर</span>
      </a>
      {/* Dynamic categories */}
      {loading ? (
        <CategorySkeleton />
      ) : error ? (
        <span className="px-2 py-1 text-red-500 text-sm">{error}</span>
      ) : (
        categories
          .filter(cat => cat.name !== "global")
          .map((cat, idx) => (
            <Link
              to={getCategoryLink(cat)}
              key={cat._id || idx}
              className={getLinkClass(`/${cat.slug}`)}
            >
              {/* left thumbnail */}
              <img
                src={getImageUrl(cat.image)}
                alt={cat.name}
                className="w-6 h-6 rounded-full  object-cover hover:text-[#FF0009]"
              />
              <span>{cat.name}</span>
            </Link>
          ))
        )
      }

      {/* Download App & Social Links */}
      <div
        className={`mt-6 border-t hidden lg:flex flex-col justify-center items-center gap-4 ${darkMode ? "border-gray-700 text-white" : "border-gray-300 text-black"
          }`}
      >
        <p className="font-semibold text-center w-full text-xs">Download App from</p>
        <img src="/playstore.png" alt="Playstore" className="w-[12vw] h-auto" />
        <img src="/appstore.png" alt="Appstore" className="w-[12vw] h-auto" />
        <div className="flex flex-col gap-2 items-center">
          <p className="font-semibold text-xs">Follow us on</p>
          <div className="flex gap-2 text-2xl mt-1">
            <a href="https://www.facebook.com/lionexpress/" target="_blank" rel="noopener noreferrer" aria-label="Lion Express Facebook" className="bg-gray-200 hover:bg-[#FF0009] rounded-full p-2 transition-all text-gray-600 hover:text-white cursor-pointer">
              <FaFacebookF className="h-4 w-4" />
            </a>
            <a href="https://x.com/lionexpressnews" target="_blank" rel="noopener noreferrer" aria-label="Lion Express X" className="bg-gray-200 hover:bg-[#FF0009] rounded-full p-2 transition-all text-gray-600 hover:text-white cursor-pointer">
              <FaXTwitter className="h-4 w-4" />
            </a>
            <a href="https://www.instagram.com/lionexpressnews" target="_blank" rel="noopener noreferrer" aria-label="Lion Express Instagram" className="bg-gray-200 hover:bg-[#FF0009] rounded-full p-2 transition-all text-gray-600 hover:text-white cursor-pointer">
              <FaInstagram className="h-4 w-4" />
            </a>
            <a href="https://www.youtube.com/@lionexpressbmr" target="_blank" rel="noopener noreferrer" aria-label="Lion Express YouTube" className="bg-gray-200 hover:bg-[#FF0009] rounded-full p-2 transition-all text-gray-600 hover:text-white cursor-pointer">
              <FaYoutube className="h-4 w-4" />
            </a>
            <a href="https://whatsapp.com/channel/0029VacSN9nJ3jutdJXgs345" target="_blank" rel="noopener noreferrer" aria-label="Lion Express WhatsApp" className="bg-gray-200 hover:bg-[#FF0009] rounded-full p-2 transition-all text-gray-600 hover:text-white cursor-pointer">
              <FaWhatsapp className="h-4 w-4" />
            </a>
          </div>
        </div>
        {/* Sidebar Left Advertisement */}
        <SidebarLeftAd darkMode={darkMode} />
      </div>


    </div>
  );
}

// Add at the end of the file (outside the main component)
function SidebarLeftAd({ darkMode }) {
  const [ads, setAds] = useState([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const sentImpressions = useRef(new Set());

  useAdEffect(() => {
    const fetchAds = async () => {
      try {
        const res = await axiosInstance.get(
          "/advertisement?placementLocation=sidebarr&displayLocation=left&status=active"
        );
        const fetchedAds = res?.data?.data || [];
        // Shuffle ads for randomness
        const shuffled = fetchedAds.sort(() => Math.random() - 0.5);
        setAds(shuffled);
        setCurrentAdIndex(Math.floor(Math.random() * shuffled.length));
      } catch { }
      setLoading(false);
    };
    fetchAds();
  }, []);

  // Rotate ad every 15 seconds
  useAdEffect(() => {
    if (ads.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % ads.length);
    }, 15000);
    return () => clearInterval(interval);
  }, [ads.length]);

  // Impression API call for current ad
  useAdEffect(() => {
    if (!ads.length) return;
    const currentAd = ads[currentAdIndex];
    if (currentAd?._id && !sentImpressions.current.has(currentAd._id)) {
      sentImpressions.current.add(currentAd._id);
      axiosInstance.post(`/advertisement/${currentAd._id}/impression`).catch(() => { });
    }
  }, [ads, currentAdIndex]);

  if (loading) {
    return (
      <div className={`${darkMode ? "bg-zinc-900" : "bg-gray-200"} w-full h-fit max-h-[300px] flex items-center justify-center my-4`}>
        <div className="animate-spin h-6 w-6 border-b-2 border-[#FF0009] rounded-full"></div>
      </div>
    );
  }
  if (!ads.length) {
    return (
      <div className={`${darkMode ? "bg-zinc-900" : "bg-gray-200"} w-full h-fit max-h-[300px] flex items-center justify-center my-4`}>
        <img src="/add.jpeg" alt="Default Ad" className="h-full w-full object-contain" />
      </div>
    );
  }

  const ad = ads[currentAdIndex];
  const src =
    ad.media?.desktop ||
    ad.media?.main ||
    ad.media?.desktopImage ||
    ad.media?.tablet ||
    ad.media?.tabletImage ||
    ad.media?.mobile ||
    ad.media?.mobileLarge ||
    ad.media?.mobileSmall ||
    ad.media?.main ||
    ad.media ||
    ad.image ||
    ad.url ||
    ad.name ||
    null;

  const buildMediaUrl = (val) => {
    if (!val) return null;
    if (/^https?:\/\//i.test(val)) return val;
    return (
      (import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads").replace(/\/+$/, "") +
      "/" +
      String(val).replace(/^\/+/, "")
    );
  };

  const mediaSrc = typeof src === "string" ? buildMediaUrl(src) : src?.url ? src.url : src?.name ? buildMediaUrl(src.name) : null;
  const isVideo = mediaSrc?.endsWith(".mp4") || mediaSrc?.endsWith(".webm");

  const AdContent = () => (
    <div className="relative w-full h-fit rounded-lg overflow-hidden shadow border my-4">
      {/* <div className="relative w-full h-40 rounded-lg overflow-hidden shadow border my-4"> */}
      {/* Ad rotation indicators */}
      {ads.length > 1 && (
        <div className="absolute top-2 right-2 z-10 flex space-x-1">
          {ads.map((_, idx) => (
            <div
              key={idx}
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${idx === currentAdIndex ? "bg-white" : "bg-white/50"
                }`}
            />
          ))}
        </div>
      )}
      {isVideo ? (
        <video src={mediaSrc} className="h-full w-full object-contain" autoPlay muted loop playsInline />
      ) : (
        <img src={mediaSrc} alt={ad?.title || "Sidebar Left Advertisement"} className="h-full w-full object-contain" />
      )}
    </div>
  );

  if (ad?.destinationLink) {
    return (
      <a href={ad.destinationLink} target="_blank" rel="noreferrer noopener" className="block w-full h-fit my-4">
        <AdContent />
      </a>
    );
  }
  return <AdContent />;
}