// Home.jsx
import React, { useContext, useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Banner from "../components/Banner";
import Category from "../components/Category";
import MainNewsSection from "../components/MainNewsSection";
import FeedbackButton from "../components/FeedbackButton ";
import RightPanel from "../components/RightPanel";
import Footer from "../components/Footer";
import { ThemeContext } from "../components/ThemeContext";
import { useDispatch, useSelector } from "react-redux";
import { selectTrendingPagination } from "../store/Slices/trendingTopicsSlice";
import { selectCurrentUser } from "../store/Slices/authSlice";
import {
  getArticleByCategory,
  getArticleByCityAndState,
  selectArticles,
} from "../store/Slices/articleSlice";
import {
  selectStates,
  selectCities,
} from "../store/Slices/stateCity";
import { isPublishedArticle } from "../utils/articleUtils";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ChevronRight, Facebook, Link2, Play, Twitter } from "lucide-react";
import TrendingTopics from "../components/TrendingTopics";
import ArticlesCard, { ArticlesCardSkeleton } from "../components/ArticlesCard";
import VirtualList from "../components/VirtualList";
import Advertisement from "../components/Advertisement";
import StateAndCity from "../components/StateCitys";

const trendingTopics = [
  "ट्रेंडिंग",
  "RSS के 100 साल",
  "Women's World Cup",
  "देश",
  "मानसून अपडेट",
];
const Image_BaseUrl = import.meta.env.VITE_CDN_URL;
// const Image_BaseUrl = import.meta.env.VITE_IMAGE_URL;

