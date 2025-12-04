// Local.jsx
import React, { useContext } from "react";
import Navbar from "../../components/Navbar";
import Banner from "../../components/Banner";
import {Facebook, Twitter, Link2} from 'lucide-react'
import Category from "../../components/Category";
import FeedbackButton from "../../components/FeedbackButton ";
import RightPanel from "../../components/RightPanel";
import Footer from "../../components/Footer";
import { ThemeContext } from "../../components/ThemeContext";

const articles = [
  {
    title: "जयती घोष का कॉलम: पूरी दुनिया में निवेश के नए पैटर्न उभरकर सामने आ रहे हैं",
    category: "ऑपिनियन",
    authorImg: "https://via.placeholder.com/100x100",
  },
  {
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

const trendingTopics = [
  "लोकल न्यूज़",
  "शहर की खबरें",
  "ट्रैफिक अपडेट",
  "मौसम",
  "त्यौहार",
];

const BiharElection = () => {
  const { darkMode } = useContext(ThemeContext);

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
        <div className="w-full md:w-3/5 flex flex-col gap-4 h-full md:border-[1px] md:border-black/10  mb-4">
          <div>
            <h2 className="text-lg font-bold mb-2 pb-1 border-[#FF0009] inline-block">
              बिहार चुनाव
            </h2>
          </div>

          {/* मेरा शहर */}
          <div>
            <h2 className="text-xs font-bold mb-2 border-b pb-1 border-[#FF0009] inline-block">
              मेरा शहर
            </h2>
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
                    <h3 className="text-lg md:text-xl font-semibold leading-snug hover:text-[#FF0009] cursor-pointer transition">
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
                      className="w-full h-28 object-cover rounded-md shadow-md"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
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

export default BiharElection;
