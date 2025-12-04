// Local.jsx
import React, { useContext } from "react";
import Navbar from "../../components/Navbar";
import Banner from "../../components/Banner";
import Category from "../../components/Category";
import FeedbackButton from "../../components/FeedbackButton ";
import RightPanel from "../../components/RightPanel";
import Footer from "../../components/Footer";
import { ThemeContext } from "../../components/ThemeContext";

const BhaskarKhaas = () => {
  const { darkMode } = useContext(ThemeContext);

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
      <div className="container mx-auto px-4 flex flex-col md:flex-row flex-1 gap-4 mt-4">
        {/* Left - Category (desktop) */}
        <div
          className={`hidden md:block w-1/5 pr-4  ${
            darkMode ? "border-gray-700" : "border-gray-400"
          }`}
        >
          <Category />
        </div>

        {/* Middle - Local News Section */}
        <div className="w-full md:w-3/5 flex flex-col gap-6">
          <div>
            <h2 className="text-lg font-bold mb-4 border-b-2 border-[#FF0009] inline-block">
              भास्कर खास
            </h2>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {/* Card 1 */}
              <div
                className={`rounded-lg overflow-hidden shadow-md hover:shadow-xl transition cursor-pointer ${
                  darkMode ? "bg-gray-800 text-white" : "bg-white text-black"
                }`}
              >
                <img
                  src="https://via.placeholder.com/300x200"
                  alt="Card 1"
                  className="w-full h-40 object-cover"
                />
                <div className="p-3">
                  <p className="text-sm font-semibold">
                    यह पहली खबर का छोटा विवरण है।
                  </p>
                </div>
              </div>

              {/* Card 2 */}
              <div
                className={`rounded-lg overflow-hidden shadow-md hover:shadow-xl transition cursor-pointer ${
                  darkMode ? "bg-gray-800 text-white" : "bg-white text-black"
                }`}
              >
                <img
                  src="https://via.placeholder.com/300x200"
                  alt="Card 2"
                  className="w-full h-40 object-cover"
                />
                <div className="p-3">
                  <p className="text-sm font-semibold">
                    यह दूसरी खबर का छोटा विवरण है।
                  </p>
                </div>
              </div>

              {/* Card 3 */}
              <div
                className={`rounded-lg overflow-hidden shadow-md hover:shadow-xl transition cursor-pointer ${
                  darkMode ? "bg-gray-800 text-white" : "bg-white text-black"
                }`}
              >
                <img
                  src="https://via.placeholder.com/300x200"
                  alt="Card 3"
                  className="w-full h-40 object-cover"
                />
                <div className="p-3">
                  <p className="text-sm font-semibold">
                    यह तीसरी खबर का छोटा विवरण है।
                  </p>
                </div>
              </div>
              <div
                className={`rounded-lg overflow-hidden shadow-md hover:shadow-xl transition cursor-pointer ${
                  darkMode ? "bg-gray-800 text-white" : "bg-white text-black"
                }`}
              >
                <img
                  src="https://via.placeholder.com/300x200"
                  alt="Card 3"
                  className="w-full h-40 object-cover"
                />
                <div className="p-3">
                  <p className="text-sm font-semibold">
                    यह तीसरी खबर का छोटा विवरण है।
                  </p>
                </div>
              </div>
              <div
                className={`rounded-lg overflow-hidden shadow-md hover:shadow-xl transition cursor-pointer ${
                  darkMode ? "bg-gray-800 text-white" : "bg-white text-black"
                }`}
              >
                <img
                  src="https://via.placeholder.com/300x200"
                  alt="Card 3"
                  className="w-full h-40 object-cover"
                />
                <div className="p-3">
                  <p className="text-sm font-semibold">
                    यह तीसरी खबर का छोटा विवरण है।
                  </p>
                </div>
              </div>
              <div
                className={`rounded-lg overflow-hidden shadow-md hover:shadow-xl transition cursor-pointer ${
                  darkMode ? "bg-gray-800 text-white" : "bg-white text-black"
                }`}
              >
                <img
                  src="https://via.placeholder.com/300x200"
                  alt="Card 3"
                  className="w-full h-40 object-cover"
                />
                <div className="p-3">
                  <p className="text-sm font-semibold">
                    यह तीसरी खबर का छोटा विवरण है।
                  </p>
                </div>
              </div>
            </div>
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

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default BhaskarKhaas;
