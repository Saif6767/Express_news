// Local.jsx
import React, { useContext } from "react";
import Navbar from "../../components/Navbar";
import Banner from "../../components/Banner";
import Category from "../../components/Category";
import TrendingTopics from "../../components/TrendingTopics";
import FeedbackButton from "../../components/FeedbackButton ";
import RightPanel from "../../components/RightPanel";
import Footer from "../../components/Footer";
import { ThemeContext } from "../../components/ThemeContext";
import { Facebook, Twitter, Link2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom';

const articles = [
  {
    id: 1,
    title: "जयती घोष का कॉलम: पूरी दुनिया में निवेश के नए पैटर्न उभरकर सामने आ रहे हैं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },
  {
    id: 2,
    title: "शीला भट्ट का कॉलम: ट्रंप की मनमानी ने हमारे लिए नई मुश्किलें खड़ी कीं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },
  {
    title: "दत्तात्रेय होसबाले का कॉलम: संघ की यात्रा में कई लोग सहयोगी रहे हैं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },
  {
    title: "दत्तात्रेय होसबाले का कॉलम: संघ की यात्रा में कई लोग सहयोगी रहे हैं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },

  {
    title: "दत्तात्रेय होसबाले का कॉलम: संघ की यात्रा में कई लोग सहयोगी रहे हैं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },

  {
    title: "दत्तात्रेय होसबाले का कॉलम: संघ की यात्रा में कई लोग सहयोगी रहे हैं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },
  {
    title: "दत्तात्रेय होसबाले का कॉलम: संघ की यात्रा में कई लोग सहयोगी रहे हैं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },
  {
    title: "दत्तात्रेय होसबाले का कॉलम: संघ की यात्रा में कई लोग सहयोगी रहे हैं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },
  {
    title: "दत्तात्रेय होसबाले का कॉलम: संघ की यात्रा में कई लोग सहयोगी रहे हैं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },
  {
    title: "दत्तात्रेय होसबाले का कॉलम: संघ की यात्रा में कई लोग सहयोगी रहे हैं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },

];

const Sports = () => {
  const { darkMode } = useContext(ThemeContext);
  const navigate = useNavigate();

  return (
    <div
      className={`${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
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
          className={`hidden md:block w-1/5 pr-4  ${darkMode ? "border-gray-700" : "border-gray-400"
            }`}
        >
          <Category />
        </div>

        {/* Middle - Local News Section */}
        <div className="w-full md:w-3/5 flex flex-col gap-6">
          <div>
            <h2 className="text-lg font-bold mb-4 border-b-2 border-[#FF0009] inline-block">
              स्पोर्ट्स
            </h2>

            {/* Trending topics for sports */}
            <div className="mb-4">
              <TrendingTopics category={"sports"} />
            </div>

            <section
              className={`py-8 px-4 md:px-10 transition-colors duration-300 ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
                }`}
            >

              <div className="space-y-6">
                {articles.map((item, index) => (
                  <div
                    key={index}
                    className={`flex flex-col md:flex-row items-start justify-between gap-4 border-b pb-4 ${darkMode ? "border-zinc-700" : "border-gray-300"
                      }`}
                  >
                    {/* Left content */}
                    <div className="flex-1">
                      <p
                        className={`text-sm font-medium px-2 py-1 w-fit rounded-md mb-2 ${darkMode ? "bg-zinc-800 text-gray-300" : "bg-gray-100 text-gray-600"
                          }`}
                      >
                        {item.category}
                      </p>
                      <h3
                        className="text-lg md:text-xl font-semibold leading-snug hover:text-[#FF0009] cursor-pointer transition"
                        onClick={() => navigate(`/sports/${item.id}`)}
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
                        src={item.authorImg}
                        alt="author"
                        className="w-full h-28 object-cover rounded-md shadow-md cursor-pointer"
                        onClick={() => navigate(`/sports/${item.id}`)}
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
      <Footer />
    </div>
  );
};

export default Sports;
