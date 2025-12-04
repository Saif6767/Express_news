import React, { useContext, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ThemeContext } from "../../components/ThemeContext";
import Navbar from "../../components/Navbar";
import Category from "../../components/Category";
import RightPanel from "../../components/RightPanel";
import FeedbackButton from "../../components/FeedbackButton ";
import { FaSearch, FaTimes } from "react-icons/fa";
import { Facebook, Twitter, Link2 } from "lucide-react";
import axiosInstance from "../../services/axiosConfig.js";

import {
  fetchTrendingTopics,
  selectTrendingTopics,
  selectTrendingStatus,
  selectTrendingError,
} from "../../store/Slices/trendingTopicsSlice";
import ArticlesCard from "../../components/ArticlesCard.jsx";
import VirtualList from "../../components/VirtualList";
import { selectCurrentUser } from "../../store/Slices/authSlice";
import Advertisement from "../../components/Advertisement";
import { isPublishedArticle } from "../../utils/articleUtils";

const Searchbar = () => {
  const { darkMode } = useContext(ThemeContext);
  const dispatch = useDispatch();
  const [searchTerm, setSearchTerm] = useState("");
  const [articles, setArticles] = useState([]); // ✅ dynamic articles state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [activeTopic, setActiveTopic] = useState("");
  const [activeButton, setActiveButton] = useState("latest");

  const trendingTopics = useSelector(selectTrendingTopics);
  const status = useSelector(selectTrendingStatus);
  const error = useSelector(selectTrendingError);
  const currentUser = useSelector(selectCurrentUser) || {};
  const { selectedCities = [], selectedStates = [] } = currentUser;

  useEffect(() => {
    dispatch(fetchTrendingTopics({ page: 1, limit: 10 }));
  }, [dispatch]);

  // handle Enter key on input
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      fetchSearchResults(); // uses current searchTerm
    }
  };

  // when clicking a trending topic, set input and search immediately
  const handleTopicClick = (topicName) => {
    setActiveTopic(topicName);
    setSearchTerm(topicName);
    fetchSearchResults(topicName);
  };

  // Debounced auto-search: when user types, wait 500ms after last keystroke to search
  useEffect(() => {
    const term = (searchTerm || "").trim();
    if (!term) {
      // If input cleared, reset articles and error message
      setArticles([]);
      setErrorMsg("");
      return;
    }

    const handler = setTimeout(() => {
      fetchSearchResults();
    }, 500);

    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  // ✅ Fetch search results from backend
  const fetchSearchResults = async (term) => {
    // Protect against being passed a click event (from onClick) or other non-string
    let q = "";
    if (typeof term === "string") {
      q = term.trim();
    } else {
      q = (searchTerm || "").trim();
    }

    if (!q) return;

    try {
      setLoading(true);
      setErrorMsg("");
      const res = await axiosInstance.get(
        `/articles/search?q=${encodeURIComponent(q)}`
      );
      if (res.data && res.data.success) {
        // store only published articles
        const returned = res.data.data || [];
        const filtered = returned.filter(isPublishedArticle);
        setArticles(filtered); // backend से आने वाला array
        if (filtered.length === 0) {
          setErrorMsg("कोई आर्टिकल नहीं मिला");
        } else {
          setErrorMsg("");
        }
      } else {
        // In case backend returns a 2xx without success flag but has data
        const returned = res.data?.data || res.data || [];
        const filtered = (Array.isArray(returned) ? returned : []).filter(
          isPublishedArticle
        );
        setArticles(filtered);
        if (filtered.length === 0) setErrorMsg("कोई आर्टिकल नहीं मिला");
        else setErrorMsg("");
      }
    } catch (err) {
      // console.error("Search Error:", err);
      setErrorMsg("सर्च में कोई समस्या हुई");
    } finally {
      setLoading(false);
    }
  };

  const bgClass = darkMode ? "bg-black text-white" : "bg-white text-black";
  const inputBg = darkMode
    ? "bg-gray-900 text-white placeholder-gray-400"
    : "bg-gray-100 text-black placeholder-gray-600";
  const topicBg = darkMode
    ? "bg-gray-800 text-white hover:bg-gray-700"
    : "bg-gray-200 text-black hover:bg-gray-300";

  const buttonClass = (type) =>
    `px-3 py-1 rounded-md font-medium cursor-pointer ${
      activeButton === type
        ? "bg-[#FF0009] text-white"
        : darkMode
        ? "bg-gray-700 text-white hover:bg-gray-600"
        : "bg-gray-200 text-black hover:bg-gray-300"
    }`;

  return (
    <div className={`flex flex-col min-h-screen ${bgClass}`}>
      {/* Always show Navbar at the top */}
      <Navbar />

      <div className="w-full max-w-7xl mx-auto px-4 flex flex-col md:flex-row flex-1 gap-4 mt-4 h-[calc(100vh-64px)]">
        {/* Left - Category */}
        <div className="hidden md:block w-1/6 border-r border-gray-200 pr-3">
          <Category scrollThreshold={10} />
        </div>

        {/* Middle Section */}
        <div className="w-full md:w-7/12 flex flex-col gap-6">
          {/* Search input */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search..."
              className={`w-full pr-12 pl-4 py-3 text-lg rounded-md border border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#FF0009] ${inputBg}`}
            />
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setArticles([]);
                }}
                className="absolute right-16 top-1/2 transform -translate-y-1/2 text-gray-700 hover:text-gray-900"
              >
                <FaTimes />
              </button>
            )}
            <button
              onClick={() => fetchSearchResults()}
              className="absolute right-0 top-0 h-full px-4 flex items-center justify-center bg-[#FF0009] rounded-r-md"
              // className="absolute right-0 top-0 h-full px-4 flex items-center justify-center bg-[#FF0009] rounded-r-md"
            >
              <FaSearch className="text-white text-lg" />
            </button>
          </div>

          {/* Trending Topics */}
          {/* Trending Topics OR Search Result Buttons */}
          <div className="flex gap-2 overflow-x-auto mt-2 no-scrollbar">
            {searchTerm === "" ? (
              // 🔸 अगर search term खाली है तो Trending Topics दिखाओ
              <>
                {status === "loading" && <span>लोड हो रहा है...</span>}
                {status === "failed" && (
                  <span className="text-red-500">{error}</span>
                )}
                {status === "succeeded" &&
                  trendingTopics.length > 0 &&
                  trendingTopics.map((topic, idx) => (
                    <span
                      key={idx}
                      onClick={() => handleTopicClick(topic.name)}
                      className={`flex-shrink-0 text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap cursor-pointer ${
                        activeTopic === topic.name
                          ? "bg-[#FF0009] text-white"
                          : topicBg
                      }`}
                    >
                      {topic.name}
                    </span>
                  ))}
              </>
            ) : (
              // 🔸 अगर user ने search input में कुछ लिखा है तो result buttons दिखाओ
              <div className="flex gap-2">
                <button
                  className={buttonClass("latest")}
                  onClick={() => setActiveButton("latest")}
                >
                  लेटेस्ट रिजल्ट
                </button>
                <button
                  className={buttonClass("top")}
                  onClick={() => setActiveButton("top")}
                >
                  टॉप रिजल्ट
                </button>
              </div>
            )}
          </div>

          {/* Articles Section */}
          <div className="space-y-4 mt-4">
            {loading ? (
              <p className="text-center text-gray-500">सर्च हो रहा है...</p>
            ) : errorMsg ? (
              <p className="text-center text-red-500">{errorMsg}</p>
            ) : articles.length === 0 ? (
              searchTerm ? (
                <p className="text-center text-gray-500">
                  कोई आर्टिकल नहीं मिला
                </p>
              ) : (
                <p className="text-center text-gray-500">
                  सर्च करने के लिए कुछ लिखें
                </p>
              )
            ) : articles.length > 25 ? (
              <VirtualList
                items={articles}
                itemHeight={120}
                overscan={6}
                height="50vh"
                renderItem={(item) => (
                  <ArticlesCard
                    data={item}
                    selectedCities={selectedCities}
                    selectedStates={selectedStates}
                  />
                )}
              />
            ) : (
              articles.map((item, index) => (
                <React.Fragment
                  key={item?.slug || item?._id || item?.id || `search-${index}`}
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
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div className="hidden md:block w-1/5 border-l border-gray-200 pl-4">
          <RightPanel />
        </div>
      </div>

      {/* Feedback Button */}
      <div className="fixed bottom-4 right-4 md:static">
        <FeedbackButton />
      </div>
    </div>
  );
};

export default Searchbar;
