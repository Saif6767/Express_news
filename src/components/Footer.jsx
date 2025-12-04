import React, { useContext } from "react";
import { ThemeContext } from "./ThemeContext";
import { useSelector } from "react-redux";
import { selectTrendingTopics } from "../store/Slices/trendingTopicsSlice";
import { Link } from "react-router-dom";
import { selectCurrentUser } from "../store/Slices/authSlice";

export default function Footer() {
  const { darkMode } = useContext(ThemeContext);
  const topics = useSelector(selectTrendingTopics);
  const { categories } = useSelector((state) => state.category);
  const currentUser = useSelector(selectCurrentUser) || {};
  const { selectedCities = [], selectedStates = [] } = currentUser;

  // ✅ ये Quick Links को render करने के लिए नया function है
  const renderQuickLinks = (items) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-1">
      {items.map((item, idx) => (
        <Link key={idx} to={item.link}>
          <span
            className={`text-[12px] break-words hover:text-[#FF0009] ${
              darkMode ? "text-gray-300" : "text-gray-800"
            }`}
          >
            {item.name}
          </span>
        </Link>
      ))}
    </div>
  );

  const renderGridResponsive = (items) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-1">
      {items
        .filter((item) => String(item.name).toLowerCase() !== "global")
        .slice(0, 28)
        .map((item, idx) => (
          <Link key={idx} to={`/topics/${item?.slug}`}>
            <span
              className={`text-[12px] break-words hover:text-[#FF0009] ${
                darkMode ? "text-gray-300" : "text-gray-800"
              }`}
            >
              {item.name}
            </span>
          </Link>
        ))}
    </div>
  );

  const renderGridResponsiveForLocal = (items) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-1">
      {items
        .filter((item) => String(item.name).toLowerCase() !== "global")
        .slice(0, 28)
        .map((item, idx) => (
          <Link
            key={idx}
            to={
              item?.state?._id
                ? `/local/${item?.state?._id}/${item?._id}`
                : `/Local/${item?._id}`
            }
          >
            <span
              className={`text-[12px] break-words hover:text-[#FF0009] ${
                darkMode ? "text-gray-300" : "text-gray-800"
              }`}
            >
              {item.name}
            </span>
          </Link>
        ))}
    </div>
  );

  const renderGridResponsiveForCategory = (items) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-1">
      {items
        .filter((item) => String(item.name).toLowerCase() !== "global")
        .slice(0, 28)
        .map((item, idx) => (
          <Link key={idx} to={`/${item.slug}`}>
            <span
              className={`text-[12px] break-words hover:text-[#FF0009] ${
                darkMode ? "text-gray-300" : "text-gray-800"
              }`}
            >
              {item.name}
            </span>
          </Link>
        ))}
    </div>
  );

  const groupSites = [
    "DainikBhaskar.com",
    "DivyaBhaskar.com",
    "DivyaMarathi.com",
    "MoneyBhaskar.com",
  ];

  return (
    <div
      className={`${
      // className={`border-t border-gray-300${
        darkMode
          ? "bg-zinc-900 text-white border-gray-700"
          : "bg-[#FAFAFA] text-black border-gray-300"
      }`}
    >
      <footer
        className={` p-4 mt-8  max-w-7xl mx-auto text-sm  ${
          darkMode
            ? "bg-zinc-900 text-white border-gray-700"
            : "bg-[#FAFAFA] text-black border-gray-300"
        }`}
      >
        {/* Trending Topics */}
        <div className="mb-4">
          <h3 className="font-bold mb-1">Trending Topics</h3>
          {renderGridResponsive(topics)}
        </div>

        {/* Top Categories */}
        <div className="mb-4">
          <h3 className="font-bold mb-1">Top Categories</h3>
          {renderGridResponsiveForCategory(categories)}
        </div>

        {/* Local News */}
        {[...selectedCities, ...selectedStates].length > 0 && (
          <div className="mb-4">
            <h3 className="font-bold mb-1">Local News</h3>
            {renderGridResponsiveForLocal([
              ...selectedCities,
              ...selectedStates,
            ])}
          </div>
        )}

        {/* ✅ Quick Links - fixed */}
        <div className="mb-4">
          <h3 className="font-bold mb-1">Quick Links</h3>
          {renderQuickLinks([
            { name: "होम", link: "/" },
            { name: "वीडियो", link: "/videos" },
            { name: "सर्च", link: "/search" },
            { name: "टॉक शॉ", link: "/talkshow" },
            { name: "ई-पेपर", link: "/e-paper" },
            { name: "मैगजीन", link: "/e-paper/magzine" },
            // Static Hindi pages (route will fetch content from API)
            { name: "नियम व शर्तें", link: "/page/terms" },
            { name: "गोपनीयता नीति", link: "/page/policy" },
            { name: "हमारे बारे में", link: "/page/about" },
            { name: "संपर्क", link: "/page/contact" },
            { name: "सामान्य प्रश्न", link: "/page/faq" },
            { name: "सहायता", link: "/page/help" },
            {
              name: "लेख प्रकाशन की शर्तें",
              link: "/page/articlePublicationCondition",
            },
          ])}
        </div>

        {/* Group Sites */}
        {/* <div className="mb-4">
        <h3 className="font-bold mb-1">Our Group Site Links</h3>
        <div className="flex gap-2 flex-wrap">
          {groupSites.map((site, idx) => (
            <a
              key={idx}
              href={`https://${site}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-[12px] break-words hover:text-[#FF0009] ${
                darkMode ? "text-gray-300" : "text-gray-800"
              }`}
            >
              {site}
            </a>
          ))}
        </div>
      </div> */}

        <div
          className={`text-center mt-8 text-[11px] ${
            darkMode ? "text-gray-400" : "text-gray-600"
          }`}
        >
          &copy; {new Date().getFullYear()} Lion Express. All rights
          reserved.
        </div>
      </footer>
    </div>
  );
}
