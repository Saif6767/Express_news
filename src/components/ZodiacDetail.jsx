import React, { useContext, useState, useEffect } from "react";
import { ThemeContext } from "./ThemeContext";
import { ArrowLeftIcon } from "@heroicons/react/24/solid";
import axiosInstance from "../services/axiosConfig";

const ZodiacDetail = ({ zodiac, onBack, dailyRashifal, dailyLoading, dailyError }) => {
  const { darkMode } = useContext(ThemeContext);
  const [rashifal, setRashifal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBirthNumber, setSelectedBirthNumber] = useState(null);
  const [activeTab, setActiveTab] = useState("daily");

  // Fetch Rashifal from backend
  useEffect(() => {
    const fetchRashifal = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/rashifal/slug/${encodeURIComponent(zodiac.name)}`);
        //console.log("Rashifal response:", response.data);
        setRashifal(response.data);
        if (response.data?.birthNumber?.length > 0) {
          setSelectedBirthNumber(response.data.birthNumber[0].number);
        }
        setError(null);
      } catch (err) {
        //console.error("Rashifal fetch error:", err);
        setError("राशिफल लोड करने में समस्या आई। कृपया बाद में प्रयास करें।");
      } finally {
        setLoading(false);
      }
    };
    if (zodiac?.name) fetchRashifal();
  }, [zodiac.name]);

  // Helper to get selected birth number data
  const selectedBirthData = rashifal?.birthNumber?.find(bn => bn.number === selectedBirthNumber) || {};

  // Helper for lucky colors and numbers
  const luckyColors = rashifal?.prediction?.luckyColors?.join(", ");
  const luckyNumbers = rashifal?.prediction?.luckyNumbers?.join(", ");

  // Theme classes
  const theme = {
    bg: darkMode ? "bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900" : "bg-gradient-to-br from-amber-50 via-white to-orange-50",
    card: darkMode ? "bg-zinc-800/60 backdrop-blur-sm border-zinc-700/50" : "bg-white/80 backdrop-blur-sm border-amber-200/50",
    text: darkMode ? "text-zinc-100" : "text-zinc-800",
    muted: darkMode ? "text-zinc-400" : "text-zinc-600",
    accent: "text-orange-500",
    border: darkMode ? "border-zinc-700" : "border-amber-200",
  };

  // Reusable Section Card Component
  const SectionCard = ({ children, gradient, icon, title }) => (
    <div className={`relative overflow-hidden rounded-2xl border ${theme.card} p-6 transition-all duration-300 hover:shadow-xl hover:scale-[1.01]`}>
      <div className={`absolute inset-0 opacity-10 ${gradient}`} />
      <div className="relative">
        {title && (
          <div className="flex items-center gap-3 mb-4 pb-3 border-b ${theme.border}">
            {icon && <span className="text-2xl">{icon}</span>}
            <h4 className={`font-bold text-lg ${theme.text}`}>{title}</h4>
          </div>
        )}
        {children}
      </div>
    </div>
  );

  // Loader Component
  const Loader = () => (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-orange-200 dark:border-zinc-700" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-orange-500 animate-spin" />
      </div>
      <p className={theme.muted}>राशिफल लोड हो रहा है...</p>
    </div>
  );

  // Format current date in Hindi
  const formatDateHindi = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('hi-IN', options);
  };

  return (
    <div className={`min-h-screen ${theme.bg} ${theme.text} transition-colors duration-300`}>
      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* Header Navigation */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className={`flex items-center gap-2 px-4 py-2 rounded-full ${theme.card} border hover:shadow-md transition-all duration-300`}
          >
            <ArrowLeftIcon className="w-5 h-5" />
            <span className="font-medium">वापस</span>
          </button>
          <button
            onClick={onBack}
            className={`px-5 py-2 rounded-full ${theme.card} border hover:shadow-md transition-all duration-300 text-sm font-medium`}
          >
            राशि बदलें ↓
          </button>
        </div>

        {/* Hero Section */}
        <div className={`relative rounded-3xl ${theme.card} border p-8 mb-8 overflow-hidden`}>
          {activeTab === "daily" && (
            <div className={`relative rounded-2xl border ${theme.card} overflow-hidden`}>
              <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-orange-500/10 to-amber-500/5 rounded-full blur-3xl" />
              <div className="relative p-6">
                <div className="flex items-start gap-4">
                  <div className="relative flex-shrink-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl blur-lg opacity-50 animate-pulse" />
                    <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-4 border-orange-500/30 shadow-2xl">
                      <img
                        src="./astro.jpeg"
                        alt="ज्योतिषी मनोज व्यास"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-4 border-white dark:border-zinc-800"></div>
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-2xl font-bold ${theme.text} mb-1`}>
                      ज्योतिषी मनोज व्यास
                    </h3>
                    <p className={`text-sm ${theme.muted} mb-3`}>
                      वरिष्ठ ज्योतिषी एवं वास्तु विशेषज्ञ
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-full text-xs font-semibold shadow-lg">
                        ⭐ 4.9/5 रेटिंग
                      </span>

                    </div>

                  </div>
                </div>

              </div>
            </div>
          )}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-500/20 to-amber-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-purple-500/10 to-pink-500/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

          <div className="relative flex flex-col md:flex-row items-center gap-6">
            <div className="text-8xl md:text-9xl filter drop-shadow-lg animate-pulse">{zodiac.icon}</div>
            <div className="text-center md:text-left flex-1">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                आज का {zodiac.name} राशिफल
              </h1>
              <h2 className="text-xl md:text-2xl font-semibold mb-2">
                {zodiac.name} <span className={theme.muted}>| {zodiac.englishName}</span>
              </h2>
              <p className={`${theme.muted} mb-2`}>
                जिनका नाम <span className="font-semibold text-orange-500">{zodiac.letters}</span> से शुरू हो
              </p>
              <p className={`text-sm ${theme.muted} mb-4`}>{formatDateHindi()}</p>

              {/* Tab Buttons */}
              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                {["daily", "yearly"].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeTab === tab
                        ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/25"
                        : `${theme.card} border hover:border-orange-400`
                      }`}
                  >
                    {tab === "daily" ? "आज का राशिफल" : "वार्षिक राशिफल 2025"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Vedic Daily Sun Panel */}
        {dailyLoading ? (
          <div className={`${theme.card} border rounded-2xl p-6 mb-8`}>
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
              <span className={theme.muted}>वैदिक राशिफल लोड हो रहा है...</span>
            </div>
          </div>
        ) : dailyError ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-8">
            <p className="text-red-400 text-sm">{dailyError}</p>
          </div>
        ) : dailyRashifal && (() => {
          const top = dailyRashifal?.response || dailyRashifal?.data?.response || dailyRashifal?.data || dailyRashifal;
          const botText = top?.bot_response || top?.botResponse || top?.text || top?.horoscope;
          const luckyColor = top?.lucky_color || top?.luckyColor;
          const luckyColorCode = top?.lucky_color_code || top?.luckyColorCode;
          const luckyNumber = top?.lucky_number || top?.luckyNumber;
          const totalScore = top?.total_score || top?.totalScore;
          const remaining = dailyRashifal?.remaining_api_calls ?? dailyRashifal?.data?.remaining_api_calls;

          return botText && (
            <div className="mb-8">
              <SectionCard gradient="bg-gradient-to-br from-violet-500 to-purple-600" icon="🔮" title="वैदिक दैनिक भविष्यवाणी">
                <p className={`text-base leading-relaxed ${theme.text} whitespace-pre-wrap`}>{botText}</p>
                <div className="flex flex-wrap gap-3 mt-4">
                  {totalScore && (
                    <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${theme.card} border`}>
                      ⭐ स्कोर: {totalScore}
                    </span>
                  )}
                  {luckyColor && (
                    <span className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${theme.card} border`}>
                      <span className="w-3 h-3 rounded-full border" style={{ background: luckyColorCode || luckyColor }} />
                      {luckyColor}
                    </span>
                  )}
                  {Array.isArray(luckyNumber) && (
                    <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${theme.card} border`}>
                      🎯 लकी नंबर: {luckyNumber.join(", ")}
                    </span>
                  )}
                  {remaining != null && (
                    <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${theme.card} border`}>
                      📊 बची कॉल: {remaining}
                    </span>
                  )}
                </div>
              </SectionCard>
            </div>
          );
        })()}

        {/* Main Content */}
        {loading ? <Loader /> : error ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-center">
            <p className="text-red-400">{error}</p>
          </div>
        ) : rashifal ? (
          <div className="space-y-6">


            {/* Daily Tab Content */}


            {/* Yearly Tab Content */}


          </div>
        ) : (
          <div className={`${theme.card} border rounded-2xl p-12 text-center`}>
            <p className={theme.muted}>राशिफल डेटा उपलब्ध नहीं है।</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ZodiacDetail;