import React, { useContext, useState, useEffect, useRef } from "react";
import { ThemeContext } from "./ThemeContext";
import axiosInstance from "../services/axiosConfig";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import Flag from 'react-flagkit';
import { useNavigate } from 'react-router-dom';

const Image_Baseurl = (
  import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads"
).replace(/\/+$/, "");

// Build image or video URL safely
const buildMediaUrl = (val) => {
  if (!val) return null;
  if (/^https?:\/\//i.test(val)) return val;
  return `${Image_Baseurl}/${String(val).replace(/^\/+/, "")}`;
};

const RightPanel = ({ displayLocation = "right" }) => {
  const { darkMode } = useContext(ThemeContext);

  const [zodiacSigns, setZodiacSigns] = useState([]);
  const [rashifal, setRashifal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedZodiac, setSelectedZodiac] = useState("मेष");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Advertisement states
  const [sidebarAds, setSidebarAds] = useState([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [adLoading, setAdLoading] = useState(true);

  const bgClass = darkMode ? "bg-zinc-900" : "bg-white";
  const textClass = darkMode ? "text-white" : "text-zinc-900";
  const borderClass = darkMode ? "border-zinc-700" : "border-zinc-200";
  const hoverClass = darkMode ? "hover:bg-zinc-800" : "hover:bg-zinc-50";
  const headerBg = darkMode ? "bg-zinc-800" : "bg-[#FF0009]";

  // Fetch all zodiac signs from backend
  useEffect(() => {
    const fetchZodiacs = async () => {
      try {
        const response = await axiosInstance.get("/rashifal");
        const list = response.data.map((item) => ({
          name: item.zodiac.name,
          english: item.zodiac.englishName,
          icon: item.zodiac.icon,
          letters: item.zodiac.letters,
          id: item._id,
        }));
        setZodiacSigns(list);
      } catch (err) {
        //console.error("Error fetching zodiac list:", err);
      }
    };
    fetchZodiacs();
  }, []);

  // Fetch Rashifal from backend using slug
  useEffect(() => {
    const fetchRashifal = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/rashifal/slug/${encodeURIComponent(selectedZodiac)}`);
        setRashifal(response.data);
        setError(null);
      } catch (err) {
        //console.error("Rashifal fetch error:", err);
        setError("राशिफल लोड करने में समस्या आई।");
      } finally {
        setLoading(false);
      }
    };

    fetchRashifal();
  }, [selectedZodiac]);

  // Track impressions per ad per mount
  const sentImpressions = useRef(new Set());

  // Fetch sidebar advertisements
  useEffect(() => {
    const fetchSidebarAds = async () => {
      try {
        const response = await axiosInstance.get(
          `/advertisement?placementLocation=sidebar&displayLocation=${displayLocation}&status=active`
        );
        const ads = response?.data?.data || [];

        if (ads.length > 0) {
          // Shuffle ads array for randomness
          const shuffledAds = ads.sort(() => Math.random() - 0.5);
          setSidebarAds(shuffledAds);
          // Random starting index
          setCurrentAdIndex(Math.floor(Math.random() * shuffledAds.length));
        }
      } catch (err) {
        //console.error("Sidebar advertisement fetch error:", err);
      } finally {
        setAdLoading(false);
      }
    };

    fetchSidebarAds();
  }, [displayLocation]);

  // Auto-rotate ads every 15 seconds
  useEffect(() => {
    if (sidebarAds.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentAdIndex((prevIndex) => (prevIndex + 1) % sidebarAds.length);
    }, 15000); // 15 seconds

    return () => clearInterval(interval);
  }, [sidebarAds.length]);

  // Impression API call when ad changes
  useEffect(() => {
    if (!sidebarAds.length) return;
    const currentAd = sidebarAds[currentAdIndex];
    if (currentAd?._id && !sentImpressions.current.has(currentAd._id)) {
      sentImpressions.current.add(currentAd._id);
      axiosInstance.post(`/advertisement/${currentAd._id}/impression`).catch(() => { });
    }
  }, [sidebarAds, currentAdIndex]);

  const handleZodiacSelect = (zodiacName) => {
    setSelectedZodiac(zodiacName);
    setIsModalOpen(false);
  };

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

  const navigate = useNavigate();

  const renderAdvertisement = () => {
    if (adLoading) {
      return (
        <div className={`${darkMode ? "bg-zinc-900" : "bg-gray-200"} w-full h-full min-h-fit max-h-[400px] flex items-center justify-center`}>
          {/* <div className={`${darkMode ? "bg-zinc-900" : "bg-gray-200"} w-full h-full min-h-[400px] max-h-[400px] flex items-center justify-center`}> */}
          <div className="text-center text-gray-500">
            <div className="animate-spin h-6 w-6 border-b-2 border-[#FF0009] rounded-full mx-auto mb-2"></div>
            <span className="text-sm">विज्ञापन लोड हो रहा है...</span>
          </div>
        </div>
      );
    }

    if (!sidebarAds.length) {
      return (
        <div className={`${darkMode ? "bg-zinc-900" : "bg-gray-200"} w-full h-full min-h-fit max-h-[400px] flex items-center justify-center`}>
          <img src="/add.jpeg" alt="Default Ad" className="h-full w-full object-cover" />
        </div>
      );
    }

    const currentAd = sidebarAds[currentAdIndex];
    const src = pickMedia(currentAd);

    if (!src) {
      return (
        <div className={`${darkMode ? "bg-zinc-900" : "bg-gray-200"} w-full h-full min-h-[400px] max-h-[400px] flex items-center justify-center`}>
          <img src="/add.jpeg" alt="Default Ad" className="h-full w-full object-cover" />
        </div>
      );
    }

    const isVideo = src?.endsWith(".mp4") || src?.endsWith(".webm");

    const AdContent = () => (
      <div className="relative w-full h-full min-h-fit max-h-[400px]">
        {/* <div className="relative w-full h-full min-h-[400px] max-h-[400px]"> */}
        {/* Ad rotation indicators */}
        {sidebarAds.length > 1 && (
          <div className="absolute top-2 right-2 z-10 flex space-x-1">
            {sidebarAds.map((_, index) => (
              <div
                key={index}
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${index === currentAdIndex ? "bg-white" : "bg-white/50"
                  }`}
              />
            ))}
          </div>
        )}

        {isVideo ? (
          <video
            key={currentAdIndex}
            src={src}
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <img
            src={src}
            alt={currentAd?.title || "Sidebar Advertisement"}
            className="h-full w-full object-cover"
          />
        )}
      </div>
    );

    if (currentAd?.destinationLink) {
      return (
        <a
          href={currentAd.destinationLink}
          target="_blank"
          rel="noreferrer noopener"
          className="block w-full h-full"
        >
          <AdContent />
        </a>
      );
    }

    return <AdContent />;
  };

  return (
    <div className="flex sticky top-20 flex-col gap-3 w-full">
      {/* <div className="flex sticky top-20 flex-col gap-3 w-full"> */}
      {/* Advertisement Section */}
      {/* Explicit height ensures inner img/video with h-full w-full object-cover fills the box */}
      <div className={`rounded-lg shadow border ${borderClass} overflow-hidden h-fit w-full`}>
        {/* <div className={`rounded-lg shadow border ${borderClass} overflow-hidden h-[400px] w-full`}> */}
        {renderAdvertisement()}
      </div>

      {/* 🏏 Cricket Match Section */}
      <div className={`rounded-lg shadow border ${borderClass} ${bgClass} ${textClass} overflow-hidden`}>
        <div className={`${headerBg} px-3 py-2`}>
          <div className="flex items-center gap-2">
            <span className="text-base">🏏</span>
            <h3 className="font-bold text-white text-sm">भारत vs वेस्ट इंडीज</h3>
            <span className="ml-auto bg-green-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">पूर्ण</span>
          </div>
        </div>

        <div className="p-3 space-y-3">
          {/* Match Result */}
          <div className={`text-center py-1.5 ${darkMode ? 'bg-green-900/20' : 'bg-green-50'} rounded-md`}>
            <p className={`text-xs font-semibold ${darkMode ? 'text-green-400' : 'text-green-700'}`}>
              भारत ने वेस्ट इंडीज को 7 विकेट से हराया
            </p>
          </div>

          {/* Teams Score */}
          <div className="space-y-2.5">
            {/* India */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded overflow-hidden shadow-md">
                  <Flag country="IN" size={20} />
                </div>
                <span className="font-semibold text-sm">भारत 🏆</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">518-5 d</p>
                <p className="text-xs font-bold text-green-600">124-3 <span className="text-[10px] text-gray-500">(35.2)</span></p>
              </div>
            </div>

            {/* West Indies */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded overflow-hidden shadow-md">
                  <Flag country="WC" size={20} />
                </div>
                <span className="font-semibold text-sm">वेस्ट इंडीज</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">248-10 <span className="text-[10px] text-gray-500">(f/o)</span></p>
                <p className="text-xs font-bold">390-10 <span className="text-[10px] text-gray-500">(118.5)</span></p>
              </div>
            </div>
          </div>

          {/* Match Info */}
          <div className={`pt-2 border-t border-dashed ${borderClass}`}>
            <p className="text-[10px] text-gray-500 text-center">
              दूसरा टेस्ट • दिल्ली • 10 अक्टूबर
            </p>
          </div>
        </div>
      </div>

      {/* ♈ Rashifal Section */}
      <div className={`rounded-lg shadow border ${borderClass} ${bgClass} ${textClass} overflow-hidden`}>
        <div className={`${headerBg} px-3 py-2 flex items-center justify-between`}>
          <h3 className="font-bold text-white text-sm">आज का राशिफल</h3>
          <button
            onClick={() => setIsModalOpen(true)}
            className={`${darkMode ? 'bg-zinc-700 hover:bg-zinc-600' : 'bg-white hover:bg-[#FF0009]'} ${darkMode ? 'text-white' : 'text-[#FF0009]'} px-2.5 py-1 cursor-pointer rounded-full text-xs font-semibold transition-all flex items-center gap-1`}
          >
            {selectedZodiac} <MdOutlineKeyboardArrowDown className="text-sm" />
          </button>
        </div>

        <div className="p-3">
          {loading ? (
            <div className="flex justify-center py-6">
              <div className="animate-spin h-6 w-6 border-b-2 border-[#FF0009] rounded-full"></div>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-2">
              <p className="text-xs text-red-600">{error}</p>
            </div>
          ) : rashifal ? (
            <div className="space-y-2.5">
              {/* Header */}
              <div className={`flex items-center gap-2 pb-2 border-b border-dashed ${borderClass}`}>
                <span className="text-xl">{rashifal.zodiac?.icon}</span>
                <div>
                  <h4 className="font-bold text-sm">{rashifal.zodiac?.name}</h4>
                  <p className="text-[10px] text-gray-500">{rashifal.zodiac?.englishName}</p>
                </div>
              </div>

              {/* Predictions */}
              <div className="space-y-1.5">
                <p className="text-xs leading-relaxed">
                  <span className="font-semibold text-[#FF0009]">पॉजिटिव:</span> {rashifal.prediction?.positive}
                </p>
              </div>

              <button
                className="text-[#FF0009] font-semibold cursor-pointer text-xs hover:text-[#FF0009] transition-colors flex items-center gap-1 ml-auto"
                onClick={() => navigate(`/rashifal?zodiac=${encodeURIComponent(selectedZodiac)}`)}
              >
                और पढ़ें →
              </button>
            </div>
          ) : (
            <p className="text-center text-gray-500 text-xs py-4">राशिफल डेटा उपलब्ध नहीं है।</p>
          )}
        </div>
      </div>

      {/* ♒ Zodiac Selection Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`rounded-xl max-w-md w-full relative shadow-2xl ${bgClass} ${textClass}`}>
            <div className={`${headerBg} p-3 rounded-t-xl relative`}>
              <h2 className="text-center font-bold text-white text-base">अपनी राशि चुनिए</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-2 right-3 text-white text-2xl font-bold hover:scale-110 transition-transform"
              >
                ×
              </button>
            </div>

            <div className="p-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-3 gap-2.5">
                {zodiacSigns.map((zodiac) => (
                  <button
                    key={zodiac.id}
                    onClick={() => handleZodiacSelect(zodiac.name)}
                    className={`flex flex-col items-center p-2.5 rounded-lg border-2 transition-all transform hover:scale-105 ${selectedZodiac === zodiac.name
                      ? "bg-[#FF0009] text-white border-[#FF0009] shadow-lg"
                      : `${borderClass} ${hoverClass}`
                      }`}
                  >
                    <div className="text-2xl mb-1">{zodiac.icon}</div>
                    <div className="font-bold text-xs">{zodiac.name}</div>
                    <div className="text-[10px] text-center mt-0.5 leading-tight">
                      {zodiac.letters}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Links */}
      <div className={`rounded-lg shadow border ${borderClass} ${bgClass} ${textClass} p-3`}>
        <div className="space-y-2.5">
          <div>
            <p className="font-bold text-xs mb-1.5 text-[#FF0009]">Quick Links</p>
            <p className="text-[10px] text-gray-500 leading-relaxed">
              Advertise with Us | Reporter | Sitemap | Terms & Conditions | Privacy Policy | Contact Us | RSS
            </p>
          </div>
          {/* <div className="border-t border-gray-200 pt-2.5">
            <p className="font-bold text-xs mb-1.5 text-[#FF0009]">Our Divisions</p>
            <div className="grid grid-cols-2 gap-1.5 text-[10px] text-gray-600">
              <p>• DainikBhaskar.com</p>
              <p>• DivyaBhaskar.com</p>
              <p>• BhaskarEnglish.in</p>
              <p>• DivyaMarathi.com</p>
              <p>• MoneyBhaskar.com</p>
              <p>• BhaskarAd.com</p>
            </div>
          </div> */}
          <div className="border-t border-gray-200 pt-2.5 text-[10px] text-gray-500">
            <p className="mb-1">© 2024-25 Lion Express . All Rights Reserved</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RightPanel;