const ArticlesByStateCity = () => {
  const { darkMode } = useContext(ThemeContext);
  const dispatch = useDispatch();

  const pagination = useSelector(selectArticles);
  const [data, setData] = useState([]); // Initialize as array
  const [topArticle, setTopArticle] = useState(null);
  const articles = useSelector(selectArticles);
  const currentUser = useSelector(selectCurrentUser) || {};
  const { selectedCities = [], selectedStates = [] } = currentUser;
  const states = useSelector(selectStates);
  const cities = useSelector(selectCities);

  let params = useParams();
  const routeCategorySlug = params.category; // may be undefined

  // Get stateId from navigation state if available
  const location = useLocation();
  const passedStateId = location.state?.stateId;

  // Map slugs to IDs, prefer passedStateId
  const stateId = passedStateId ||
    states.find(s => s.slug === params.state)?._id;
  const cityId = cities.find(c => c.slug === params.city)?._id;

  //console.log("params are ===> ", params);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const mainSectionRef = useRef(null);
  const loadingRef = useRef(false); // Additional ref to prevent race conditions

  const getDetails = async (nextPage = 1) => {
    //console.log("[getDetails] Called with page:", nextPage);
    if (loadingRef.current) {
      //console.log("[getDetails] Already loading, skipping.");
      return;
    }
    loadingRef.current = true;
    if (nextPage === 1) {
      setIsLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const response = await dispatch(
        getArticleByCityAndState({
          ...pagination,
          state: stateId,
          city: cityId,
          page: nextPage,
        })
      );
      const fetched = response?.payload?.articles || [];
      //console.log("[getDetails] Articles fetched:", fetched.length);
      const pinned = fetched.filter((a) => a.pinToTop == true || a.live == true);
      const others = fetched.filter((a) => !(a.pinToTop == true || a.live == true));
      if (nextPage === 1) {
        setData([...pinned, ...others].filter(isPublishedArticle));
        //console.log("[getDetails] Set new data:", [...pinned, ...others].filter(isPublishedArticle));
      } else {
        setData((prev) => {
          const newData = [...(prev || []), ...[...pinned, ...others].filter(isPublishedArticle)];
          //console.log("[getDetails] Appended data, total:", newData.length);
          return newData;
        });
      }
      setHasMore(fetched.length > 0);
      //console.log("[getDetails] hasMore:", fetched.length > 0);
    } catch (error) {
      //console.error("[getDetails] Error:", error);
      setHasMore(false);
    } finally {
      setIsLoading(false);
      setLoadingMore(false);
      loadingRef.current = false;
      //console.log("[getDetails] Loading finished");
    }
  };

  useEffect(() => {
    if (articles && articles.length > 0) {
      const topArticles = articles.filter((item) => item.Top === true);
      //console.log("Filtered Top Articles ==> ", topArticles);
      // Only use explicit Top articles for the top slot
      setTopArticle(topArticles[0] || null);
    }
  }, [articles]);

  useEffect(() => {
    //console.log("[useEffect] Params changed:", params);
    setPage(1);
    setHasMore(true);
    setData([]); // Reset to array
    loadingRef.current = false;
    getDetails(1);
  }, [dispatch, stateId, cityId]);

  // Infinite scroll handler - using window scroll
  useEffect(() => {
    const handleScroll = () => {
      if (!hasMore || loadingRef.current) return;
      const scrollThreshold = 200;
      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const clientHeight = window.innerHeight;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      if (distanceFromBottom < scrollThreshold) {
        setPage((prevPage) => {
          const nextPage = prevPage + 1;
          getDetails(nextPage);
          return nextPage;
        });
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [hasMore, data.length, stateId, cityId]);

  // Helper to pick correct category for each article
  const getActiveCategory = (article) => {
    const cats = Array.isArray(article.category) ? article.category : [];
    if (routeCategorySlug) {
      const match = cats.find((cat) => cat.slug === routeCategorySlug);
      if (match) return match;
    }
    return cats[0] || null;
  };

  return (
    <div
      className={`${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
        } flex flex-col min-h-screen`}
    >
      <Navbar />

      <div className="hidden md:block">
        <Banner />
      </div>

      {/* Category - Mobile horizontal scroll */}
      <div className={`sticky top-14 z-[1000] md:hidden no-scrollbar md:pl-4 md:mt-2 ${darkMode ? "bg-[#18181B]" : "bg-[#FAFAFA]"} overflow-x-auto `}>
        <Category mobile />
      </div>

      {/* Main content */}
      <div className="container max-w-7xl mb-4 mx-auto flex flex-col md:flex-row flex-1 md:gap-2 lg:gap-2 md:mt-4">
        <div
          className={`hidden md:block w-1/5 pr-4 ${darkMode ? "border-gray-700" : "border-gray-400"
            }`}
        >
          <Category />
        </div>

        {/* Middle - Main News */}
        <div
          className="w-full md:w-3/5 md:border-[1px] md:border-black/10 flex flex-col"
        >
          <div
            ref={mainSectionRef}
            className="flex-1"
          >
            {/* Set global article title for breadcrumb */}
            {data?.length > 0 && (
              <script
                dangerouslySetInnerHTML={{
                  __html: `window.__ARTICLE_TITLE__ = ${JSON.stringify(data[0]?.restHeading || "")};`,
                }}
              />
            )}
            {/* Main Container */}
            <div
              className={`p-2 lg:p-6 rounded-md w-full max-w-4xl mx-auto mt-0 relative transition-colors duration-300 ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
                }`}
            >
              <StateAndCity />
              {/* Separator */}
              <div
                className={`h-[1px] sm:h-[2px] border-b ${darkMode ? "border-gray-700" : "border-gray-400"
                  }`}
              ></div>
            </div>

            <section
              className={`pb-8 py-2 px-4 lg:px-10 transition-colors duration-300 ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
                }`}
            >
              <div className="space-y-4">
                {data?.length > 0 ? (
                  data.map((item, index) => (
                    <React.Fragment
                      key={item?.slug || item?._id || item?.id || `sc-${index}`}
                    >
                      <ArticlesCard
                        data={{
                          ...item,
                          category: getActiveCategory(item)
                            ? [getActiveCategory(item)]
                            : item.category,
                        }}
                        selectedCities={selectedCities}
                        selectedStates={selectedStates}
                        routeCategorySlug={routeCategorySlug}
                      />
                      {(index + 1) % 3 === 0 && (
                        <div className="py-4">
                          <Advertisement placement="list-every-3" />
                        </div>
                      )}
                    </React.Fragment>
                  ))
                ) : (
                  !isLoading && (
                    <div className="text-center py-4">कोई रिजल्ट नहीं मिला</div>
                  )
                )}
                {!hasMore && data?.length > 0 && (
                  <div className="text-center py-4 text-gray-400">No more articles</div>
                )}
                {isLoading && (
                  <>
                    <ArticlesCardSkeleton />
                    <ArticlesCardSkeleton />
                    <ArticlesCardSkeleton />
                  </>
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
          </div>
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
      <div className="fixed bottom-4 right-4 md:static">
        <FeedbackButton />
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default ArticlesByStateCity;