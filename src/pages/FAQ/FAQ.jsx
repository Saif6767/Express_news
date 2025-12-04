import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import FAQsection from "../../components/FAQsection";
import faqService from "../../services/faqService";

const FAQ = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await faqService.fetchFaqs();
        setFaqs(data || []);
      } catch (err) {
        console.error("Failed to fetch FAQs", err);
        setError("FAQs लोड करने में समस्या है।");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <>
      <Navbar />
      {loading ? (
        <div className="p-6 text-center">लोड हो रहा है...</div>
      ) : error ? (
        <div className="p-6 text-center text-red-500">{error}</div>
      ) : (
        <FAQsection faqs={faqs} />
      )}
    </>
  );
};

export default FAQ;