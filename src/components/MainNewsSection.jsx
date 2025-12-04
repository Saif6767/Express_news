import React, { useContext, useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  Play,
  Facebook,
  Twitter,
  Link2,
  ChevronLeft,
} from "lucide-react";
import { ThemeContext } from "./ThemeContext";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchTrendingTopics,
  selectTrendingPagination,
  selectTrendingStatus,
  selectTrendingTopics,
} from "../store/Slices/trendingTopicsSlice";
import {
  fetchArticles,
  getArticleDetails,
  selectArticles,
} from "../store/Slices/articleSlice";
import { useNavigate, useParams } from "react-router-dom";

const Image_BaseUrl = import.meta.env.VITE_IMAGE_URL;

export default function MainNewsSection() {
  const { darkMode } = useContext(ThemeContext);
  const dispatch = useDispatch();
  const [data, setData] = useState(null);
  const topics = useSelector(selectTrendingTopics);
  const status = useSelector(selectTrendingStatus);
  const [topArticle, setTopArticle] = useState(null);
  const articles = useSelector(selectArticles);
  const pagination = useSelector(selectTrendingPagination);
  const scrollRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  let params = useParams();
  const category = params.category;
  const articleId = params.id;

  // treat these as top-category slugs
  const isTopCategory =
    !!category && ["top", "top-news", "topnews"].includes(category.toLowerCase());

  //console.log("category ==> ", category);
  //console.log("articleId ==> ", articleId);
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

  const getDetails = async () => {
    try {
      const response = await dispatch(getArticleDetails(articleId));
      //console.log("action ()()() =====>", response);
      setData(response?.payload);
    } catch (error) {
      //console.log("error : ", error);
    }
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;

    setShowLeftArrow(el.scrollLeft > 0);
    setShowRightArrow(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  };
  //console.log("topics ==> ", topics);
  //console.log("articals ==> ", articles);

  useEffect(() => {
    dispatch(fetchTrendingTopics({ page: 1, limit: 10 }));
    dispatch(fetchArticles({ page: 1, limit: 100 }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Only pick topArticle when viewing top category
    if (isTopCategory && articles && articles.length > 0) {
      const topArticles = articles.filter((item) => item.Top === true);
      //console.log("Filtered Top Articles ==> ", topArticles);
      // Only set the topArticle if it's explicitly marked as Top
      setTopArticle(topArticles[0] || null);
    } else {
      setTopArticle(null);
    }
  }, [articles, isTopCategory]);

  // build list to render (exclude topArticle when top category to avoid duplicate)
  const sourceArticles = Array.isArray(articles) ? articles : [];
  const listToRender = (() => {
    if (!isTopCategory || !topArticle) return sourceArticles;
    const topId = topArticle._id || topArticle.id || topArticle.url;
    return sourceArticles.filter((it) => (it._id || it.id || it.url) !== topId);
  })();

  useEffect(() => {
    handleScroll();
    window.addEventListener("resize", handleScroll);
    return () => window.removeEventListener("resize", handleScroll);
  }, []);
  useEffect(() => {
    getDetails();
  }, [dispatch, articleId]);
  // const articles = [
  //   {
  //     title:
  //       "जयती घोष का कॉलम: पूरी दुनिया में निवेश के नए पैटर्न उभरकर सामने आ रहे हैं",
  //     category: "ऑपिनियन",
  //     authorImg: "https://via.placeholder.com/100x100",
  //   },
  //   {
  //     title:
  //       "शीला भट्ट का कॉलम: ट्रंप की मनमानी ने हमारे लिए नई मुश्किलें खड़ी कीं",
  //     category: "ऑपिनियन",
  //     authorImg: "https://via.placeholder.com/100x100",
  //   },
  //   {
  //     title:
  //       "दत्तात्रेय होसबाले का कॉलम: संघ की यात्रा में कई लोग सहयोगी रहे हैं",
  //     category: "ऑपिनियन",
  //     authorImg: "https://via.placeholder.com/100x100",
  //   },
  // ];

  const news = {
    title:
      "तमिलनाडु, एमपी के बाद केरल में कोल्ड्रफ कफ सिरप बैन: छिंदवाड़ा में 11 बच्चों की मौत; राजस्थान में तीसरी मौत, मंत्री बोले - दवा वजह नहीं",
    image: "https://via.placeholder.com/800x450",
    time: "0:55",
  };

  return (
    <div className={`w-full`}>
      {/* Main Container */}
      <div
        className={`p- sm:p-6 rounded-md shadow-md w-full max-w-4xl mx-auto mt-0 relative transition-colors duration-300 ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
          }`}
      >
        {/* Trending Topics */}
        {isTopCategory && (
          <div className="relative w-full flex items-center">
            <span
              className={`flex mb-2  items-center text-[#FF0009] gap-1 px-3 py-1 rounded-full  text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors duration-200 `}
            >
              ट्रेंड्स
              {showLeftArrow && (
                <ChevronLeft
                  onClick={scrollLeft}
                  size={20}
                  className={
                    darkMode ? "text-white" : "text-black sm:text-[14px]"
                  }
                />
              )}
            </span>
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="hidden pr-10 hide-scrollbar  md:flex gap-2 overflow-x-auto mb-2 no-scrollbar px-1"
            >
              {topics.map((topic, idx) => {
                return (
                  <span
                    key={idx}
                    className={`flex items-center gap-1 px-3 py-1 rounded-full border text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors duration-200 ${darkMode
                      ? "bg-zinc-800 border-gray-700 hover:bg-zinc-700"
                      : "bg-gray-100 border-gray-300 hover:bg-gray-200"
                      }`}
                  >
                    {topic.name}
                    {topics.includes(topic) && (
                      <ChevronRight
                        size={12}
                        className={
                          darkMode ? "text-white" : "text-black sm:text-[14px]"
                        }
                      />
                    )}
                  </span>
                );
              })}
            </div>
            {showRightArrow && (
              <div
                onClick={scrollRight}
                className="absolute pb-2  right-0 top-0 rounded-l-lg bg-white h-full w-fit px-2 flex justify-center items-center"
              >
                <ChevronRight
                  size={20}
                  className={
                    darkMode ? "text-white" : "text-black sm:text-[14px]"
                  }
                />
              </div>
            )}
          </div>

        )}

        {/* Separator */}
        <div
          className={`h-[1px] sm:h-[2px] border-b mb-4 ${darkMode ? "border-gray-700" : "border-gray-400"
            }`}
        ></div>

        {/* Video-style Main News */}
        {articleId ? (
          <section>
            <h2 className="text-xl font-semibold mb-6">{data?.articleTitle}</h2>
            <div
              className={`relative w-full h-[260px] md:h-[400px] rounded-md overflow-hidden shadow-md transition-colors duration-300 ${darkMode ? "bg-zinc-900" : "bg-gray-100"
                }`}
            >
              {topArticle?.Live && (
                <div
                  className="absolute animate-pulse
 flex items-center gap-2 z-10 top-3 right-4 px-2 py-1 rounded-full  h-fit w-fit text-white text-xs bg-white/15"
                >
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  Live
                </div>
              )}
              <img
                src={Image_BaseUrl + "/" + data?.coverImage}
                alt="main neghjws"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/50"></div>
              <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-6">
                <h2 className="text-white text-base md:text-xl font-semibold leading-snug mb-2 cursor-pointer focus:ring-[#FF0009] transition-colors duration-200">
                  {data?.articleTitle}
                </h2>
                <div className="flex items-center gap-2 text-gray-200">
                  <div className="w-10 h-10 flex items-center justify-center bg-black/40 rounded-full border border-white/30 cursor-pointer hover:scale-110 transition">
                    <Play className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm">{news.time}</span>
                </div>
              </div>
            </div>

            <div
              className="mt-6"
              dangerouslySetInnerHTML={{ __html: data?.content }}
            />
          </section>
        ) : (
          // Only render the large top cover when on top category
          isTopCategory && topArticle ? (
            <section
              className={`relative w-full h-[260px] md:h-[400px] rounded-md overflow-hidden shadow-md transition-colors duration-300 ${darkMode ? "bg-zinc-900" : "bg-gray-100"
                }`}
            >
              {topArticle?.Live && (
                <div className="absolute animate-pulse flex items-center gap-2 z-10 top-3 right-4 px-2 py-1 rounded-full  h-fit w-fit text-white text-xs bg-white/15">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  Live
                </div>
              )}
              <img
                src={Image_BaseUrl + "/" + topArticle?.coverImage}
                alt="main news1"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/50"></div>
              <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-6">
                <h2 className="text-white text-base md:text-xl font-semibold leading-snug mb-2 cursor-pointer focus:ring-[#FF0009] transition-colors duration-200">
                  {topArticle?.articleTitle}
                </h2>
                <div className="flex items-center gap-2 text-gray-200">
                  <div className="w-10 h-10 flex items-center justify-center bg-black/40 rounded-full border border-white/30 cursor-pointer hover:scale-110 transition">
                    <Play className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm">{news.time}</span>
                </div>
              </div>
            </section>
          ) : null
        )}
      </div>

      {/* Articles Section */}
      {!articleId && (
        <section
          className={`py-8 px-4 md:px-10 transition-colors duration-300 ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
            }`}
        >
          <div className="space-y-6">
            {listToRender.map((item, index) => (
              <div
                key={item._id || item.id || item.url || index}
                onClick={() => navigate(`${item?.category?._id}/${item?._id}`)}
                className={`flex flex-col md:flex-row items-start justify-between gap-4 border-b pb-4 ${darkMode ? "border-zinc-700" : "border-gray-300"
                  }`}
              >
                <div className="flex-1">
                  <p
                    className={`text-sm font-medium px-2 py-1 w-fit rounded-md mb-2 ${darkMode
                      ? "bg-zinc-800 text-gray-300"
                      : "bg-gray-100 text-gray-600"
                      }`}
                  >
                    {item?.category?.name}
                  </p>
                  <h3 className="text-lg md:text-xl font-semibold leading-snug hover:text-[#FF0009] cursor-pointer transition">
                    {item.articleTitle}
                  </h3>

                  <div className="flex items-center gap-3 mt-3 text-gray-500">
                    <Facebook className="w-5 h-5 cursor-pointer hover:text-blue-600" />
                    <Twitter className="w-5 h-5 cursor-pointer hover:text-sky-500" />
                    <Link2 className="w-5 h-5 cursor-pointer hover:text-green-600" />
                  </div>
                </div>
                <div className="w-full md:w-36 flex-shrink-0">
                  <img
                    src={Image_BaseUrl + "/" + item.coverImage}
                    alt="author"
                    className="w-full h-28 object-cover rounded-md shadow-md"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
