import React, {
  useContext,
  memo,
  useCallback,
  useRef,
  useState,
  useEffect,
} from "react";
import { ThemeContext } from "./ThemeContext";
import {
  Facebook,
  Link2,
  PinIcon,
  Twitter,
  Share2,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { FaFacebookF, FaTwitter, FaWhatsapp } from "react-icons/fa";
import { IoLinkOutline } from "react-icons/io5";
import { FaXTwitter } from "react-icons/fa6";
import { getImageUrl, getFallbackUrl, getResponsiveSrcSet, getResponsiveSizes } from "../utils/cdnHelper";

const Image_BaseUrl = import.meta.env.VITE_CDN_URL;
// const Image_BaseUrl = import.meta.env.VITE_IMAGE_URL;
const Backend_BaseUrl = import.meta.env.VITE_BASE_URL;

// Skeleton Loading Component
export function ArticlesCardSkeleton() {
  const { darkMode } = useContext(ThemeContext);

  return (
    <>
      {/* Mobile View Skeleton */}
      <div className="md:hidden">
        <div
          className={`flex h-[128px] gap-3 pb-3 ${
            darkMode ? "bg-zinc-900" : "bg-white"
          }`}
        >
          {/* Left - Text Content Skeleton */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              {/* Title skeleton - 3 lines */}
              <div className="space-y-2">
                <div
                  className={`h-4 rounded animate-pulse ${
                    darkMode ? "bg-zinc-700" : "bg-gray-200"
                  }`}
                  style={{ width: "100%" }}
                ></div>
                <div
                  className={`h-4 rounded animate-pulse ${
                    darkMode ? "bg-zinc-700" : "bg-gray-200"
                  }`}
                  style={{ width: "95%" }}
                ></div>
                <div
                  className={`h-4 rounded animate-pulse ${
                    darkMode ? "bg-zinc-700" : "bg-gray-200"
                  }`}
                  style={{ width: "80%" }}
                ></div>
              </div>
            </div>

            {/* Bottom Section Skeleton */}
            <div className="flex items-center justify-between mt-2">
              <div
                className={`h-4 w-16 rounded animate-pulse ${
                  darkMode ? "bg-zinc-700" : "bg-gray-200"
                }`}
              ></div>
              <div
                className={`h-4 w-16 rounded animate-pulse ${
                  darkMode ? "bg-zinc-700" : "bg-gray-200"
                }`}
              ></div>
            </div>
          </div>

          {/* Right - Image Skeleton */}
          <div
            className={`w-28 h-20 flex-shrink-0 rounded animate-pulse ${
              darkMode ? "bg-zinc-700" : "bg-gray-200"
            }`}
          ></div>
        </div>

        <div
          className={`h-[1px] ${darkMode ? "bg-gray-700" : "bg-gray-200"}`}
        ></div>
      </div>

      {/* Desktop View Skeleton */}
      <div
        className={`h-fit hidden border-b md:block ${
          darkMode ? "border-zinc-700" : "border-gray-300"
        }`}
      >
        <div className="flex flex-col h-full md:flex-row items-start justify-between gap-4 pb-2">
          <div className="relative flex-1 h-full flex flex-col justify-between">
            <div>
              {/* Title skeleton */}
              <div className="space-y-2">
                <div
                  className={`h-5 lg:h-6 rounded animate-pulse ${
                    darkMode ? "bg-zinc-700" : "bg-gray-200"
                  }`}
                  style={{ width: "100%" }}
                ></div>
                <div
                  className={`h-5 lg:h-6 rounded animate-pulse ${
                    darkMode ? "bg-zinc-700" : "bg-gray-200"
                  }`}
                  style={{ width: "70%" }}
                ></div>
              </div>
            </div>

            <div className="flex justify-between items-center md:pb-2">
              {/* City/Category badges skeleton */}
              <div
                className={`h-8 w-24 rounded-full mt-4 animate-pulse ${
                  darkMode ? "bg-zinc-700" : "bg-gray-200"
                }`}
              ></div>
              <div
                className={`h-8 w-20 rounded-md mt-4 animate-pulse ${
                  darkMode ? "bg-zinc-700" : "bg-gray-200"
                }`}
              ></div>
            </div>
          </div>

          <div className="w-full md:h-full md:w-36 flex flex-col justify-between flex-shrink-0">
            {/* Image skeleton */}
            <div
              className={`w-full h-24 rounded-md border animate-pulse ${
                darkMode ? "bg-zinc-700 border-zinc-600" : "bg-gray-200 border-gray-300"
              }`}
            ></div>

            {/* Share buttons skeleton */}
            <div className="py-1 flex justify-evenly items-center w-full gap-1">
              <div
                className={`h-9 w-9 rounded-full animate-pulse ${
                  darkMode ? "bg-zinc-700" : "bg-gray-200"
                }`}
              ></div>
              <div
                className={`h-9 w-9 rounded-full animate-pulse ${
                  darkMode ? "bg-zinc-700" : "bg-gray-200"
                }`}
              ></div>
              <div
                className={`h-9 w-9 rounded-full animate-pulse ${
                  darkMode ? "bg-zinc-700" : "bg-gray-200"
                }`}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ArticlesCard({
  data,
  selectedCities = [],
  selectedStates = [],
  routeCategorySlug,
}) {
  const { darkMode } = useContext(ThemeContext);
  const navigate = useNavigate();
  const [showShareMenu, setShowShareMenu] = useState(false);

  // Pick correct category
  const cats = Array.isArray(data?.category) ? data.category : [];
  let categoryObj = null;
  if (routeCategorySlug) {
    categoryObj = cats.find((cat) => cat.slug === routeCategorySlug);
  }
  if (!categoryObj) {
    categoryObj =
      cats.find((cat) => cat.name !== "global" && cat.slug !== "no-category") ||
      cats[0];
  }
  const categoryColor = categoryObj?.color || "#f97316";
  const categorySlug = categoryObj?.slug || "top-news";
  const categoryName = categoryObj?.name || "टॉप न्यूज़";

  // Lazy-render image
  const imgRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);
  const [loadSrc, setLoadSrc] = useState(
    data?.coverImage ? getImageUrl(data.coverImage) : null
  );
  const [fallbackSrc] = useState(
    data?.coverImage ? getFallbackUrl(data.coverImage) : null
  );
  const idleHandle = useRef(null);

  useEffect(() => {
    const node = imgRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: "100px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const src = getImageUrl(data.coverImage);

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleHandle.current = window.requestIdleCallback(() => setLoadSrc(src), {
        timeout: 500,
      });
    } else {
      idleHandle.current = setTimeout(() => setLoadSrc(src), 120);
    }

    return () => {
      if (
        typeof window !== "undefined" &&
        "cancelIdleCallback" in window &&
        idleHandle.current
      ) {
        window.cancelIdleCallback(idleHandle.current);
      } else if (idleHandle.current) {
        clearTimeout(idleHandle.current);
      }
    };
  }, [isVisible, data?.coverImage]);

  const openArticleOrSelector = useCallback(() => {
    navigate(`/${categorySlug}/${data?.slug}`);
  }, [navigate, categorySlug, data?.slug]);

  const getShareUrl = () => {
    return  `${Backend_BaseUrl}/share/${categorySlug}/${data?.slug}`;
  };

  const handleShare = useCallback(
    (platform, e) => {
      e.stopPropagation();
      e.preventDefault();

      const fullUrl = getShareUrl();
      const text = data?.restHeading || data?.title || "";

      switch (platform) {
        case "facebook":
          openSharePopup(
            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
              fullUrl
            )}`,
            "fbshare",
            640,
            480
          );
          break;
        case "twitter":
          openSharePopup(
            `https://twitter.com/intent/tweet?url=${encodeURIComponent(
              fullUrl
            )}&text=${encodeURIComponent(text)}`,
            "xshare",
            640,
            420
          );
          break;
        case "whatsapp":
          window.open(
            `https://api.whatsapp.com/send?text=${encodeURIComponent(
              text + " " + fullUrl
            )}`,
            "_blank"
          );
          break;
        case "copy":
          copyLink(e);
          break;
      }
      setShowShareMenu(false);
    },
    [data?.slug, data?.restHeading, data?.title]
  );

  const copyLink = useCallback(
    async (e) => {
      e.stopPropagation();
      e.preventDefault();

      const fullUrl = getShareUrl();
      console.log("full url : ", fullUrl);

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(fullUrl)
          .then(() => alert("Link copied to clipboard!"))
          .catch(() => {
            try {
              const textarea = document.createElement("textarea");
              textarea.value = fullUrl;
              textarea.setAttribute("readonly", "");
              textarea.style.position = "absolute";
              textarea.style.left = "-9999px";
              document.body.appendChild(textarea);
              textarea.select();
              document.execCommand("copy");
              document.body.removeChild(textarea);
              alert("Link copied to clipboard!");
            } catch {
              window.prompt("Copy this link", fullUrl);
            }
          });
      } else {
        try {
          const textarea = document.createElement("textarea");
          textarea.value = fullUrl;
          textarea.setAttribute("readonly", "");
          textarea.style.position = "absolute";
          textarea.style.left = "-9999px";
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand("copy");
          document.body.removeChild(textarea);
          alert("Link copied to clipboard!");
        } catch {
          window.prompt("Copy this link", fullUrl);
        }
      }
    },
    [data?.slug]
  );

  const openFacebookShare = useCallback(
    (e) => {
      handleShare("facebook", e);
    },
    [handleShare]
  );

  const openXShare = useCallback(
    (e) => {
      handleShare("twitter", e);
    },
    [handleShare]
  );

  const openCityNews = useCallback(
    (e) => {
      e.stopPropagation();
      e.preventDefault();

      if (data?.city?._id && data?.city?.state?._id) {
        navigate(`/local/${data.city.state._id}/${data.city._id}`);
      }
    },
    [navigate, data?.city]
  );

  const openSharePopup = (url, name = "share", w = 600, h = 400) => {
    const dualScreenLeft =
      window.screenLeft !== undefined ? window.screenLeft : window.screenX;
    const dualScreenTop =
      window.screenTop !== undefined ? window.screenTop : window.screenY;

    const width =
      window.innerWidth || document.documentElement.clientWidth || screen.width;
    const height =
      window.innerHeight ||
      document.documentElement.clientHeight ||
      screen.height;

    const left = Math.max(0, (width - w) / 2 + dualScreenLeft);
    const top = Math.max(0, (height - h) / 2 + dualScreenTop);

    const specs = `scrollbars=yes, width=${w}, height=${h}, top=${top}, left=${left}`;
    const newWindow = window.open(url, name, specs);
    if (newWindow && newWindow.focus) newWindow.focus();
  };

  data.Live && console.log("article details ===> ", data);
  return (
    <>
      {/* Mobile View */}
      <div className="md:hidden">
        <div
          onClick={openArticleOrSelector}
          className={`flex h-[128px] gap-3 pb-3 cursor-pointer transition-colors duration-200 ${
            darkMode ? "hover:bg-zinc-800" : "hover:bg-gray-50"
          }`}
        >
          {/* Left - Text Content */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              {data?.pinToTop && (
                <PinIcon
                  className="inline-block absolute top-[-18px] left-0 -rotate-[24deg] h-4 w-4 mr-1 text-gray-500"
                  title="Pinned Article"
                />
              )}

              <h3 className="text-[17px] font-semibold line-clamp-3 leading-snug">
                {data?.Live && (
                  <span className="inline-flex items-center mr-1 align-middle">
                    <span className="relative flex items-center mr-1">
                      <span className="absolute inline-flex h-2.5 w-2.5 rounded-full bg-red-400 opacity-75 animate-ping" />
                      <span className="relative inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                    </span>
                    <span className="bg-red-600 text-white rounded-md px-1.5 py-0.5 text-[0.65rem] font-bold shadow align-middle">
                      LIVE
                    </span>
                  </span>
                )}

                {data?.breakingNews && (
                  <span className="inline-flex items-center mr-1 align-middle">
                    {/* <span className="relative flex items-center mr-1">
                      <span className="absolute inline-flex h-2.5 w-2.5 rounded-full bg-red-400 opacity-75 " />
                      <span className="relative inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                    </span> */}
                    <span className="bg-red-600 text-white rounded-md px-1.5 py-0.5 text-[0.65rem] font-bold shadow align-middle">
                      BREAKING
                    </span>
                  </span>
                )}

{data?.highlightedTag && (
                  <span className="inline-flex items-center mr-1 align-middle">
                    <span className="relative flex items-center mr-1">
                      <span className="absolute inline-flex h-2.5 w-2.5 rounded-full bg-red-400 opacity-75 animate-ping" />
                      <span className="relative inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                    </span>
                    <span className="bg-red-600 text-white rounded-md px-1.5 py-0.5 text-[0.65rem] font-bold shadow align-middle">
                      {data?.highlightedTag}
                    </span>
                  </span>
                )}

                {data?.coloredHeading && (
                  <span className="mr-1" style={{ color: categoryColor }}>
                    {data?.coloredHeading}:
                  </span>
                )}
                {data?.restHeading && (
                  <span className={darkMode ? "text-white" : "text-black"}>
                    {data?.restHeading}
                  </span>
                )}
              </h3>
            </div>

            {/* Bottom Section */}
            <div className="flex items-center justify-between mt-2">
              <button
                onClick={openCityNews}
                className="flex items-center gap-1 text-xs font-medium"
                style={{ color: categoryColor }}
              >
                <span>{data?.city?.name}</span>
                <ChevronRight size={14} />
              </button>

              <button
                onClick={(e) => handleShare("whatsapp", e)}
                className="flex items-center gap-1 text-green-600 text-xs"
              >
                <FaWhatsapp size={16} />
                <span>शेयर</span>
              </button>
            </div>
          </div>

          {/* Right - Image */}
          <div className="relative w-28 h-fit flex-shrink-0" ref={imgRef}>
            {/* <div className="relative w-28 h-20 flex-shrink-0" ref={imgRef}> */}
            <img
              src={loadSrc}
              srcSet={getResponsiveSrcSet(data?.coverImage, [256, 512], 85)}
              sizes={getResponsiveSizes('thumbnail')}
              alt={data?.title || data?.restHeading || "article image"}
              className="w-full h-full object-contain rounded"
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              width={128}
              height={80}
              onError={(e) => {
                if (fallbackSrc && e.target.src !== fallbackSrc) {
                  console.warn('CDN failed, using fallback for:', data?.coverImage);
                  e.target.src = fallbackSrc;
                }
              }}
            />
          </div>
        </div>

        <div
          className={`h-[1px] ${darkMode ? "bg-gray-700" : "bg-gray-200"}`}
        ></div>
      </div>

      {/* Desktop View */}
      <div
        className={`h-fit hidden border-b md:block mt-4 ${
          darkMode ? "border-zinc-700" : "border-gray-300"
        }`}
      >
        <div
          onClick={openArticleOrSelector}
          className={`flex flex-col h-ful mt-2 md:flex-row items-start justify-between gap-4 cursor-pointer pb-2`}
        >
          <div className="relative flex-1 h-full flex flex-col justify-between">
            <div>
              {data?.pinToTop && (
                <PinIcon
                  className="inline-block absolute top-[-14px] left-0 -rotate-[24deg] h-4 w-4 mr-2 text-gray-500"
                  title="Pinned Article"
                />
              )}

              <div className="text-md lg:text-xl font-semibold leading-snug">
                {data?.Live && (
                  <span className="inline-flex items-center mr-1 align-middle">
                    <span className="relative flex items-center mr-1">
                      <span className="absolute inline-flex h-2.5 w-2.5 rounded-full bg-red-400 opacity-75 animate-ping" />
                      <span className="relative inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                    </span>
                    <span className="bg-red-600 text-white rounded-md px-1.5 py-0.5 text-[0.7rem] md:text-[0.9rem] lg:text-[1.1rem] font-bold shadow align-middle">
                      LIVE
                    </span>
                  </span>
                )}

                {data?.breakingNews && (
                  <span className="inline-flex items-center mr-1 align-middle">
                    {/* <span className="relative flex items-center mr-1">
                      <span className="absolute inline-flex h-2.5 w-2.5 rounded-full bg-red-400 opacity-75 " />
                      <span className="relative inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                    </span> */}
                    <span className="bg-red-600 text-white rounded-md px-1.5 py-0.5 text-[0.7rem] md:text-[0.9rem] lg:text-[1.1rem] font-bold shadow align-middle">
                      BREAKING
                    </span>
                  </span>
                )}

                {data?.highlightedTag && (
                  <span className="inline-flex items-center mr-1 align-middle">
                    {/* <span className="relative flex items-center mr-1">
                      <span className="absolute inline-flex h-2.5 w-2.5 rounded-full bg-red-400 opacity-75 " />
                      <span className="relative inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                    </span> */}
                    <span className="bg-red-600 text-white rounded-md px-1.5 py-0.5 text-[0.7rem] md:text-[0.9rem] lg:text-[1.1rem] font-bold shadow align-middle">
                      {data?.highlightedTag}
                    </span>
                  </span>
                )}
                {data?.coloredHeading && (
                  <span className="mr-2" style={{ color: categoryColor }}>
                    {data?.coloredHeading}:
                  </span>
                )}
                {data?.restHeading && (
                  <span className={darkMode ? "text-white" : "text-black"}>
                    {data.restHeading}
                  </span>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center md:pb-2">
              {data?.city?.name &&
                String(data.city.name).toLowerCase() !== "global" && (
                  <p
                    className={`flex items-center gap-1 text-sm font-medium mt-4 w-fit text-xs px-3 py-1.5 rounded-full shadow-sm transition-all duration-200 cursor-pointer hover:scale-105 ${
                      darkMode
                        ? "bg-zinc-800 text-gray-300 hover:bg-zinc-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                    style={{
                      backgroundColor: darkMode
                        ? "#27272a"
                        : `${categoryColor}20`,
                      color: darkMode ? "#d1d5db" : categoryColor,
                    }}
                    onClick={openCityNews}
                    title={`${data?.city?.name} की सभी खबरें देखें`}
                  >
                    {data?.city?.name}
                    <span className="text-gray-400 ml-1">›</span>
                  </p>
                )}

              {categoryName &&
                String(categoryName).toLowerCase() !== "global" && (
                  <p
                    className={`text-sm font-medium py-1 w-fit rounded-md px-2 mt-4 !text-black ${
                      darkMode
                        ? "!bg-zinc-800 !text-gray-300"
                        : "!bg-gray-100 !text-gray-600"
                    }`}
                    style={{
                      backgroundColor: darkMode
                        ? "#27272a"
                        : `${categoryColor}20`,
                      color: darkMode ? "#d1d5db" : categoryColor,
                    }}
                  >
                    {categoryName}
                  </p>
                )}
            </div>
          </div>

          <div
            className="w-full md:h-full md:w-36 flex flex-col justify-between flex-shrink-0"
            ref={imgRef}
          >
            {isVisible ? (
              <img
                src={loadSrc}
                srcSet={getResponsiveSrcSet(data?.coverImage, [256, 356, 512], 85)}
                sizes={getResponsiveSizes('thumbnail')}
                alt={data?.title || data?.restHeading || "article image"}
                className="w-full h-fit max-h-24 object-contain rounded-md border"
                loading="lazy"
                decoding="async"
                fetchPriority="low"
                width={144}
                height={96}
                onError={(e) => {
                  if (fallbackSrc && e.target.src !== fallbackSrc) {
                    console.warn('CDN failed, using fallback for:', data?.coverImage);
                    e.target.src = fallbackSrc;
                  }
                }}
              />
            ) : (
              <div className="w-full h-24 bg-gray-100 rounded-md border" />
            )}

            <div className="py-1 flex justify-evenly items-center w-full gap-1">
              <div
                onClick={openFacebookShare}
                className="hover:bg-[#4eb2da] rounded-full p-2 transition-all text-slate-600 hover:text-white cursor-pointer"
                title="Share on Facebook"
              >
                <FaFacebookF className="h-5 w-5" />
              </div>
              <div
                onClick={openXShare}
                className="hover:bg-[#4eb2da] rounded-full p-2 transition-all text-slate-600 hover:text-white cursor-pointer"
                title="Share on X"
              >
                <FaXTwitter className="h-5 w-5" />
              </div>
              <div
                onClick={copyLink}
                className="hover:bg-black rounded-full p-2 transition-all text-slate-600 hover:text-white cursor-pointer"
                title="Copy link"
              >
                <IoLinkOutline className="h-5 w-5 -rotate-45" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default memo(ArticlesCard, (prev, next) => {
  return prev?.data?.slug === next?.data?.slug;
});
