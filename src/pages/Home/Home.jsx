import React, { useContext, useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Banner from "../../components/Banner";
import Category from "../../components/Category";
import MainNewsSection from "../../components/MainNewsSection";
import FeedbackButton from "../../components/FeedbackButton ";
import RightPanel from "../../components/RightPanel";
import Footer from "../../components/Footer";
import { ThemeContext } from "../../components/ThemeContext";
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUser } from "../../store/Slices/authSlice";
import {
  fetchTrendingTopics,
  selectTrendingPagination,
  selectTrendingTopics,
} from "../../store/Slices/trendingTopicsSlice";
import {
  fetchArticles,
  fetchTopArticles,
  getArticleDetails,
  selectArticles,
  selectTopArticles,
} from "../../store/Slices/articleSlice";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronRight, Facebook, Link2, Play, Twitter } from "lucide-react";
import { FaFacebookF, FaXTwitter } from "react-icons/fa6";
import { FaWhatsapp } from "react-icons/fa";
import { IoLinkOutline } from "react-icons/io5";
import TrendingTopics from "../../components/TrendingTopics";
import ArticlesCard from "../../components/ArticlesCard";
import VirtualList from "../../components/VirtualList";
import { ArticleListSkeleton } from "../../components/SkeletonLoaders";
import Marquee from "../../components/Marquee";
import PostForm from "../../components/PostForm";
import axiosInstance from "../../services/axiosConfig";
import { getOptimizedImageUrl, getImageUrl, getResponsiveSrcSet, getResponsiveSizes } from "../../utils/cdnHelper";

const trendingTopics = [
  "ट्रेंडिंग",
  "RSS के 100 साल",
  "Women's World Cup",
  "देश",
  "मानसून अपडेट",
];
const Image_BaseUrl = import.meta.env.VITE_IMAGE_URL;

const Image_Baseurl = (
  import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads"
).replace(/\/+$/, "");

