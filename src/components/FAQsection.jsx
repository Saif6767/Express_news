import React, { useState, useContext } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { ThemeContext } from "./ThemeContext";

// default fallback FAQs in case parent doesn't provide any
const defaultFaqs = [
  {
    question: "Web Stories kya hai?",
    answer:
      "Web Stories ek short-form visual content hai jo videos aur images ke form me hota hai.",
  },
  {
    question: "Ye website mobile-friendly hai?",
    answer:
      "Haan, ye website responsive design follow karti hai aur mobile devices par bhi perfectly kaam karti hai.",
  },
  {
    question: "Video autoplay hota hai ya click karna padta hai?",
    answer: "Videos initially pause rehte hain, aur hover ya click karne par play hote hain.",
  },
  {
    question: "Kya mai stories download kar sakta hoon?",
    answer:
      "Abhi download functionality available nahi hai, sirf play aur view kar sakte ho.",
  },
];

const FAQsection = ({ faqs }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  const { darkMode } = useContext(ThemeContext);

  // use faqs passed from parent, otherwise fallback to defaults
  const items = Array.isArray(faqs) && faqs.length ? faqs : defaultFaqs;

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div
      className={`px-6 md:px-12 lg:px-24 py-8 pb-[100px] ${
        darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
      }`}
    >
      <h2
        className={`text-3xl md:text-4xl font-bold mb-10 text-center ${
          darkMode ? "text-white" : "text-black"
        }`}
      >
        FAQ - अक्सर पूछे जाने वाले सवाल
      </h2>

      <div
        className={`border rounded-xl overflow-hidden ${
          darkMode ? "border-gray-700" : "border-gray-300"
        }`}
      >
  {items.map((faq, index) => (
          <div key={index}>
            <button
              className={`w-full text-left px-6 py-5 md:py-6 flex justify-between items-center text-lg md:text-xl font-medium transition-colors duration-200 border-b ${
                darkMode
                  ? "bg-zinc-900 hover:bg-zinc-800 border-gray-700 text-white"
                  : "bg-white hover:bg-gray-100 border-gray-300 text-black"
              }`}
              onClick={() => toggleFAQ(index)}
            >
              <span>{faq.question}</span>
              <span className="text-2xl">
                {activeIndex === index ? <ChevronUp /> : <ChevronDown />}
              </span>
            </button>
            {activeIndex === index && (
              <div
                className={`px-6 py-5 md:py-6 border-b last:border-b-0 text-lg md:text-xl ${
                  darkMode
                    ? "bg-gray-800 border-gray-700 text-white"
                    : "bg-gray-50 border-gray-300 text-black"
                }`}
              >
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQsection;
