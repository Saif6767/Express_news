import React from "react";
import { useContext } from "react";
import { ThemeContext } from "../../components/ThemeContext";
import WebStories from "../../components/WebStories";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const WebStory = () => {
  const { darkMode } = useContext(ThemeContext);
  const bgClass = darkMode ? "bg-zinc-900 text-white" : "bg-white text-black";
  return (
    <div className={`${bgClass} min-h-screen`}>
      <Navbar />
      
      {/* Banner Section */}
      <div className="relative w-full">
        <img
          src={"/webbg-2.png"}
          alt="Banner"
          className="w-full h-64 md:h-80 object-cover"
        />
        <div className="absolute left-1/2 transform -translate-x-1/2 -bottom-24">
          <div className="w-40 h-40 rounded-full border-4 border-white overflow-hidden shadow-lg">
            <img
              src={"lion-logo.png"}
              alt="Logo Circle"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Heading under logo */}
      <div className="mt-24 text-center px-4">
        <h1 className={`text-3xl md:text-4xl font-bold leading-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Celebrity Visual Stories | Lifestyle Web Stories | Tech Tips & Tricks - <br /> Dainik Bhaskar
        </h1>
        <p className={`text-lg md:text-xl mt-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          View the Latest Web Stories from Entertainment, Politics, Business, Lifestyle, Sports and other <br /> Sections.
        </p>
        <div className={`mt-16 w-full mx-auto h-0.5 ${darkMode ? 'bg-zinc-700' : 'bg-black'}`}></div>
      </div>

      {/* Web Stories Section */}
      <div className="pt-8 px-4 pb-12 max-w-7xl mx-auto">
        <WebStories />
      </div>
      
      <Footer />
    </div>
  );
};

export default WebStory;