// Build image or video URL safely
const buildMediaUrl = (val) => {
  if (!val) return null;
  if (/^https?:\/\//i.test(val)) return val;
  return `${Image_Baseurl}/${String(val).replace(/^\/+/, "")}`;
};

const Home = () => {
  const { darkMode } = useContext(ThemeContext);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const category = params.category;
  const isTopCategory =
    !!category &&
    ["top", "top-news", "topnews"].includes(String(category).toLowerCase());
  const articleId = params.id;

  const pagination = useSelector(selectTrendingPagination);
  const articles = useSelector(selectTopArticles);
  const currentUser = useSelector(selectCurrentUser) || {};
  const { selectedCities = [], selectedStates = [] } = currentUser;
  const [data, setData] = useState(null);
  const [topArticle, setTopArticle] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false); // modal state
  const [showTopModal, setShowTopModal] = useState(false);
  const [topModalSrc, setTopModalSrc] = useState(null);
  const [topModalType, setTopModalType] = useState(null); // 'video' | 'image'

  // Advertisement states for article-list placement
  const [articleListAds, setArticleListAds] = useState([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [adLoading, setAdLoading] = useState(true);

  //console.log("category ==> ", category);
  //console.log("articleId ==> ", articleId);

  const getDetails = async () => {
    try {
      const response = await dispatch(getArticleDetails(articleId));
      //console.log("action  =====>", response);
      setData(response?.payload);
    } catch (error) {
      //console.log("error : ", error);
    }
  };

  // Fetch article-list advertisements
  useEffect(() => {
    const fetchArticleListAds = async () => {
      try {
        const response = await axiosInstance.get(
          `/advertisement?placementLocation=article-list&status=active`
        );
        const ads = response?.data?.data || [];

        if (ads.length > 0) {
          // Shuffle ads array for randomness
          const shuffledAds = ads.sort(() => Math.random() - 0.5);
          setArticleListAds(shuffledAds);
          // Random starting index
          setCurrentAdIndex(Math.floor(Math.random() * shuffledAds.length));
        }
      } catch (err) {
        //console.error("Article-list advertisement fetch error:", err);
      } finally {
        setAdLoading(false);
      }
    };

    fetchArticleListAds();
  }, []);

  // Auto-rotate ads every 12 seconds
  useEffect(() => {
    if (articleListAds.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentAdIndex((prevIndex) => (prevIndex + 1) % articleListAds.length);
    }, 12000); // 12 seconds

    return () => clearInterval(interval);
  }, [articleListAds.length]);

  const pickMedia = (ad) => {
    if (!ad) return null;
    const w = typeof window !== "undefined" ? window.innerWidth : 1024;

    const media = ad.media || ad;
    let candidate = null;

    if (w >= 1024)
      candidate = media.desktop || media.main || media.desktopImage || null;
    if (!candidate && w >= 768)
      candidate = media.tablet || media.tabletImage || media.main || null;
    if (!candidate)
      candidate =
        media.mobile ||
        media.mobileLarge ||
        media.mobileSmall ||
        media.main ||
        null;

    if (!candidate) return null;

    if (typeof candidate === "string")
      return buildMediaUrl(candidate) || candidate;
    if (candidate.url) return candidate.url;
    if (candidate.name) return buildMediaUrl(candidate.name);
    return null;
  };

  const sentImpressions = new Set(); // Track sent impressions per page load

  // Helper to send impression POST
  const sendImpression = (adId) => {
    if (!adId || sentImpressions.has(adId)) return;
    sentImpressions.add(adId);
    //console.log("Calling impression API for article-list ad:", adId); // <-- Add this line
    axiosInstance.post(`/advertisement/${adId}/impression`).catch(() => {});
  };

  // Component to render advertisement in article list
  const ArticleListAd = ({ adIndex }) => {
    if (adLoading || !articleListAds.length) return null;

    const currentAd = articleListAds[adIndex % articleListAds.length];
    const src = pickMedia(currentAd);

    useEffect(() => {
      // Only send impression once per ad per page load, and only on initial mount
      if (currentAd?._id) {
        sendImpression(currentAd._id);
      }
      // Only run on mount, not on every ad change
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!src) return null;

    const isVideo = src?.endsWith(".mp4") || src?.endsWith(".webm");

    const AdContent = () => (
      <div
        className={`relative rounded-lg overflow-hidden shadow-lg border ${
          darkMode
            ? "border-zinc-700 bg-zinc-800"
            : "border-gray-200 bg-gray-50"
        }`}
      >
        {/* Ad label */}
        <div className="absolute top-2 left-2 z-10 px-2 py-1 bg-black/70 text-white text-xs rounded">
          विज्ञापन
        </div>

        {/* Ad rotation indicator */}
        {articleListAds.length > 1 && (
          <div className="absolute top-2 right-2 z-10 flex space-x-1">
            {articleListAds.map((_, index) => (
              <div
                key={index}
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                  index === adIndex % articleListAds.length
                    ? "bg-white"
                    : "bg-white/50"
                }`}
              />
            ))}
          </div>
        )}

        <div className="h-fit max-h-fit md:h-fit ">
          {/* <div className="h-fit max-h-48 md:h-60 "> */}
          {isVideo ? (
            <video
              src={src}
              className="w-full h-full object-contain"
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img
              src={src}
              alt={currentAd?.title || "Article List Advertisement"}
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {/* {currentAd?.title && (
          <div className="p-3">
            <h3
              className={`text-sm font-medium ${
                darkMode ? "text-white" : "text-gray-800"
              }`}
            >
              {currentAd.title}
            </h3>
          </div>
        )} */}
      </div>
    );

    if (currentAd?.destinationLink) {
      return (
        <div className="w-full mb-4 max-w-full mx-auto">
          {/* <div className="w-full mb-4 max-w-md mx-auto"> */}
          <a
            href={currentAd.destinationLink}
            target="_blank"
            rel="noreferrer noopener"
            className="block w-full"
          >
            <AdContent />
          </a>
        </div>
      );
    }

    return (
      <div className="w-full mb-4 max-w-sm mx-auto">
        <AdContent />
      </div>
    );
  };

  // Function to insert ads between articles
  const renderArticlesWithAds = (articlesList) => {
    if (!articlesList || articlesList.length === 0) {
      return <div className="text-center py-4">कोई रिजल्ट नहीं मिला</div>;
    }

    // Remove topArticle from articlesList
    const filteredArticles = articlesList.filter(
      (article) => !topArticle || article._id !== topArticle._id
    );

    const items = [];
    filteredArticles.forEach((article, index) => {
      // Add article
      items.push(
        <ArticlesCard
          key={
            article?.slug || article?._id || article?.id || `article-${index}`
          }
          data={article}
          selectedCities={selectedCities}
          selectedStates={selectedStates}
        />
      );

      // Insert ad after every 3rd article (and not at the very end)
      if (
        (index + 1) % 3 === 0 &&
        index < filteredArticles.length - 1 &&
        articleListAds.length > 0
      ) {
        const adIndex = Math.floor(index / 3) + currentAdIndex;
        items.push(
          <ArticleListAd key={`ad-${index}-${adIndex}`} adIndex={adIndex} />
        );
      }
    });

    return items;
  };

  useEffect(() => {
    // Fetch once on mount with fixed pagination values
    dispatch(fetchTrendingTopics({ page: 1, limit: 10 }));
    dispatch(fetchTopArticles({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    if (articles && articles.length > 0) {
      const topArticles = articles.filter((item) => item.Top === true);
      //console.log("Filtered Top Articles ==> ", topArticles);
      setTopArticle(topArticles[0] || articles[0]);
    }
  }, [articles]);

  useEffect(() => {
    if (articleId) {
      getDetails();
    }
  }, [dispatch, articleId]);

  // lock body scroll and ESC to close top modal
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setShowTopModal(false);
    };
    if (showTopModal) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKey);
      return () => {
        document.body.style.overflow = prev || "";
        window.removeEventListener("keydown", onKey);
      };
    }
    return undefined;
  }, [showTopModal]);

  // Share / copy handlers for top article
  const copyTopLink = async (e) => {
    if (e) e.stopPropagation();
    const articlePath = `/${topArticle?.category?.slug}/${topArticle?.slug}`;
    const fullUrl = window.location.origin + articlePath;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullUrl);
        alert("Link copied to clipboard!");
        return;
      }
    } catch {}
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
  };

  const openTopFacebookShare = (e) => {
    if (e) e.stopPropagation();
    const articlePath = `/${topArticle?.category?.slug}/${topArticle?.slug}`;
    const fullUrl = window.location.origin + articlePath;
    const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      fullUrl
    )}`;
    const w = 640;
    const h = 480;
    const left = Math.max(0, (window.innerWidth - w) / 2 + window.screenX);
    const top = Math.max(0, (window.innerHeight - h) / 2 + window.screenY);
    window.open(
      fbShareUrl,
      "fbshare",
      `scrollbars=yes,width=${w},height=${h},top=${top},left=${left}`
    );
  };

  const openTopXShare = (e) => {
    if (e) e.stopPropagation();
    const articlePath = `/${topArticle?.category?.slug}/${topArticle?.slug}`;
    const fullUrl = window.location.origin + articlePath;
    const text = topArticle?.restHeading || topArticle?.title || "";
    const xShareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(
      fullUrl
    )}&text=${encodeURIComponent(text)}`;
    const w = 640;
    const h = 420;
    const left = Math.max(0, (window.innerWidth - w) / 2 + window.screenX);
    const top = Math.max(0, (window.innerHeight - h) / 2 + window.screenY);
    window.open(
      xShareUrl,
      "xshare",
      `scrollbars=yes,width=${w},height=${h},top=${top},left=${left}`
    );
  };

  const openTopWhatsappShare = (e) => {
    if (e) e.stopPropagation();
    const articlePath = `/${topArticle?.category?.slug}/${topArticle?.slug}`;
    const fullUrl = window.location.origin + articlePath;
    const text = topArticle?.restHeading || topArticle?.title || "";
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text + " " + fullUrl)}`,
      "_blank"
    );
  };

  // manage body scroll and ESC to close modal
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setShowCreateModal(false);
    };
    if (showCreateModal) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKey);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [showCreateModal]);

  return (
    <div
      className={`${
        darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
      } flex flex-col min-h-screen`}
    >
      <Navbar />

      <div className="hidden md:block">
        <Banner />
      </div>

      {/* Category - Mobile horizontal scroll */}
      <div
        className={`sticky top-14  z-[1000] md:hidden no-scrollbar md:pl-4 md:mt-2 ${
          darkMode ? "bg-[#18181B]" : "bg-[#FAFAFA]"
        } overflow-x-auto `}
      >
        <Category mobile scrollThreshold={10} />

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
      <div className="w-full max-w-7xl mx-auto mb-4 px-4 flex flex-col md:flex-row flex-1 gap-4 mt-4 h-[calc(100vh-64px)]">
        {/* Left - Sticky Category */}
        {/* <div
          className={`hidden md:block w-1/5 pr-4 ${
          className={`hidden md:block w-1/5 pr-4  ${
            darkMode ? "border-gray-700" : "border-gray-400"
          } sticky top-[64px] h-[calc(100vh-64px)]`}
          }`}
          style={{ minWidth: 0 }}
        >
          <div className="h-full overflow-y-auto hide-scrollbar">
            <Category scrollThreshold={10} />
          </div>
        </div> */}

        <aside className="hidden md:block w-1/5">
          <Category scrollThreshold={10} />
        </aside>

        {/* Middle - Scrollable Main News */}
        {/* <div className="w-full md:w-3/5 flex md:border-[1px] md:border-black/10 rounded-md flex-col gap-4 h-fit overflow-y-auto hide-scrollbar"> */}
        <div className="w-full md:w-3/5 flex md:border-[1px] md:border-black/10 rounded-md flex-col gap-4 h-fit overflow-y-hidden hide-scrollbar">
          {/* <div className="w-full md:w-3/5 flex flex-col gap-4 h-full md:border-[1px] md:border-black/10  mb-4 h-[calc(100vh-64px)] overflow-y-auto hide-scrollbar"> */}
          <div className={`w-full overflow-hidden`}>
            {/* Main Container */}
            <div
              className={`md:p-2 rounded-md w-full max-w-4xl mx-auto mt-0 relative transition-colors duration-300 ${
                // className={`md:p-2 sm:p-6 rounded-md w-full max-w-4xl mx-auto mt-0 relative transition-colors duration-300 ${
                darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
              }`}
            >
              <TrendingTopics category={isTopCategory ? undefined : category} />
              {/* Separator */}
              <div
                className={`h-[1px] sm:h-[2px] border-b mb-4 ${
                  darkMode ? "border-gray-700" : "border-gray-400"
                }`}
              ></div>

              {/* Heading above image/video */}
              <div className="w-full py-3 border-b border-gray-300 dark:border-gray-700">
                <h2
                  className="text-white text-base md:text-xl font-semibold leading-snug mb-2 cursor-pointer focus:ring-[#FF0009] transition-colors duration-200 pointer-events-auto"
                  style={{ color: darkMode ? "#fff" : "#222" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(
                      `/${topArticle?.category[0]?.slug}/${topArticle?.slug}`
                    );
                  }}
                >
                  <span className="text-[#FF0009]">
                    {topArticle?.coloredHeading}:
                  </span>{" "}
                  {topArticle?.restHeading}
                </h2>
              </div>

              <section
                className={`relative w-full h-fit  md:h-fit rounded-md overflow-hidden shadow-md transition-colors duration-300 ${
                  // className={`relative w-full h-[260px] md:h-[400px] rounded-md overflow-hidden shadow-md transition-colors duration-300 ${
                  darkMode ? "bg-zinc-900" : "bg-gray-100"
                }`}
                onClick={() =>
                  topArticle &&
                  navigate(
                    `/${topArticle?.category[0]?.slug}/${topArticle?.slug}`
                  )
                }
              >
                {topArticle?.Live && (
                  <div className="absolute animate-pulse flex items-center gap-2 z-10 top-3 right-4 px-2 py-1 rounded-full h-fit w-fit text-white text-xs bg-white/15">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    Live
                  </div>
                )}

                {/* Image or Video */}
                {topArticle?.video?.endsWith(".mp4") ? (
                  <div
                    className="w-full h-full relative cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(
                        `/${topArticle?.category[0]?.slug}/${topArticle?.slug}`
                      );
                    }}
                  >
                    <video
                      src={getImageUrl(topArticle.video)}
                      controls={false}
                      muted
                      playsInline
                      preload="metadata"
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <Play className="w-14 h-14 text-white/90 drop-shadow-lg" />
                    </div>
                    {/* Overlay top article title on video */}
                    {/* {topArticle?.articleTitle && (
                      <div className="absolute bottom-0 left-0 w-full text-center py-2 text-lg font-bold text-red-700 z-30">
                        {topArticle.articleTitle}
                      </div>
                    )} */}
                  </div>
                ) : topArticle?.coverImage ? (
                  <div
                    className="w-full h-full relative cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(
                        `/${topArticle?.category[0]?.slug}/${topArticle?.slug}`
                      );
                    }}
                  >
                    <img
                      src={getOptimizedImageUrl(topArticle?.coverImage, 800, 85)}
                      srcSet={getResponsiveSrcSet(topArticle?.coverImage, [400, 800, 1200, 1600], 85)}
                      sizes={getResponsiveSizes('article-main')}
                      alt="main news"
                      className="w-full h-full object-contain"
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                    {/* Overlay top article title on image */}
                    {/* {topArticle?.articleTitle && (
                      <div className="absolute bottom-0 left-0 w-full text-center py-2 text-lg font-bold text-white z-30">
                        {topArticle.articleTitle}
                      </div>
                    )} */}
                  </div>
                ) : (
                  <div className="w-full h-full bg-gray-300 dark:bg-gray-700 shimmer animate-pulse"></div>
                )}

                <div className="absolute inset-0 bg-black/50 pointer-events-none"></div>
              </section>


              {/* Social Media Sharing Buttons and Category Info - Only show when topArticle is loaded */}
              {topArticle && (
                <div className="flex py-2 justify-between items-center w-full gap-1">
                  {/* Category and City Information */}
                  <div className="flex justify-between items-center px-2  flex-wrap gap-2">
                    {topArticle?.city?.name &&
                      String(topArticle.city.name).toLowerCase() !== "global" && (
                        <p
                          className={`flex items-center gap-1 text-sm font-medium w-fit text-xs px-3 py-1.5 rounded-full shadow-sm transition-all duration-200 cursor-pointer hover:scale-105 ${
                            darkMode
                              ? "bg-zinc-800 text-gray-300 hover:bg-zinc-700"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                          style={{
                            backgroundColor: darkMode
                              ? "#27272a"
                              : `${topArticle?.category?.[0]?.color || "#f97316"}20`,
                            color: darkMode ? "#d1d5db" : topArticle?.category?.[0]?.color || "#f97316",
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (topArticle?.city?._id && topArticle?.city?.state?._id) {
                              navigate(`/local/${topArticle.city.state._id}/${topArticle.city._id}`);
                            }
                          }}
                          title={`${topArticle?.city?.name} की सभी खबरें देखें`}
                        >
                          {topArticle?.city?.name}
                          <span className="text-gray-400 ml-1">›</span>
                        </p>
                      )}

                    {topArticle?.category?.[0]?.name &&
                      String(topArticle.category[0].name).toLowerCase() !== "global" && (
                        <p
                          className={`text-sm font-medium py-1 w-fit rounded-md px-2 !text-black ${
                            darkMode
                              ? "!bg-zinc-800 !text-gray-300"
                              : "!bg-gray-100 !text-gray-600"
                          }`}
                          style={{
                            backgroundColor: darkMode
                              ? "#27272a"
                              : `${topArticle?.category?.[0]?.color || "#f97316"}20`,
                            color: darkMode ? "#d1d5db" : topArticle?.category?.[0]?.color || "#f97316",
                          }}
                        >
                          {topArticle?.category?.[0]?.name}
                        </p>
                      )}
                  </div>


                  <div className=" flex items-center gap-1">
                    <div
                      onClick={openTopFacebookShare}
                      className="hidden md:flex hover:bg-[#4eb2da] rounded-full p-2 transition-all text-slate-600 hover:text-white cursor-pointer"
                      title="Share on Facebook"
                    >
                      <FaFacebookF className="h-5 w-5" />
                    </div>
                    <div
                      onClick={openTopXShare}
                      className="hidden md:flex hover:bg-[#4eb2da] rounded-full p-2 transition-all text-slate-600 hover:text-white cursor-pointer"
                      title="Share on X"
                    >
                      <FaXTwitter className="h-5 w-5" />
                    </div>
                    <div
                      onClick={copyTopLink}
                      className="hidden md:flex hover:bg-black rounded-full p-2 transition-all text-slate-600 hover:text-white cursor-pointer"
                      title="Copy link"
                    >
                      <IoLinkOutline className="h-5 w-5 -rotate-45" />
                    </div>
                    <button
                      onClick={openTopWhatsappShare}
                      className="flex md:hidden items-center gap-1 text-green-600 text-xs font-medium"
                      // className="flex md:hidden items-center gap-1 text-green-600 text-xs font-medium"
                    >
                      <FaWhatsapp size={16} />
                      <span className="">शेयर</span>
                    </button>
                  </div>

                  
                </div>
              )}

              {/* Social Media Sharing Buttons - Mobile */}
              {/* <div className="md:hidden py-2 flex justify-between items-center w-full px-2">
                
              </div> */}

              
            </div>

            <section
              className={`py-8 md:px-2 transition-colors duration-300 ${
                darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
              }`}
            >
              <div className="space-y-4">
                {articles.length > 0 ? (
                  articles.length > 25 ? (
                    <VirtualList
                      items={articles}
                      // itemHeight={120}
                      // overscan={6}
                      // height="100vh"
                      // height="calc(100vh - 520px)"
                      topArticle={topArticle}
                      renderItem={(item) => (
                        <ArticlesCard
                          data={item}
                          selectedCities={selectedCities}
                          selectedStates={selectedStates}
                        />
                      )}
                    />
                  ) : (
                    renderArticlesWithAds(articles)
                  )
                ) : (
                  <ArticleListSkeleton count={10} />
                )}
              </div>
            </section>
          </div>
        </div>

        {/* Right - Sticky Panel */}
        <div
          className={`hidden md:block w-1/4 pl-4 sticky top-20  ${
            // className={`hidden md:block w-1/4 pl-4 ${
            darkMode ? "border-gray-700" : "border-gray-400"
          } `}
          // } sticky top-[64px] h-[calc(100vh-64px)]`}
          style={{ minWidth: 0 }}
        >
          {/* <div className="h-full hide-scrollbar overflow-y-auto"> */}
          <RightPanel displayLocation="right" />
          {/* </div> */}
        </div>
      </div>

      {/* Create Post Button (always visible at bottom-right) */}
      <div className="fixed bottom-20 md:bottom-6 right-2 md:right-6 z-[9999] pointer-events-auto">
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-[#FF0009] hover:bg-[#FF0009] text-white px-4 py-2 rounded-full shadow-xl flex text-xs md:text-sm items-center gap-2"
          aria-label="Create post"
        >
          नया पोस्ट बनाएं
        </button>
      </div>

      {/* Create Post Modal */}
      {showCreateModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
        >
          {/* overlay */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowCreateModal(false)}
          />
          {/* modal panel */}
          <div
            className={`relative z-10 w-full max-w-4xl min-h-[400px] mx-auto rounded-lg overflow-hidden shadow-xl transform transition-all ${
              darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="text-lg font-semibold">नया पोस्ट बनाएं</h3>
              <button
                aria-label="Close"
                onClick={() => setShowCreateModal(false)}
                className="text-sm px-2 py-1 rounded cursor-pointer hover:bg-gray-200/20"
              >
                ✕
              </button>
            </div>

            <div className="p-4 max-h-[70vh] overflow-y-auto hide-scrollbar">
              <PostForm
                onSuccess={() => {
                  setShowCreateModal(false);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Feedback Button */}
      <div className="fixed bottom-4 right-4 md:static">
        <FeedbackButton />
      </div>

      {/* Footer */}
      <Footer />

      {/* Top media modal */}
      {showTopModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80">
          <div className="relative w-full h-full flex items-center justify-center">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowTopModal(false);
                setTopModalSrc(null);
                setTopModalType(null);
              }}
              className="absolute top-6 left-6 z-50 px-3 py-2 bg-white/10 text-white rounded-md backdrop-blur-sm hover:bg-white/20"
            >
              Back
            </button>

            <div className="absolute top-6 right-6 z-50 flex gap-3">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openTopFacebookShare(e);
                }}
                className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
                aria-label="Share on Facebook"
              >
                <Facebook />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openTopXShare(e);
                }}
                className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
                aria-label="Share on X"
              >
                <Twitter />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  copyTopLink(e);
                }}
                className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
                aria-label="Copy link"
              >
                <Link2 />
              </button>
            </div>

            <div className="w-full h-full flex items-center justify-center p-4">
              {topModalType === "video" ? (
                <video
                  src={topModalSrc}
                  controls
                  autoPlay
                  className="max-w-full max-h-[92vh] bg-black"
                />
              ) : (
                <img
                  src={topModalSrc}
                  alt="top media"
                  className="max-w-full max-h-[92vh] object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
