// Home.jsx
import React, { useContext, useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Banner from "../components/Banner";
import Category from "../components/Category";
import MainNewsSection from "../components/MainNewsSection";
import RightPanel from "../components/RightPanel";
import Footer from "../components/Footer";
import { ThemeContext } from "../components/ThemeContext";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchTrendingTopics,
  selectTrendingPagination,
  selectTrendingStatus,
  selectTrendingTopics,
} from "../store/Slices/trendingTopicsSlice";
import {
  fetchArticles,
  getArticleByCategory,
  getArticleDetails,
  selectArticles,
} from "../store/Slices/articleSlice";
import { isPublishedArticle } from "../utils/articleUtils";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronRight, Facebook, Link2, Play, Twitter } from "lucide-react";
import TrendingTopics from "../components/TrendingTopics";
import ArticlesCard, { ArticlesCardSkeleton } from "../components/ArticlesCard";
import Advertisement from "../components/Advertisement";

const Image_BaseUrl = import.meta.env.VITE_IMAGE_URL;

const ArticalsByCategory = () => {
  const { darkMode } = useContext(ThemeContext);
  const dispatch = useDispatch();

  const pagination = useSelector(selectTrendingPagination);
  const [data, setData] = useState(null);
  const [topArticle, setTopArticle] = useState(null);
  const articles = useSelector(selectArticles);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const mainSectionRef = useRef(null);

  const navigate = useNavigate();

  let params = useParams();
  const category = params.category;

  // treat these slugs as top-category
  const isTopCategory =
    !!category && ["top", "top-news", "topnews"].includes(category.toLowerCase());

  const getDetails = async (nextPage = 1) => {
    try {
      if (nextPage === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await dispatch(
        getArticleByCategory({ ...pagination, category, page: nextPage })
      );
      const fetched = response?.payload?.articles || [];
      //console.log("articles by category  ====>", response);
      // store fetched raw data but determine topArticle from published items
      if (nextPage === 1) {
        setData(fetched);
      } else {
        setData((prev) => [...(prev || []), ...fetched]);
      }
      setHasMore(fetched.length > 0);
      // Only set topArticle when viewing the top category
      if (isTopCategory && fetched.length > 0) {
        const published = fetched.filter(isPublishedArticle);
        const topArticles = published.filter((item) => item.Top === true);
        // only set topArticle when explicitly Top
        setTopArticle(topArticles[0] || null);
      } else {
        setTopArticle(null);
      }
    } catch (error) {
      //console.log("error : ", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    // Prefer store articles when available, otherwise fall back to locally fetched data
    //console.log("Articles Updated ==> ", articles);
    const source = articles && articles.length > 0 ? articles : data;
    // Only pick/set topArticle when viewing the top category (prefer published)
    if (isTopCategory && source && source.length > 0) {
      //console.log("Source for top article ==> ", source);
      const published = source.filter(isPublishedArticle);
      const topArticles = published.filter((item) => item.Top === true);
      //console.log("Filtered Top Articles ==> ", topArticles);
      setTopArticle(topArticles[0] || null);
    } else {
      setTopArticle(null);
    }
  }, [articles, data, isTopCategory]);

  // Infinite scroll handler - using window scroll
  useEffect(() => {
    const handleScroll = () => {
      if (!hasMore || loadingMore) return;
      const scrollThreshold = 200;
      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const clientHeight = window.innerHeight;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      if (distanceFromBottom < scrollThreshold) {
        setPage((prev) => {
          const next = prev + 1;
          getDetails(next);
          return next;
        });
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [hasMore, loadingMore, data?.length, params?.category]);

  // prepare listToRender: if top category exclude the topArticle from the list
  const source = data || (articles && articles.length > 0 ? articles : []);
  const listToRender = (() => {
    if (!source || source.length === 0) return [];
    // only show published items
    const published = source.filter(isPublishedArticle);

    // For top category: show only items explicitly marked Top === true.
    // Exclude the featured topArticle (if present) to avoid duplication.
    if (isTopCategory) {
      const topItems = published.filter((it) => it.Top === true);
      if (topArticle) {
        const topId = topArticle._id || topArticle.id || topArticle.url;
        return topItems.filter((it) => (it._id || it.id || it.url) !== topId);
      }
      return topItems;
    }

    // Default: show all published items for non-top categories
    return published;
  })();

  useEffect(() => {
    setPage(1);
    getDetails(1);
  }, [dispatch, category]);

  return (
    <div
      className={`${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
        } flex flex-col min-h-screen`}
    >
      <Navbar />

      <div className="hidden md:block">
        <Banner category={category} />
      </div>

      {/* Category - Mobile horizontal scroll */}
      <div className="md:hidden overflow-x-auto">
        {/* <div className="md:hidden pl-4 overflow-x-auto"> */}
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
      <div className="container max-w-7xl mx-auto flex flex-col mt-4 md:flex-row flex-1 gap-4">
        {/* <div className="container max-w-7xl mx-auto px-4 flex flex-col md:flex-row flex-1 gap-4 mt-4"> */}
        <div
          className={`hidden md:block w-1/5 pr-4  ${darkMode ? "border-gray-700" : "border-gray-400"
            }`}
        >
          <Category scrollThreshold={10} />
        </div>

        {/* Middle - Main News */}
        <div
          className="w-full md:w-3/5 flex flex-col gap-4 h-full md:border-[1px] md:border-black/10 mb-4"
          ref={mainSectionRef}
        >
          <div className={`w-full`}>
            {/* Main Container */}
            <div
              className={`md:p-6 rounded-md  w-full max-w-4xl mx-auto mt-0 relative transition-colors duration-300 ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
                }`}
            >
              {/* Pass undefined for top-category (global trends), otherwise pass category.
            When category is provided TrendingTopics will render only the breadcrumb. */}
              <TrendingTopics category={isTopCategory ? undefined : category} />

              {/* Separator */}
              <div
                className={` hidden md:flex h-[1px] sm:h-[2px] border-b mb-4 ${darkMode ? "border-gray-700" : "border-gray-400"
                  }`}
              ></div>
              {/* Show top cover only for top category */}
              {isTopCategory && topArticle ? (
                <section
                  className={`relative w-full h-[260px] md:h-[400px] rounded-md overflow-hidden transition-colors duration-300 ${darkMode ? "bg-zinc-900" : "bg-gray-100"
                    }`}
                >
                  {topArticle?.Live && (
                    <div className="absolute animate-pulse flex items-center gap-2 z-10 top-3 right-4 px-2 py-1 rounded-full  h-fit w-fit text-white text-xs bg-white/15">
                      <div className="h-3 w-3 rounded-full bg-red-500" />
                      Live
                    </div>
                  )}


                  {/* Use first category for color if array */}
                  <img
                    src={Image_BaseUrl + "/" + topArticle?.coverImage}
                    alt="main news4"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50"></div>
                  <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-6">
                    <h2 className="text-white text-base md:text-xl font-semibold leading-snug mb-2 cursor-pointer focus:ring-[#FF0009] transition-colors duration-200">
                      {topArticle?.articleTitle}
                    </h2>
                  </div>
                </section>
              ) : null}
            </div>
            <section
              className={`py-4 px-2 md:px-10 transition-colors duration-300 ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
                }`}
            >
              <div className="space-y-4">
                {loading ? (
                  // Show skeleton loading
                  <>
                    <ArticlesCardSkeleton />
                    <ArticlesCardSkeleton />
                    <ArticlesCardSkeleton />
                    <ArticlesCardSkeleton />
                    <ArticlesCardSkeleton />
                  </>
                ) : listToRender.length > 0 ? (
                  listToRender.map((item, index) => (
                    <React.Fragment key={item._id || item.id || item.url || index}>
                      <ArticlesCard data={item} routeCategorySlug={category} />
                      {(index + 1) % 3 === 0 && (
                        <div className="py-4">
                          <Advertisement placement={`list-${Math.floor((index + 1) / 3)}`} />
                        </div>
                      )}
                    </React.Fragment>
                  ))
                ) : (
                  <div className="h-48 flex flex-col items-center justify-center gap-3">
                    <svg
                      className={`w-16 h-16 ${darkMode ? "text-gray-600" : "text-gray-300"}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <p className={`text-lg font-medium ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                      कोई लेख नहीं मिला
                    </p>
                  </div>
                )}
                {!hasMore && listToRender.length > 0 && (
                  <div className={`text-center py-6 flex flex-col items-center gap-2 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                    <div className="flex items-center gap-2">
                      <div className={`h-px w-12 ${darkMode ? "bg-gray-700" : "bg-gray-300"}`}></div>
                      <span className="text-sm font-medium">और कोई लेख नहीं</span>
                      <div className={`h-px w-12 ${darkMode ? "bg-gray-700" : "bg-gray-300"}`}></div>
                    </div>
                  </div>
                )}
                {loadingMore && (
                  <>
                    <ArticlesCardSkeleton />
                    <ArticlesCardSkeleton />
                    <ArticlesCardSkeleton />
                  </>
                )}
              </div>
            </section>
          </div>{" "}
        </div>

        {/* Right - Panel */}
        <div
          className={`hidden md:block w-1/4 pl-4 ${darkMode ? "border-gray-700" : "border-gray-400"
            }`}
        >
          <RightPanel />
        </div>
      </div>

      {/* Feedback Button */}
      {/* <div className="fixed bottom-4 right-4 md:static">
        <FeedbackButton />
      </div> */}

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default ArticalsByCategory;
