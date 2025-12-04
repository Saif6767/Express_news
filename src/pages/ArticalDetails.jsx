import React, {
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import Navbar from "../components/Navbar";
import Banner from "../components/Banner";
import Category from "../components/Category";
import MainNewsSection from "../components/MainNewsSection";
import FeedbackButton from "../components/FeedbackButton ";
import RightPanel from "../components/RightPanel";
import Footer from "../components/Footer";
import { ThemeContext } from "../components/ThemeContext";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../services/axiosConfig";

import {
  fetchTrendingTopics,
  selectTrendingPagination,
} from "../store/Slices/trendingTopicsSlice";
import {
  fetchArticles,
  getArticleDetails,
  getRecommendedArticles,
  selectArticles,
  selectRecommendedArticles,
} from "../store/Slices/articleSlice";
import { Play } from "lucide-react";
import TrendingTopics from "../components/TrendingTopics";
import ArticlesCard from "../components/ArticlesCard";
import { FaFacebookF, FaTwitter } from "react-icons/fa";
import { IoLinkOutline } from "react-icons/io5";
import Advertisement from "../components/Advertisement";
import {
  FaInstagram,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import TwitterEmbed from "../components/TwitterEmbed";
import { Helmet } from "react-helmet";
import { ArticleDetailSkeleton } from "../components/SkeletonLoaders";

const trendingTopics = [
  "ट्रेंडिंग",
  "RSS के 100 साल",
  "Women's World Cup",
  "देश",
  "मानसून अपडेट",
];
const Image_BaseUrl = (
  import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads"
).replace(/\/+$/, "");

// Helper to build full image URL
const buildImageUrl = (val) => {
  if (!val) return `${Image_BaseUrl}/category-placeholder.png`;
  if (/^https?:\/\//i.test(val)) return val;
  return `${Image_BaseUrl}/${String(val).replace(/^\/+/, "")}`;
};

// Decode HTML entities using a textarea element (works in browser)
const decodeHtmlEntities = (input = "") => {
  try {
    if (typeof document === "undefined") return String(input);
    const txt = document.createElement("textarea");
    txt.innerHTML = String(input);
    return txt.value;
  } catch {
    // fallback basic replacements
    return String(input)
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }
};

// Normalize HTML content coming from backend:
// - decode HTML entities (handles &lt;br&gt; and double-escaped variants)
// - normalize <br> variants to <br/>
// - convert plain newlines to <br/>
const normalizeHtmlContent = (html = "") => {
  if (!html) return "";
  let s = String(html);
  // Repeatedly decode entities until stable (handles double-escaped content)
  let prev;
  do {
    prev = s;
    s = decodeHtmlEntities(s);
  } while (s !== prev && /&[#A-Za-z0-9]+;/.test(s));

  // Normalize br tags to a consistent form
  s = s.replace(/<br\s*\/?\s*>/gi, "<br/>");
  // Convert plain newlines to br
  s = s.replace(/\r\n|\r|\n/g, "<br/>");
  return s;
};

// Strip HTML tags to plain text (used for excerpts). Preserves line breaks.
const stripHtml = (html = "") => {
  let s = String(html);
  s = decodeHtmlEntities(s);
  // Convert br to newline so we preserve breaks in plain text
  s = s.replace(/<br\s*\/?\s*>/gi, "\n");
  // Remove remaining tags
  s = s.replace(/<[^>]+>/g, "");
  return s;
};

// VideoPlayer component without autoplay
const VideoPlayer = ({ src, poster, caption }) => {
  return (
    <div className="my-4">
      <video
        src={src}
        controls
        loop
        controlsList="nodownload"
        onContextMenu={(e) => e.preventDefault()}
        playsInline
        className="w-full object-cover rounded-lg"
        poster={poster}
        preload="auto"
      >
        Your browser does not support the video tag.
      </video>
      {caption ? (
        <p className="text-sm text-gray-500 text-center mt-1">{caption}</p>
      ) : null}
    </div>
  );
};

// Render Editor.js blocks to JSX (supports paragraph, header, image, list)
const renderEditorBlocks = (blocks = []) =>
  blocks.map((block, idx) => {
    const t = block.type;
    const d = block.data || {};

    if (t === "paragraph") {
      return (
        <p
          key={idx}
          className="mb-4 leading-relaxed"
          dangerouslySetInnerHTML={{
            __html: normalizeHtmlContent(d.text || ""),
          }}
        />
      );
    }

    if (t === "header") {
      const level = d.level || 3;
      const Tag = `h${Math.min(Math.max(level, 1), 6)}`;
      return (
        <Tag
          key={idx}
          className="font-semibold my-3"
          dangerouslySetInnerHTML={{
            __html: normalizeHtmlContent(d.text || ""),
          }}
        />
      );
    }

    // Editor.js list block: { type: 'list', data: { style: 'ordered'|'unordered', items: [...] } }
    if (t === "list" || t === "lists") {
      const style = (d.style || "unordered").toLowerCase();
      const ListTag = style === "ordered" ? "ol" : "ul";
      const listClass =
        style === "ordered" ? "list-decimal ml-6 mb-4" : "list-disc ml-6 mb-4";
      return (
        <ListTag key={idx} className={listClass}>
          {(Array.isArray(d.items) ? d.items : []).map((item, i) => (
            <li
              key={i}
              className="leading-relaxed"
              dangerouslySetInnerHTML={{
                __html: normalizeHtmlContent(item.content || ""),
              }}
            />
          ))}
        </ListTag>
      );
    }

    if (t === "image") {
      const file = d.file || {};
      const src = file.url || (file.name ? buildImageUrl(file.name) : null);
      return src ? (
        <div key={idx} className="my-4">
          <img
            src={src}
            alt={d.caption || ""}
            className="w-full object-cover"
          />
          {d.caption ? (
            <p 
              className="text-sm text-gray-500 text-center mt-1"
              dangerouslySetInnerHTML={{
                __html: normalizeHtmlContent(d.caption)
              }}
            />
          ) : null}
        </div>
      ) : null;
    }

    // Quote block (Editor.js Quote tool)
    if (t === "quote") {
      return (
        <blockquote key={idx} className=" pl-4 my-6 text-center">
          <div
            className="text-lg md:text-2xl md:max-w-[80%] mx-auto font-bold leading-tighter !text-[#FF0009] dark:text-gray-100"
            dangerouslySetInnerHTML={{
              __html: `"${normalizeHtmlContent(d.text || "")}"`,
            }}
          />
          {d.caption && (
            <cite className="block text-xs md:text-sm text-gray-500 dark:text-gray-400 !italic font-normal">
              — {normalizeHtmlContent(d.caption)}
            </cite>
          )}
        </blockquote>
      );
    }

    // Twitter embed block
    if (t === "twitter") {
      const twitterUrl = d.data?.url || d.url;
      return twitterUrl ? <TwitterEmbed key={idx} url={twitterUrl} /> : null;
    }

    // Video block
    if (t === "video") {
      const videoUrl = d.url || (d.name ? buildImageUrl(d.name) : null);
      const gifPath = d.gifPath ? buildImageUrl(d.gifPath) : null;
      return videoUrl ? (
        <VideoPlayer
          key={idx}
          src={videoUrl}
          poster={gifPath || undefined}
          caption={d.caption}
        />
      ) : null;
    }

    return null;
  });

const renderLiveBlocks = (blocks = []) =>
  (blocks?.Livecontent?.blocks || []).map((block, idx) => {
    //console.log("live contenet blog ===> ", block);
    const t = block.type;
    const d = block.data || {};

    if (t === "paragraph") {
      return (
        <p
          key={idx}
          className="mb-4 leading-relaxed"
          dangerouslySetInnerHTML={{
            __html: normalizeHtmlContent(d.text || ""),
          }}
        />
      );
    }

    if (t === "header") {
      const level = d.level || 3;
      const Tag = `h${Math.min(Math.max(level, 1), 6)}`;
      return (
        <Tag
          key={idx}
          className="font-semibold my-3"
          dangerouslySetInnerHTML={{
            __html: normalizeHtmlContent(d.text || ""),
          }}
        />
      );
    }

    if (t === "list" || t === "lists") {
      const style = (d.style || "unordered").toLowerCase();
      const ListTag = style === "ordered" ? "ol" : "ul";
      const listClass =
        style === "ordered" ? "list-decimal ml-6 mb-4" : "list-disc ml-6 mb-4";
      return (
        <ListTag key={idx} className={listClass}>
          {(Array.isArray(d.items) ? d.items : []).map((item, i) => (
            <li
              key={i}
              className="leading-relaxed"
              dangerouslySetInnerHTML={{
                __html: normalizeHtmlContent(item || ""),
              }}
            />
          ))}
        </ListTag>
      );
    }

    if (t === "image") {
      const file = d.file || {};
      const src = file.url || (file.name ? buildImageUrl(file.name) : null);
      return src ? (
        <div key={idx} className="my-4">
          <img
            src={src}
            alt={d.caption || ""}
            className="w-full object-cover"
          />
          {d.caption ? (
            <p 
              className="text-sm text-gray-500 text-center mt-1"
              dangerouslySetInnerHTML={{
                __html: normalizeHtmlContent(d.caption)
              }}
            />
          ) : null}
        </div>
      ) : null;
    }

    if (t === "quote") {
      return (
        <blockquote
          key={idx}
          className="border-l-4 pl-4 my-6 border-gray-300 dark:border-gray-600"
        >
          <div
            className="text-lg md:text-xl italic font-normal text-gray-900 dark:text-gray-100 leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: `"${normalizeHtmlContent(d.text || "")}"`,
            }}
          />
          {d.caption ? (
            <cite className="block mt-3 text-xs md:text-sm text-gray-500 dark:text-gray-400 not-italic font-normal">
              {normalizeHtmlContent(d.caption)}
            </cite>
          ) : null}
        </blockquote>
      );
    }

    // Video block (for live content)
    if (t === "video") {
      const videoUrl = d.url || (d.name ? buildImageUrl(d.name) : null);
      const gifPath = d.gifPath ? buildImageUrl(d.gifPath) : null;
      return videoUrl ? (
        <VideoPlayer
          key={idx}
          src={videoUrl}
          poster={gifPath || undefined}
          caption={d.caption}
        />
      ) : null;
    }

    return null;
  });

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleString("hi-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
  });
};

const sentImpressions = new Set(); // Track sent impressions per page load

const sendImpression = (adId) => {
  if (!adId || sentImpressions.has(adId)) {
    //console?.log("Impression already sent or invalid adId:", adId);
  }

  sentImpressions.add(adId);
  //console.log("Calling impression API for article-detail ad:", adId); // <-- Add this line
  axiosInstance.post(`/advertisement/${adId}/impression`).catch(() => {});
};

const fetchCityAds = async (cityId) => {
  if (!cityId) return [];
  try {
    const res = await axiosInstance.get(
      `/advertisement/city/${cityId}/placement/article-detail`
    );
    return Array.isArray(res.data?.data) ? res.data.data : [];
  } catch {
    return [];
  }
};
const Backend_BaseUrl = import.meta.env.VITE_BASE_URL;

const ArticleDetail = () => {
  const { darkMode } = useContext(ThemeContext);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoModalSrc, setVideoModalSrc] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const articleId = params.id;
  const routeCategorySlug = params.category; // <-- get category from route

  // Add authentication state - you'll need to adapt this to your auth system
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const pagination = useSelector(selectTrendingPagination);
  const articles = useSelector(selectArticles);
  const recommendedArticles = useSelector(selectRecommendedArticles);
  const [data, setData] = useState(null);
  const [topArticle, setTopArticle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Zoom/pinch state for article content (mobile)
  const contentRef = useRef(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const isPinchingRef = useRef(false);
  const pinchStartDist = useRef(0);
  const pinchStartZoom = useRef(1);
  const MIN_ZOOM = 1;
  const MAX_ZOOM = 3;
  const getTouchDistance = (t1, t2) => {
    const dx = t2.clientX - t1.clientX;
    const dy = t2.clientY - t1.clientY;
    return Math.hypot(dx, dy);
  };

  const handleContentTouchStart = (e) => {
    if (e.touches && e.touches.length === 2) {
      isPinchingRef.current = true;
      pinchStartDist.current = getTouchDistance(e.touches[0], e.touches[1]);
      pinchStartZoom.current = zoomLevel;
      // prevent native browser pinch zoom while we handle it
      e.preventDefault();
    }
  };

  const handleContentTouchMove = (e) => {
    if (isPinchingRef.current && e.touches && e.touches.length === 2) {
      const curDist = getTouchDistance(e.touches[0], e.touches[1]);
      const scale = curDist / (pinchStartDist.current || curDist || 1);
      const newZoom = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, pinchStartZoom.current * scale)
      );
      setZoomLevel(newZoom);
      e.preventDefault();
    }
  };

  const handleContentTouchEnd = (e) => {
    if (isPinchingRef.current) {
      // when fewer than 2 touches remain, stop pinching
      if (!e.touches || e.touches.length < 2) {
        isPinchingRef.current = false;
      }
      e.preventDefault();
    }
  };

  // Add state for category-based recommendations
  const [categoryRecommendations, setCategoryRecommendations] = useState([]);
  const [cityAds, setCityAds] = useState({
    top: [],
    middle: [],
    bottom: [],
  });
  const [cityAdIndexes, setCityAdIndexes] = useState({
    top: 0,
    middle: 0,
    bottom: 0,
  });

  // Share / copy handlers (mirrors implementation in ArticlesCard.jsx)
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

  // Helper for category array
  // Use the category matching the route slug, fallback to first
  const categoryObj = Array.isArray(data?.category)
    ? data.category.find((cat) => cat.slug === routeCategorySlug) ||
      data.category[0]
    : data?.category;
  const categoryColor = categoryObj?.color || "#f97316";
  const categorySlug = categoryObj?.slug;

  const getShareUrl = () => {
    return `${Backend_BaseUrl}/share/${categorySlug}/${data?.slug}`;
  };

  const copyLink = useCallback(
    async (e) => {
      if (e) {
        e.stopPropagation();
        e.preventDefault();
      }
      const fullUrl = getShareUrl();
      console.log("url is : ", fullUrl);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(fullUrl);
          alert("Link copied to clipboard!");
          return;
        } catch (error) {
          console.log(error);
        }
      }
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
    },
    [data?.slug]
  );

  const openFacebookShare = useCallback(
    (e) => {
      if (e) {
        e.stopPropagation();
        e.preventDefault();
      }
      const fullUrl = getShareUrl();
      openSharePopup(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          fullUrl
        )}`,
        "fbshare",
        640,
        480
      );
    },
    [data?.slug]
  );

  const openXShare = useCallback(
    (e) => {
      if (e) {
        e.stopPropagation();
        e.preventDefault();
      }
      const fullUrl = getShareUrl();
      const text = data?.restHeading || data?.title || "";
      openSharePopup(
        `https://twitter.com/intent/tweet?url=${encodeURIComponent(
          fullUrl
        )}&text=${encodeURIComponent(text)}`,
        "xshare",
        640,
        420
      );
    },
    [data?.slug, data?.restHeading, data?.title]
  );

  const openWhatsappShare = useCallback(
    (e) => {
      if (e) {
        e.stopPropagation();
        e.preventDefault();
      }
      const fullUrl = getShareUrl();
      const text = data?.restHeading || data?.title || "";
      window.open(
        `https://wa.me/?text=${encodeURIComponent(text + " " + fullUrl)}`,
        "_blank"
      );
    },
    [data?.slug, data?.restHeading, data?.title]
  );

  // Combine tag and category recommendations, filter out current article, remove duplicates
  const getCombinedRecommendations = () => {
    const currentSlug = data?.slug || data?._id || data?.id || articleId;
    const allArticles = [
      ...(recommendedArticles || []),
      ...(categoryRecommendations || []),
    ];
    const seen = new Set();
    return allArticles.filter((article) => {
      const articleSlug = article.slug || article._id || article.id;
      if (
        !articleSlug ||
        articleSlug === articleId ||
        articleSlug === currentSlug ||
        seen.has(articleSlug)
      ) {
        return false;
      }
      seen.add(articleSlug);
      return true;
    });
  };

  const combinedRecommendations = getCombinedRecommendations();

  const getDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await dispatch(getArticleDetails(articleId));
      setData(response?.payload);

      if (response?.payload) {
        const articleData = response.payload;
        // Use category matching route slug, fallback to first
        const categoryArr = Array.isArray(articleData.category)
          ? articleData.category
          : [articleData.category];
        const matchedCategory =
          categoryArr.find((cat) => cat.slug === routeCategorySlug) ||
          categoryArr[0];
        const categoryId = matchedCategory?._id || matchedCategory?.id;
        const tags = articleData.tags || [];

        // Tag-based recommendations
        let tagParams = { limit: 10 };
        if (tags && Array.isArray(tags) && tags.length > 0) {
          const validTags = tags.filter(
            (tag) => tag && typeof tag === "string" && tag.trim() !== ""
          );
          if (validTags.length > 0) {
            tagParams.tags = validTags;
            await dispatch(getRecommendedArticles(tagParams));
          }
        }

        // Category-based recommendations (always fetch if categoryId exists)
        if (categoryId) {
          const catParams = { limit: 10, categoryId };
          const res = await dispatch(getRecommendedArticles(catParams));
          setCategoryRecommendations(res?.payload || []);
        }
      }
    } catch (error) {
      //console.log("error : ", error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, articleId, routeCategorySlug]);

  const calcuteTimeDifference = (pastTimestamp) => {
    if (!pastTimestamp) return "";
    const past = new Date(pastTimestamp);
    if (isNaN(past)) return "";

    const now = new Date();
    const diffMs = now - past;
    const diffMin = Math.floor(diffMs / (1000 * 60));

    if (diffMin < 1) return "1 मिनट पहले";
    if (diffMin < 60) return `${diffMin} मिनट पहले`;

    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} घंटे पहले`;

    // Older than 24 hours: return time & date localized to Hindi
    return past.toLocaleString("hi-IN", {
      hour: "numeric",
      minute: "numeric",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getHowOld = (pastTimestamp) => {
    if (!pastTimestamp) return "";
    const past = new Date(pastTimestamp);
    if (isNaN(past)) return "";

    const now = new Date();
    let diffMs = now - past;
    if (diffMs < 0) diffMs = Math.abs(diffMs);

    const diffMin = Math.floor(diffMs / (1000 * 60));
    if (diffMin < 1) return "1 मिनट पहले";
    if (diffMin < 60) return `${diffMin} मिनट पहले`;

    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} घंटे पहले`;

    const diffDays = Math.floor(diffHour / 24);
    if (diffDays < 30) return `${diffDays} दिन पहले`;

    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `${diffMonths} महीने पहले`;

    const diffYears = Math.floor(diffMonths / 12);
    return `${diffYears} साल पहले`;
  };

  // Fetch trending topics and articles only once on mount
  useEffect(() => {
    dispatch(fetchTrendingTopics({ page: 1, limit: 10 }));
    dispatch(fetchArticles({ page: 1, limit: 100 }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (articles && articles.length > 0) {
      const topArticles = articles.filter((item) => item.Top === true);
      //console.log("Filtered Top Articles ==> ", topArticles);
      setTopArticle(topArticles[0] || null);
    }
  }, [articles]);

  useEffect(() => {
    if (articleId) {
      getDetails();
    }
  }, [articleId, getDetails]);

  // lock body scroll when video modal is open
  useEffect(() => {
    if (showVideoModal) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev || "";
      };
    }
    return undefined;
  }, [showVideoModal]);

  // Check authentication status
  useEffect(() => {
    // Replace this with your actual authentication check
    const token =
      localStorage.getItem("accessToken") ||
      sessionStorage.getItem("accessToken");
    const user = localStorage.getItem("user") || sessionStorage.getItem("user");
    setIsLoggedIn(!!(token && user));
  }, []);

  // Get category color, fallback to orange if not available
  // const categoryColor = data?.category?.color || "#f97316";

  useEffect(() => {
    // Call impression API only once when article is loaded
    //console.log("Article data for impression:", data);
    if (data) {
      sendImpression(data?._id);
    }
    // Only run on mount or when data changes, not on every slide/change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    // Fetch city ads when article data is loaded
    if (data?.city?._id) {
      fetchCityAds(data.city._id).then((ads) => {
        setCityAds({
          top: ads.filter((ad) => ad.displayLocation === "top"),
          middle: ads.filter((ad) => ad.displayLocation === "middle"),
          bottom: ads.filter((ad) => ad.displayLocation === "bottom"),
        });
        setCityAdIndexes({ top: 0, middle: 0, bottom: 0 });
      });
    }
  }, [data?.city?._id]);

  // Cycle ads every 10 seconds for each position if more than one ad
  useEffect(() => {
    const timers = [];
    ["top", "middle", "bottom"].forEach((pos) => {
      if (cityAds[pos].length > 1) {
        timers[pos] = setInterval(() => {
          setCityAdIndexes((prev) => ({
            ...prev,
            [pos]: Math.floor(Math.random() * cityAds[pos].length),
          }));
        }, 10000);
      }
    });
    return () => {
      timers.forEach((timer) => timer && clearInterval(timer));
    };
  }, [cityAds.top.length, cityAds.middle.length, cityAds.bottom.length]);

  // Helper to render blocks and insert city top ad after first paragraph block
  const renderBlocksWithCityAds = (blocks = []) => {
    const elements = [];
    const rendered = renderEditorBlocks(blocks || []);
    const len = rendered.length;
    if (len === 0) return elements;

    let topAdInserted = false;
    for (let i = 0; i < len; i++) {
      elements.push(rendered[i]);
      // Insert top ad after first paragraph block
      if (
        !topAdInserted &&
        cityAds.top.length > 0 &&
        blocks[i]?.type === "paragraph"
      ) {
        elements.push(
          <div key="city-top-ad" className="my-6">
            <Advertisement
              ad={cityAds.top[cityAdIndexes.top]}
              placement="city-top"
            />
          </div>
        );
        topAdInserted = true;
      }
      // Insert middle ad at middle index
      if (cityAds.middle.length > 0 && i === Math.floor(len / 2) - 1) {
        elements.push(
          <div key="city-middle-ad" className="my-6">
            <Advertisement
              ad={cityAds.middle[cityAdIndexes.middle]}
              placement="city-middle"
            />
          </div>
        );
      }
    }
    return elements;
  };

  const setFavicon = (iconUrl) => {
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = iconUrl;
  };

  useEffect(() => {
    if (data) {
      document.title = data.coloredHeading
        ? `${data.coloredHeading} - ${data.restHeading || "Lion Express"}`
        : data.restHeading || "Lion Express";

      const color = categoryColor || "#f97316";
      const svgIcon = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><circle cx='32' cy='32' r='30' fill='${encodeURIComponent(
        color
      )}'/></svg>`;
      setFavicon(svgIcon);

      // Set or update og:image meta tag (mirrors Helmet output)
      try {
        const imageUrl = `https://nexnews.nexprism.in/uploads/${data?.coverImage}`;
        //console.log("data===> ", data);
        let meta = document.querySelector('meta[property="og:image"]');
        if (!meta) {
          meta = document.createElement("meta");
          meta.setAttribute("property", "og:image");
          meta.setAttribute("data-react-helmet", "true");
          document.head.appendChild(meta);
        }
        //console.log("check image url ===> ", imageUrl);
        meta.setAttribute("content", imageUrl);
      } catch (e) {
        // ignore
      }
    }

    // Cleanup: restore default favicon, title and remove injected og:image on unmount
    return () => {
      document.title = "Lion Express";
      setFavicon("/lion-logo.png");
      const injectedMeta = document.querySelector(
        'meta[property="og:image"][data-react-helmet="true"]'
      );
      if (injectedMeta && injectedMeta.parentNode) {
        injectedMeta.parentNode.removeChild(injectedMeta);
      }
    };
  }, [data, categoryColor]);

  if (isLoading) {
    return (
      <div
        className={`${
          darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
        } flex flex-col min-h-screen`}
      >
        <Navbar />
        <div className="hidden md:block">
          <Banner category={routeCategorySlug || "top-news"} />
        </div>
        <ArticleDetailSkeleton />
      </div>
    );
  }

  return (
    <>
      <div
        className={`${
          darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
        } flex flex-col min-h-screen`}
      >
        <Navbar />
        {/* Top City Ad - show only if exists and at top */}
        <div className="hidden md:block">
          <Banner category={categorySlug} />
        </div>
        {/* Category - Mobile horizontal scroll */}
        <div className="md:hidden  px-4 mt-2 overflow-x-auto">
          <Category mobile />
          {/* <div className="flex gap-2 overflow-x-auto mt-1 no-scrollbar">
          {trendingTopics.map((topic, idx) => (
            <span
              key={idx}
              className={`flex-shrink-0 text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap hover:bg-[#FF0009] ${
                darkMode ? "bg-gray-800 text-white" : "bg-gray-200 text-black"
              }`}
            >
              {topic}
            </span>
          ))}
        </div> */}
        </div>
        {/* Main content */}
        <div className="container max-w-7xl mx-auto px-4 flex flex-col md:flex-row flex-1 gap-4 mt-4">
          {/* Left - Sticky Category */}
          <div
            className={`hidden md:block w-1/5 pr-4  ${
              darkMode ? "border-gray-700" : "border-gray-400"
            }`}
          >
            <Category />
          </div>

          {/* Middle - Main News */}
          <div className="w-full md:w-3/5 flex flex-col gap-4 h-full md:border-[1px] md:border-black/10  mb-4  overflow-y-auto hide-scrollbar">
            <div className="w-full">
              {/* Breadcrumb */}
              {data?.city?.name && (
                <div className="text-xs hidden md:flex mb-2 px-3 text-gray-500">
                  <span className="text-gray-500">हिन्दी</span>
                  {data?.city?.name && (
                    <>
                      <span className="mx-1 text-gray-400">/</span>
                      <span className="text-gray-500">{data.city.name}</span>
                    </>
                  )}
                </div>
              )}
              <div
                className={`p-1 rounded-md  w-full max-w-4xl mx-auto mt-0 relative transition-colors duration-300 ${
                  // className={`p-1 sm:p-6 rounded-md  w-full max-w-4xl mx-auto mt-0 relative transition-colors duration-300 ${
                  darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
                }`}
              >
                <section>
                  <div className="flex items-center gap-2 mb-2">
                    {(data?.coloredHeading || data?.restHeading) && (
                      <h2 className="text-[20px] lg:text-[24px] font-semibold mb-3 lg:mx-3 flex items-center flex-wrap gap-1">
                        <span className="text-[20px] lg:text-[24px]">
                          <span style={{ color: categoryColor }}>
                            {data?.Live && (
                              <span className="inline-flex items-center align-middle mr-1">
                                <span className="relative flex items-center mr-1">
                                  <span className="absolute inline-flex h-2.5 w-2.5 rounded-full bg-red-400 opacity-75 animate-ping" />
                                  <span className="relative inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                                </span>
                                <span className="bg-red-600 text-white rounded-md px-2 py-1 text-[0.7rem] md:text-[0.9rem] lg:text-[1.1rem] font-bold shadow align-middle">
                                  LIVE
                                </span>
                              </span>
                            )}

                            {data?.breakingNews && (
                              <span className="inline-flex items-center align-middle mr-1">
                                <span className="bg-red-600 text-white rounded-md px-2 py-1 text-[0.7rem] md:text-[0.9rem] lg:text-[1.1rem] font-bold shadow align-middle">
                                  BREAKING
                                </span>
                              </span>
                            )}
                            {data?.highlightedTag && (
                              <span className="inline-flex items-center align-middle mr-1">
                                <span className="bg-red-600 text-white rounded-md px-2 py-1 text-[0.7rem] md:text-[0.9rem] lg:text-[1.1rem] font-bold shadow align-middle">
                                  {data.highlightedTag}
                                </span>
                              </span>
                            )}
                          
                        

                         
                            {data?.coloredHeading && (
                              <>{data?.coloredHeading}: </>
                            )}
                          </span>
                          <span
                            className={darkMode ? "text-white" : "text-black"}
                          >
                            {data?.restHeading}
                          </span>
                        </span>
                      </h2>
                    )}
                  </div>
                  <div className="flex justify-between items-center  w-full">
                    <h2 className="ml-2 font-semibold text-sm">
                      {(() => {
                        const city =
                          data?.city?.name !== "Other" ? data?.city?.name : "";
                        const state =
                          data?.state?.name !== "Other"
                            ? data?.state?.name
                            : "";
                        const loc =
                          city && state
                            ? `${city}, ${state}`
                            : city || state || "";

                        return (
                          <>
                            {loc ? (
                              <span className="opacity-70">{loc}</span>
                            ) : null}
                            {loc && data?.createdAt ? (
                              <span>
                                {" "}
                                <span> | </span>{" "}
                              </span>
                            ) : null}
                            {data?.createdAt ? (
                              <span className="opacity-50">
                                {getHowOld(data.createdAt)}
                              </span>
                            ) : null}
                          </>
                        );
                      })()}
                    </h2>

                    <div className="py-1 flex justify-evenly items-center w-fit gap-1">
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
                  <div className="mb-4 text-sm text-black font-semibold dark:text-gray-400 mx-2">
                    {data?.author ? (
                      <span className="opacity-70"> {data.author}</span>
                    ) : null}
                  </div>
                  <div
                    className={`relative w-full h-fit  md:h-fit rounded-md overflow-hidden shadow-md transition-colors duration-300 ${
                      // className={`relative w-full h-[260px] md:h-[400px] rounded-md overflow-hidden shadow-md transition-colors duration-300 ${
                      darkMode ? "bg-zinc-900" : "bg-gray-100"
                    }`}
                    onClick={() =>
                      data && navigate(`/${categorySlug}/${data?.slug}`)
                    }
                  >
                    {topArticle?.Live && (
                      <div className="absolute animate-pulse flex items-center gap-2 z-10 top-3 right-4 px-2 py-1 rounded-full h-fit w-fit text-white text-xs bg-white/15">
                        <div className="h-3 w-3 rounded-full bg-red-500" />
                        Live
                      </div>
                    )}
                    {(() => {
                      // Prioritize video if available, else fall back to cover image logic
                      if (data?.video?.endsWith(".mp4")) {
                        const videoSrc = buildImageUrl(data.video);
                        return (
                          <>
                            <div
                              className="w-full h-full cursor-pointer relative z-20"
                              onClick={(e) => {
                                e.stopPropagation();
                                // open fullscreen modal and set src
                                setVideoModalSrc(videoSrc);
                                setShowVideoModal(true);
                              }}
                            >
                              {/* show a muted thumbnail/video preview */}
                              <video
                                src={videoSrc}
                                controls={false}
                                className="w-full h-full object-cover"
                                muted
                                playsInline
                              />
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <Play className="w-14 h-14 text-white/90 drop-shadow-lg" />
                              </div>
                            </div>

                            {/* Fullscreen modal */}
                          </>
                        );
                      }

                      // Cover image logic: explicit coverImage -> first image block -> placeholder
                      const coverFromField = data?.coverImage;
                      const firstImageBlock =
                        data?.content?.blocks?.find((b) => b.type === "image")
                          ?.data?.file || null;
                      const coverUrl =
                        coverFromField && String(coverFromField).length
                          ? buildImageUrl(coverFromField)
                          : firstImageBlock?.url ||
                            (firstImageBlock?.name
                              ? buildImageUrl(firstImageBlock.name)
                              : null);
                      return (
                        <img
                          src={coverUrl || buildImageUrl(null)}
                          alt="main news"
                          className="w-full h-full object-contain"
                        />
                      );
                    })()}
                    {/* <div className="absolute inset-0 bg-black/50"></div> */}
                    <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-6 pointer-events-none">
                      <h2
                        className="text-white text-base md:text-xl font-semibold leading-snug mb-2 cursor-pointer focus:ring-[#FF0009] transition-colors duration-200 pointer-events-auto"
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent double navigation
                          navigate(`/${categorySlug}/${data?.slug}`);
                        }}
                      >
                        {/* {data?.excerpt && (
                        <span
                          className="inline-block"
                          style={{ color: categoryColor }}
                        >
                          {data?.excerpt.slice(0, 50)}
                        </span>
                      )} */}
                      </h2>
                      {/* <div className="flex items-center gap-2 text-gray-200">
                      <div className="w-10 h-10 flex items-center justify-center bg-black/40 rounded-full border border-white/30 cursor-pointer hover:scale-110 transition">
                        <Play className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">45:00</span>
                    </div> */}
                    </div>
                  </div>

                  {/* Article Metadata */}
                  {/* <div className="mb-4 text-sm text-gray-500 mt-[4em]">
                  <p>
                    <strong>प्रकाशित:</strong> {formatDate(data?.createdAt)}
                  </p>
                  <p>
                    <strong>अंतिम अपडेट:</strong> {formatDate(data?.updatedAt)}
                  </p>
                </div> */}

                  {/* Article Content */}
                  <div className="mt-6 relative text-justify">
                    {/* Article Content with city top ad after first paragraph and middle ad at middle index */}
                    {typeof data?.content === "string" ? (
                      <div
                        ref={contentRef}
                        onTouchStart={handleContentTouchStart}
                        onTouchMove={handleContentTouchMove}
                        onTouchEnd={handleContentTouchEnd}
                        className="overflow-auto"
                        style={{
                          WebkitOverflowScrolling: "touch",
                        }}
                      >
                        <div
                          style={{
                            transform: `scale(${zoomLevel})`,
                            transformOrigin: "center top",
                          }}
                          dangerouslySetInnerHTML={{
                            __html: normalizeHtmlContent(data.content),
                          }}
                        />
                      </div>
                    ) : (
                      <div
                        ref={contentRef}
                        onTouchStart={handleContentTouchStart}
                        onTouchMove={handleContentTouchMove}
                        onTouchEnd={handleContentTouchEnd}
                        className="relative text-justify overflow-auto"
                        style={{
                          WebkitOverflowScrolling: "touch",
                        }}
                      >
                        <div
                          style={{
                            transform: `scale(${zoomLevel})`,
                            transformOrigin: "center top",
                          }}
                          className="w-full"
                        >
                          {renderBlocksWithCityAds(data?.content?.blocks || [])}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Live updates - only show if logged in */}
                  {data?.liveNewsUpdates?.length > 0 && (
                    <div>
                      <h2 className="text-xl font-bold">लाइव अपडेट्स</h2>

                      <div className="mt-10 relative">
                        <div className="absolute ml-4 w-[2px] h-full border-dashed border-l-[2px] mt-2 bg-transparent border-black/30 inset-0 "></div>
                        {data?.liveNewsUpdates?.map((update, index) => (
                          <div key={index} className="ml-20 max-sm:ml-10 mb-4">
                            <div className=" flex items-center justify-between gap-4 mb-2">
                              <div
                                className={`h-4 w-4 left-2 mt-1 absolute rounded-full ${
                                  data?.Live ? "bg-red-500" : "bg-gray-400"
                                }`}
                              />
                              <h2
                                className={`font-bold ${
                                  data?.Live ? "text-red-500" : "text-gray-500"
                                }`}
                              >
                                {calcuteTimeDifference(update?.timestamp)}
                              </h2>

                              <div className="flex justify-evenly items-center gap-4 w-fit ">
                                <FaFacebookF
                                  onClick={openFacebookShare}
                                  className="inline-block h-5 w-5 cursor-pointer text-slate-600 hover:text-blue-600"
                                  title="Share on Facebook"
                                />
                                <FaXTwitter
                                  onClick={openXShare}
                                  className="inline-block h-5 w-5 mt-1 cursor-pointer text-slate-600 hover:text-sky-400"
                                  title="Share on X"
                                />
                                <IoLinkOutline
                                  onClick={copyLink}
                                  className="inline-block h-6 w-6 -rotate-45 mt-1 cursor-pointer text-slate-600 hover:text-green-600"
                                />
                              </div>
                            </div>
                            {renderLiveBlocks(update || [])}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
                <div className="flex mt-12 w-full items-center justify-center gap-[10px] flex-wrap">
                  <div className="flex flex-col justify-center items-center">
                    <h3 className="text-md font-semibold mb-2">
                      लॉयन एक्सप्रेस से आप यहाँ भी जुड़ें !
                    </h3>
                    <div className="flex  gap-3 text-2xl justify-start">
                      <a
                        href="https://www.facebook.com/lionexpress/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative group"
                      >
                        <div className="absolute inset-0 bg-blue-600/10 rounded-full scale-0 group-hover:scale-150 transition-transform duration-300" />
                        <FaFacebookF className="relative hover:text-blue-600 cursor-pointer h-6 transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 group-active:scale-95" />
                      </a>

                      <a
                        href="https://x.com/lionexpressnews"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative group"
                      >
                        <div className="absolute inset-0 bg-blue-400/10 rounded-full scale-0 group-hover:scale-150 transition-transform duration-300" />
                        <FaXTwitter className="relative hover:text-blue-400 cursor-pointer h-6 transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 group-active:scale-95" />
                      </a>

                      <a
                        href="https://www.instagram.com/lionexpressnews"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative group"
                      >
                        <div className="absolute inset-0 bg-pink-500/10 rounded-full scale-0 group-hover:scale-150 transition-transform duration-300" />
                        <FaInstagram className="relative hover:text-pink-500 cursor-pointer h-6 transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 group-active:scale-95" />
                      </a>

                      <a
                        href="https://www.youtube.com/@lionexpressbmr"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative group"
                      >
                        <div className="absolute inset-0 bg-red-600/10 rounded-full scale-0 group-hover:scale-150 transition-transform duration-300" />
                        <FaYoutube className="relative hover:text-red-600 cursor-pointer h-6 transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 group-active:scale-95" />
                      </a>

                      <a
                        href="https://whatsapp.com/channel/0029VacSN9nJ3jutdJXgs345"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative group"
                      >
                        <div className="absolute inset-0 bg-green-500/10 rounded-full scale-0 group-hover:scale-150 transition-transform duration-300" />
                        <FaWhatsapp className="relative hover:text-green-500 cursor-pointer h-6 transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 group-active:scale-95" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom City Ad - show only if exists and at bottom */}
            {cityAds.bottom.length > 0 && (
              <div className="my-6">
                <Advertisement
                  ad={cityAds.bottom[cityAdIndexes.bottom]}
                  placement="city-bottom"
                />
              </div>
            )}

            {/* Single Combined Recommendations Section */}
            {combinedRecommendations && combinedRecommendations.length > 0 && (
              <div
                className={` rounded-md w-full max-w-4xl mx-auto transition-colors duration-300 ${
                  darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
                }`}
              >
                <h2 className="text-xl font-semibold mb-6 border-b pb-2">
                  <span className="text-[#FF0009]">खबरें और भी है ....</span>
                  {/* <span style={{ color: categoryColor }}>खबरें और भी है ....</span> */}
                </h2>
                <div className="space-y-4">
                  {combinedRecommendations.map((article, index) => (
                    <React.Fragment key={article._id || article.id || index}>
                      <ArticlesCard data={article} />
                      {/* Removed Advertisement from recommendations */}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right - Panel */}
          <div
            className={`hidden md:block w-1/4 pl-4 ${
              darkMode ? "border-gray-700" : "border-gray-400"
            }`}
          >
            <RightPanel />
          </div>
        </div>
        {/* Feedback Button */}
        <div className="fixed bottom-4 right-4 md:static">
          <FeedbackButton />
        </div>
        {/* Footer */}
        <Footer />
        {showVideoModal && (
          <div className="fixed top-0 left-0 inset-0 z-50 flex items-center justify-center bg-black">
            <div className="relative w-full h-full flex items-center justify-center">
              {/* Close / Back button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowVideoModal(false);
                  setVideoModalSrc(null);
                }}
                className="absolute top-6 left-6 z-50 px-3 py-2 bg-white/10 text-white rounded-md backdrop-blur-sm hover:bg-white/20"
              >
                Back
              </button>

              {/* Share buttons */}
              <div className="absolute top-6 right-6 z-50 flex gap-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openFacebookShare();
                  }}
                  className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
                  aria-label="Share on Facebook"
                >
                  <FaFacebookF />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openXShare();
                  }}
                  className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
                  aria-label="Share on X"
                >
                  <FaXTwitter />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    copyLink(e);
                  }}
                  className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
                  aria-label="Copy link"
                >
                  <IoLinkOutline />
                </button>
              </div>

              {/* Video container */}
              <div className="w-full h-full flex items-center justify-center p-4">
                <video
                  src={videoModalSrc}
                  controls
                  controlsList="nodownload"
                  onContextMenu={(e) => e.preventDefault()}
                  // autoPlay
                  className="max-w-full max-h-[92vh] bg-black"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ArticleDetail;
