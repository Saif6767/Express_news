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
import { selectCurrentUser } from "../store/Slices/authSlice";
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
  getArticleTopics,
  selectArticles,
} from "../store/Slices/articleSlice";
import { isPublishedArticle } from "../utils/articleUtils";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronRight, Facebook, Link2, Play, Twitter } from "lucide-react";
import TrendingTopics from "../components/TrendingTopics";
import ArticlesCard from "../components/ArticlesCard";
import Advertisement from "../components/Advertisement";
import VirtualList from "../components/VirtualList";

const trendingTopics = [
  "ट्रेंडिंग",
  "RSS के 100 साल",
  "Women's World Cup",
  "देश",
  "मानसून अपडेट",
];
const Image_BaseUrl = import.meta.env.VITE_IMAGE_URL;

const TrendingTopicsPage = () => {
  const { darkMode } = useContext(ThemeContext);
  const dispatch = useDispatch();

  const pagination = useSelector(selectTrendingPagination);
  const [data, setData] = useState(null);
  const [topArticle, setTopArticle] = useState(null);
  const articles = useSelector(selectArticles);
  const currentUser = useSelector(selectCurrentUser) || {};
  const { selectedCities = [], selectedStates = [] } = currentUser;

  const navigate = useNavigate();

  let params = useParams();
  const topic = params.topic;

  const getDetails = async () => {
    try {
      const response = await dispatch(
        getArticleTopics({ ...pagination, topic: topic })
      );
      //console.log("articles by topic  =====>", response);
      const fetched = response?.payload?.articles || [];
      setData(fetched.filter(isPublishedArticle));
    } catch (error) {
      //console.log("error : ", error);
    }
  };

  useEffect(() => {
    if (articles && articles.length > 0) {
      const topArticles = articles.filter((item) => item.Top === true);
      //console.log("Filtered Top Articles ==> ", topArticles);
      // Only set topArticle if there's an article explicitly marked Top
      setTopArticle(topArticles[0] || null);
    }
  }, [articles]);

  useEffect(() => {
    getDetails();
  }, [dispatch, topic]);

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
      <div className={`sticky top-14  z-[1000] md:hidden no-scrollbar md:pl-4 md:mt-2 ${darkMode ? "bg-[#18181B]" : "bg-[#FAFAFA]"} overflow-x-auto `}>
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
      <div className="container max-w-7xl h-fit mx-auto px-4 flex flex-col md:flex-row flex-1 gap-4 mt-4">
        <div
          className={`hidden md:block w-1/5 pr-4  ${darkMode ? "border-gray-700" : "border-gray-400"
            }`}
        >
          <Category />
        </div>

        {/* Middle - Main News */}
        <div className="w-full md:w-3/5 flex flex-col gap-4 h-full md:border-[1px] md:border-black/10 mb-4 overflow-y-auto hide-scrollbar">
          {/* <div className="w-full md:w-3/5 flex flex-col gap-4 h-full md:border-[1px] md:border-black/10  mb-4 max-h-[calc(200vh-64px)] overflow-y-auto hide-scrollbar"> */}
          <div className={`w-full`}>
            {/* Main Container */}
            <div
              className={` sm:p-6 rounded-md  w-full max-w-4xl mx-auto mt-0 relative transition-colors duration-300 ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
                }`}
            >
              <TrendingTopics />
              {/* Separator */}
              <div
                className={`h-[1px] sm:h-[2px] border-b ${darkMode ? "border-gray-700" : "border-gray-400"
                  }`}
              ></div>
              {data?.length > 0 ? (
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
                    alt="main newhjkljhbs"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50"></div>
                  <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-6">
                    <h2 className="text-white text-base md:text-xl font-semibold leading-snug mb-2 cursor-pointer focus:ring-[#FF0009] transition-colors duration-200">
                      {topArticle?.articleTitle}
                    </h2>
                    {/* <div className="flex items-center gap-2 text-gray-200">
                    <div className="w-10 h-10 flex items-center justify-center bg-black/40 rounded-full border border-white/30 cursor-pointer hover:scale-110 transition">
                      <Play className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-sm">12:00</span>
                  </div> */}
                  </div>
                </section>
              ) : (
                <div className="h-96 flex justify-center items-center flex-col">
                  <h2 className="text-2xl font-bold mb-4">कोई लेख नहीं मिला</h2>
                  <p>क्षमा करें, इस श्रेणी में कोई लेख उपलब्ध नहीं है।</p>
                </div>
              )}
            </div>
            <section
              className={`pb-8 py-2  md:px-10 transition-colors duration-300 ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
                }`}
            >
              <div className="space-y-4">
                {data?.length > 0 &&
                  (data.length > 25 ? (
                    <VirtualList
                      items={data}
                      itemHeight={120}
                      overscan={6}
                      height="calc(100vh - 420px)"
                      renderItem={(item, idx) => (
                        <React.Fragment
                          key={
                            item?.slug || item?._id || item?.id || `tt-${idx}`
                          }
                        >
                          <ArticlesCard
                            data={item}
                            selectedCities={selectedCities}
                            selectedStates={selectedStates}
                          />
                          {(idx + 1) % 3 === 0 && (
                            <div className="py-4">
                              <Advertisement placement="list-every-3" />
                            </div>
                          )}
                        </React.Fragment>
                      )}
                    />
                  ) : (
                    data.map((item, index) => (
                      <React.Fragment
                        key={
                          item?.slug || item?._id || item?.id || `tt-${index}`
                        }
                      >
                        <ArticlesCard
                          data={item}
                          selectedCities={selectedCities}
                          selectedStates={selectedStates}
                        />
                        {(index + 1) % 3 === 0 && (
                          <div className="py-4">
                            <Advertisement placement="list-every-3" />
                          </div>
                        )}
                      </React.Fragment>
                    ))
                  ))}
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
      <div className="fixed bottom-4 right-4 md:static">
        <FeedbackButton />
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default TrendingTopicsPage;
