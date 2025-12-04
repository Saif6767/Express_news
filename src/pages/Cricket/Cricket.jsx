// Local.jsx
import React, { useContext } from "react";
import Navbar from "../../components/Navbar";
import Banner from "../../components/Banner";
import Category from "../../components/Category";
import FeedbackButton from "../../components/FeedbackButton ";
import RightPanel from "../../components/RightPanel";
import Footer from "../../components/Footer";
import fallbackImg from "../../assets/react.svg";
import { ThemeContext } from "../../components/ThemeContext";
import { useNavigate } from "react-router-dom";
import { Facebook, Twitter, Link2, ChevronRight } from "lucide-react";

const articles = [
  {
    id: 1,
    title:
      "विश्व कप में आज AUS vs BAN: ऑस्ट्रेलिया ने अपने तीनों मैच जीते, बांग्लादेश कभी नहीं हारा सकी",
    category: "क्रिकेट",
    authorImg: "https://via.placeholder.com/100x100",
  },
  {
    id: 2,
    title: "भारतीय टीम ने न्यूजीलैंड को 2-0 से क्लीन स्वीप किया",
    category: "क्रिकेट",
    authorImg: "https://via.placeholder.com/100x100",
  },
];

const Cricket = () => {
  const { darkMode } = useContext(ThemeContext);
  const navigate = useNavigate();

  return (
    <div
      className={`${
        darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
      } flex flex-col min-h-screen`}
    >
      {/* Navbar */}
      <Navbar />

      {/* Banner (desktop only) */}
      <div className="hidden md:block">
        <Banner />
      </div>

      {/* Category - Mobile horizontal scroll */}
      <div className={`sticky top-14  z-[1000] md:hidden no-scrollbar md:pl-4 md:mt-2 ${darkMode ? "bg-[#18181B]" : "bg-[#FAFAFA]"} overflow-x-auto `}>
        <Category mobile />
      </div>

      {/* Main content */}
      <div className="container max-w-7xl  mx-auto px-4 flex flex-col md:flex-row flex-1 gap-4 mt-4">
        {/* Left - Category (desktop) */}
        <div
          className={`hidden md:block w-1/5 pr-4  ${
            darkMode ? "border-gray-700" : "border-gray-400"
          }`}
        >
          <Category />
        </div>

        {/* Middle - Local News Section */}
        <div className="w-full md:w-3/5 flex flex-col gap-4 h-full md:border-[1px] md:border-black/10  mb-4 h-[calc(100vh-64px)] overflow-y-auto hide-scrollbar">
          <div>
            <h2 className="text-lg font-bold mb-4 border-b-2 border-[#FF0009] inline-block">
              क्रिकेट
            </h2>

            {/* Schedule Tab */}
            <div
              className={`flex items-center gap-2 p-3 rounded-lg mb-6 ${
                darkMode
                  ? "bg-green-900/30 border border-green-700"
                  : "bg-green-100 border border-green-300"
              }`}
            >
              <div
                className={`w-8 h-8 ${
                  darkMode ? "bg-green-600" : "bg-green-500"
                } text-white rounded-full flex items-center justify-center font-bold text-sm`}
              >
                ⏱️
              </div>
              <span className="font-semibold flex-1">शेड्यूल</span>
              <ChevronRight className="w-5 h-5" />
            </div>

            {/* Match Result Card */}
            <div
              className={`p-4 rounded-lg mb-6 ${
                darkMode
                  ? "bg-zinc-800 text-white border border-gray-700"
                  : "bg-white text-black border border-gray-300"
              } transition-colors duration-200`}
            >
              <p className="text-sm text-gray-500 mb-3">
                दूसरा टेस्ट, शुक्रवार, 10 अक्टूबर, दिल्ली
              </p>

              <div className="flex items-center justify-between mb-4">
                {/* India */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">🇮🇳</span>
                    <span className="font-semibold">भारत</span>
                  </div>
                  <p className="text-xl font-bold text-yellow-400">
                    518-5 d / 124-3 (35.2)
                  </p>
                </div>

                {/* vs */}
                <div className="px-4">
                  <span
                    className={`text-sm font-medium ${
                      darkMode ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    vs
                  </span>
                </div>

                {/* West Indies */}
                <div className="flex-1 text-right">
                  <div className="flex items-center justify-end gap-2 mb-2">
                    <span className="font-semibold">वेस्ट इंडीज</span>
                    <span className="text-2xl">🏏</span>
                  </div>
                  <p className="text-xl font-bold">
                    248-10 (f/o) / 390-10 (118.5)
                  </p>
                </div>
              </div>

              <p className="text-sm text-green-600 font-medium">
                भारत ने वेस्ट इंडीज को 7 विकेट से हराया
              </p>
            </div>

            {/* Articles Section */}
            <section
              className={`py-8 px-4 md:px-4 rounded-lg ${
                darkMode
                  ? "bg-zinc-800 text-white border border-gray-700"
                  : "bg-white text-black border border-gray-300"
              } transition-colors duration-200`}
            >
              <div className="space-y-6">
                {articles.map((item, index) => (
                  <div
                    key={index}
                    className={`flex flex-col md:flex-row items-start justify-between gap-4 border-b pb-4 ${
                      darkMode ? "border-zinc-700" : "border-gray-300"
                    }`}
                  >
                    {/* Left content */}
                    <div className="flex-1">
                      <p
                        className={`text-sm font-medium px-2 py-1 w-fit rounded-md mb-2 ${
                          darkMode
                            ? "bg-zinc-800 text-gray-300"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.category}
                      </p>
                      <h3
                        className="text-lg md:text-xl font-semibold leading-snug hover:text-[#FF0009] cursor-pointer transition"
                        onClick={() => navigate(`/cricket/${item.id}`)}
                      >
                        {item.title}
                      </h3>

                      {/* Social Icons */}
                      <div className="flex items-center gap-3 mt-3 text-gray-500">
                        <Facebook className="w-5 h-5 cursor-pointer hover:text-blue-600" />
                        <Twitter className="w-5 h-5 cursor-pointer hover:text-sky-500" />
                        <Link2 className="w-5 h-5 cursor-pointer hover:text-green-600" />
                      </div>
                    </div>

                    {/* Right content: Author image */}
                    <div className="w-full md:w-36 flex-shrink-0">
                      <img
                        src={
                          item.authorImg?.startsWith("http")
                            ? item.authorImg
                            : `https://${item.authorImg}`
                        }
                        alt="author"
                        className="w-full h-28 object-cover rounded-md shadow-md cursor-pointer"
                        onClick={() => navigate(`/cricket/${item.id}`)}
                        onError={(e) => {
                          // if external host fails (DNS or network), fall back to a local asset
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = fallbackImg;
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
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
      <Footer />
    </div>
  );
};

export default Cricket;
