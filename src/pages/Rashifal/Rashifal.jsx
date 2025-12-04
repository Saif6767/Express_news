import React, { useContext, useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import Banner from "../../components/Banner";
import Category from "../../components/Category";
import RightPanel from "../../components/RightPanel";
import Footer from "../../components/Footer";
import { ThemeContext } from "../../components/ThemeContext";
import ZodiacDetail from "../../components/ZodiacDetail";
import { useSearchParams } from "react-router-dom";
import axiosInstance from "../../services/axiosConfig";

const Rashifal = () => {
  const { darkMode } = useContext(ThemeContext);
  const [selectedZodiac, setSelectedZodiac] = useState(null);
  const [zodiacs, setZodiacs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // New: rashifal state
  const [rashifalData, setRashifalData] = useState(null);
  const [rashifalLoading, setRashifalLoading] = useState(false);
  const [rashifalError, setRashifalError] = useState(null);
  const [searchParams] = useSearchParams();

  // ✅ Fetch zodiac data from backend
  useEffect(() => {
    const fetchZodiacs = async () => {
      try {
        const response = await axiosInstance.get("/rashifal");
        console.log('📊 Fetched zodiacs:', response.data);
        setZodiacs(response.data);
        setError(null);
        // If URL contains ?zodiac=..., auto-select that zodiac
        const zodiacParam = searchParams.get("zodiac");
        if (zodiacParam) {
          const match = response.data.find(
            (item) =>
              item.zodiac?.name === zodiacParam ||
              item.zodiac?.englishName === zodiacParam
          );
          if (match) setSelectedZodiac(match.zodiac);
        }
      } catch (err) {
        console.error("Error fetching rashifal data:", err);
        setError("डेटा लोड करने में समस्या आई।");
      } finally {
        setLoading(false);
      }
    };
    fetchZodiacs();
  }, [searchParams]);

  // Fetch daily rashifal from external API when a zodiac is selected
  useEffect(() => {
    if (!selectedZodiac) {
      setRashifalData(null);
      setRashifalError(null);
      setRashifalLoading(false);
      return;
    }

    let cancelled = false;
    const fetchDaily = async () => {
      setRashifalLoading(true);
      setRashifalError(null);
      try {
        // ✅ CRITICAL FIX: Always find the correct zodiac number based on selectedZodiac
        const idx = zodiacs.findIndex(
          (it) =>
            it?.zodiac &&
            (it.zodiac.name === selectedZodiac.name ||
              it.zodiac._id === selectedZodiac._id)
        );
        
        if (idx === -1) {
          throw new Error("Selected zodiac not found in list.");
        }
        
        // ✅ Zodiac number is 1-based (idx + 1)
        const zodiacNumber = idx + 1;
        
        // console.log('🎯 Selected Zodiac:', selectedZodiac.name);
        // console.log('🔢 Zodiac Number (1-12):', zodiacNumber);
        // console.log('📍 Array Index:', idx);

        const apiKey =
          import.meta.env.VITE_RASHIFAL_API_KEY ||
          "76bd5707-5f06-5e35-b4d2-833b1d7d836f";

        // ✅ Format date as DD/MM/YYYY
        const d = new Date();
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const yyyy = d.getFullYear();
        const dateStr = `${dd}/${mm}/${yyyy}`;

        // console.log('📅 Date:', dateStr);

        // ✅ Prepare request body - SEND ZODIAC NAME so backend can convert to number
        const body = {
          api_key: apiKey,
          date: dateStr,
          zodiac: selectedZodiac.name, // ✅ Sending zodiac NAME (e.g., "मेष")
          type: "big",
          lang: "hi",
        };

        // console.log('📦 Request Body:', body);
        // console.log('📝 Sending zodiac name to backend:', selectedZodiac.name);

        // ✅ Use axiosInstance (will respect baseURL and interceptors)
        const resp = await axiosInstance.post(
          "/category/vedic/daily-sun",
          body
        );
        
        if (cancelled) return;

        // console.log('✅ API Response:', resp.data);

        // normalize payload
        const payload = resp?.data?.data || resp?.data || null;
        setRashifalData(payload);
        
        if (!payload) {
          setRashifalError("कोई डेटा नहीं मिला।");
        }
      } catch (err) {
        // console.error("❌ Error fetching daily rashifal:", err);
        // console.error("Error details:", err.response?.data || err.message);
        if (!cancelled) {
          setRashifalError(
            err.response?.data?.message || 
            "राशिफल लोड करने में समस्या आई।"
          );
        }
      } finally {
        if (!cancelled) setRashifalLoading(false);
      }
    };

    fetchDaily();
    return () => {
      cancelled = true;
    };
  }, [selectedZodiac, zodiacs]);

  const bgClass = darkMode ? "bg-zinc-900 text-white" : "bg-white text-black";
  const cardBgClass = darkMode ? "bg-zinc-800" : "bg-white";
  const borderClass = darkMode ? "border-gray-700" : "border-gray-300";
  const hoverBgClass = darkMode ? "hover:bg-zinc-700" : "hover:bg-[#FF0009]";
  const textSecondary = darkMode ? "text-gray-400" : "text-gray-600";

  return (
    <div
      className={`${bgClass} flex flex-col min-h-screen transition-colors duration-200`}
    >
      {/* Navbar */}
      <Navbar />

      {/* Banner (desktop only) */}
      <div className="hidden md:block">
        <Banner />
      </div>

      {/* Category - Mobile horizontal scroll */}
      <div className={`sticky top-14 z-[1000] md:hidden no-scrollbar md:pl-4 md:mt-2 ${darkMode ? "bg-[#18181B]" : "bg-[#FAFAFA]"} overflow-x-auto`}>
        <Category mobile />
      </div>

      {/* Main content */}
      <div className="container max-w-7xl mx-auto pl-4 md:pl-0 pr-4 flex flex-col md:flex-row flex-1 gap-4 mt-4 mb-6">
        {/* Left - Category (desktop) */}
        <div className={`hidden md:block w-1/5 pr-4 ${borderClass}`}>
          <Category />
        </div>

        {/* Middle - Zodiac Selection Section */}
        <div className="w-full md:w-3/5 flex flex-col gap-4 h-full md:border-[1px] md:border-black/10 mb-4 h-[calc(100vh)] overflow-y-auto hide-scrollbar">
          <div>
            {selectedZodiac ? (
              <>
                <ZodiacDetail
                  zodiac={selectedZodiac}
                  onBack={() => setSelectedZodiac(null)}
                  dailyRashifal={rashifalData}
                  dailyLoading={rashifalLoading}
                  dailyError={rashifalError}
                />
              </>
            ) : (
              <div className="space-y-4">
                {/* Header */}
                <div>
                  <h2 className="text-2xl font-bold mb-1">राशिफल</h2>
                </div>

                {/* Main Card */}
                <div
                  className={`${cardBgClass} p-4 md:p-6 rounded-xl shadow-lg border ${borderClass}`}
                >
                  {/* Title */}
                  <div className="text-center mb-4">
                    <h3
                      className={`text-base md:text-lg font-semibold ${
                        darkMode ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      चंद्र राशि के अनुसार अपनी राशि चुनिए
                    </h3>
                  </div>

                  {/* Loading & Error states */}
                  {loading ? (
                    <p className="text-center text-gray-500">
                      लोड हो रहा है...
                    </p>
                  ) : error ? (
                    <p className="text-center text-red-500">{error}</p>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 md:gap-4">
                      {zodiacs.map((item, index) => (
                        <div
                          key={item._id}
                          className={`flex flex-col items-center cursor-pointer ${hoverBgClass} p-2 md:p-3 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-md group`}
                          onClick={() => {
                            // console.log(`🎯 Clicked zodiac: ${item.zodiac.name} (Index: ${index}, Number: ${index + 1})`);
                            setSelectedZodiac(item.zodiac);
                          }}
                        >
                          {/* Emoji Icon */}
                          <div
                            className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex group-hover:bg-white items-center justify-center mb-1 transition-transform duration-300 group-hover:rotate-12 ${
                              darkMode ? "bg-zinc-700" : "bg-[#FF0009]"
                            }`}
                          >
                            <span className="text-2xl rounded-full md:text-3xl">
                              {item.zodiac.icon}
                            </span>
                          </div>

                          {/* Name */}
                          <p
                            className={`text-xs md:text-sm font-bold mb-0.5 text-center ${
                              darkMode ? "text-white" : "text-gray-900"
                            } group-hover:text-white transition-colors duration-300`}
                          >
                            {item.zodiac.name}
                          </p>

                          {/* Letters */}
                          <p className={`text-xs text-center ${textSecondary} group-hover:text-white transition-colors duration-300`}>
                            ({item.zodiac.letters})
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div className={`hidden md:block w-1/4 pl-4 ${borderClass}`}>
          <RightPanel />
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Rashifal;