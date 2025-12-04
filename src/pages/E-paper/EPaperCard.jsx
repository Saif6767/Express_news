import React, { useContext, useEffect, useState, useRef, useMemo } from "react";
import { ThemeContext } from "../../components/ThemeContext.jsx";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../services/axiosConfig.js";
import { isPublishedArticle } from "../../utils/articleUtils";

const IMAGE_URL = import.meta.env.VITE_IMAGE_URL;

// Utility: LocalStorage thumbnail cache
const getCachedThumbnail = (id) => {
  try {
    const data = localStorage.getItem(`epaper_thumb_${id}`);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

const setCachedThumbnail = (id, imgData) => {
  try {
    localStorage.setItem(`epaper_thumb_${id}`, JSON.stringify(imgData));
  } catch {
    // Ignore quota errors
  }
};

// Lazy thumbnail wrapper
const LazyThumbnail = React.memo(({ paper, renderMedia }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {visible ? (
        renderMedia(paper)
      ) : (
        <div className="w-full h-40 bg-gray-100 rounded-md mb-3 animate-pulse" />
      )}
    </div>
  );
});

const EPaperCard = ({ onCardClick, isLoggedIn, selectedDate, today }) => {
  const { darkMode } = useContext(ThemeContext);
  const navigate = useNavigate();

  const [epapers, setEpapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pdfThumbnails, setPdfThumbnails] = useState({});
  const pdfThumbRef = useRef({});

  // Trial period logic (if needed later)
  const signupDate = new Date("2025-10-08");
  const currentDate = new Date();
  const oneWeekInMs = 7 * 24 * 60 * 60 * 1000;
  const isOneWeekCompleted = currentDate - signupDate >= oneWeekInMs;

  // Fetch e-papers
  useEffect(() => {
    let isMounted = true;

    const fetchEpapers = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        // Format selected date
        if (selectedDate) {
          const d = new Date(selectedDate);
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, "0");
          const dd = String(d.getDate()).padStart(2, "0");
          params.append("date", `${yyyy}-${mm}-${dd}`);
        }

        const url = params.toString() ? `/epapers?${params.toString()}` : "/epapers";
        const res = await axiosInstance.get(url);

        if (!isMounted) return;

        // Get epapers or magazines
        const data = res.data?.epapers?.length
          ? res.data.epapers
          : res.data?.magazines || [];

        // Filter if available
        if (data.length > 0) {
          setEpapers(data.filter((p) => isPublishedArticle(p)));
        } else {
          setEpapers([]);

          // Check if selected date is tomorrow
          if (selectedDate) {
            const selected = new Date(selectedDate).setHours(0, 0, 0, 0);
            const tomorrow = new Date().setHours(0, 0, 0, 0) + 24 * 60 * 60 * 1000;

            if (selected === tomorrow) {
              setError("कल का कोई e-paper उपलब्ध नहीं है।");
            } else {
              setError("इस तारीख के लिए कोई e-paper उपलब्ध नहीं है।");
            }
          } else {
            setError("अभी कोई e-paper उपलब्ध नहीं है।");
          }
        }
      } catch (err) {
        //console.error("Error fetching e-papers:", err);

        setError(
          selectedDate
            ? "इस तारीख के e-paper लोड करने में त्रुटि हुई।"
            : "e-paper लोड करने में त्रुटि हुई।"
        );

        setEpapers([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };


    fetchEpapers();
    return () => {
      isMounted = false;
    };
  }, [selectedDate, today]);

  // Handle card click
  const handleEpaperClick = (id) => {
    if (!isLoggedIn) {
      onCardClick();
      return;
    }
    try {
      const params = new URLSearchParams();
      if (selectedDate) {
        const d = new Date(selectedDate);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        params.append("date", `${yyyy}-${mm}-${dd}`);
      }
      const q = params.toString() ? `?${params.toString()}` : "";
      navigate(`/epapers/${id}${q}`);
    } catch (e) {
      navigate(`/epapers/${id}`);
    }
  };

  // Helper: check if file is PDF
  const isPdfFile = (url) => {
    return url?.toLowerCase().endsWith(".pdf");
  };

  // Helper: get proper file URL
  const getFileUrl = (paper) => {
    const fileUrl = paper.pages?.[0]?.fileUrl;
    if (!fileUrl) return null;
    if (fileUrl.startsWith("http")) return fileUrl;
    return `${IMAGE_URL}/${fileUrl}`;
  };

  // Generate PDF thumbnail
  const generatePdfThumbnail = async (pdfUrl, paperId) => {
    if (pdfThumbRef.current[paperId]) return pdfThumbRef.current[paperId];

    const cached = getCachedThumbnail(paperId);
    if (cached) {
      pdfThumbRef.current[paperId] = cached;
      setPdfThumbnails((prev) => ({ ...prev, [paperId]: cached }));
      return cached;
    }

    try {
      const pdfjsLib = await import("pdfjs-dist/build/pdf");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const pdf = await pdfjsLib.getDocument(pdfUrl).promise;
      const page = await pdf.getPage(1);
      const vp = page.getViewport({ scale: 0.5 });
      const canvas = document.createElement("canvas");
      canvas.width = vp.width;
      canvas.height = vp.height;
      await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
      const imgData = canvas.toDataURL("image/png");

      pdfThumbRef.current[paperId] = imgData;
      setCachedThumbnail(paperId, imgData);
      setPdfThumbnails((prev) => ({ ...prev, [paperId]: imgData }));
      return imgData;
    } catch (err) {
      //console.warn("PDF preview failed:", err);
      return null;
    }
  };

  // Render media (memoized for speed)
  const renderMedia = useMemo(
    () => (paper) => {
      const fileUrl = getFileUrl(paper);
      const paperId = paper._id;

      if (!fileUrl) {
        return (
          <img
            src="https://placehold.co/400x300?text=No+Image"
            alt={paper.publicationName || "E-Paper"}
            className="w-full h-44 object-top object-cover rounded-md mb-3"
          />
        );
      }

      if (isPdfFile(fileUrl)) {
        if (pdfThumbnails[paperId]) {
          return (
            <img
              src={pdfThumbnails[paperId]}
              alt="PDF Preview"
              className="w-full h-44 object-top object-cover rounded-md mb-3"
            />
          );


        }
        if (!pdfThumbRef.current[paperId]) {
          generatePdfThumbnail(fileUrl, paperId);
        }
        return (
          <div className="relative w-full h-40 bg-gray-100 rounded-md mb-3 flex flex-col items-center justify-center border-2 border-dashed border-gray-300">
            <svg
              className="w-10 h-10 text-red-500 mb-2"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-xs text-gray-600 font-medium">PDF E-Paper</span>
            <span className="text-xs text-gray-500">Loading preview...</span>
          </div>
        );
      }

      return (
        <img
          src={fileUrl}
          alt={paper.publicationName || "E-Paper"}
          className="w-full h-44 object-top object-cover rounded-md mb-3"
          onError={(e) => {
            e.target.src = "https://placehold.co/400x300?text=Image+Error";
          }}
        />
      );
    },
    [pdfThumbnails]
  );

  return (
    <div
      className={`min-h-screen p-4 sm:p-8 transition-all duration-300 max-w-7xl mx-auto ${darkMode ? "bg-black text-white" : "bg-gray-50 text-black"
        }`}
    >
      <h2
        className={`text-3xl font-normal mb-8 border-b pb-2 ${darkMode ? "border-gray-700" : "border-gray-300"
          }`}
      >
        मेरा पसंदीदा शहर
      </h2>

      {/* Loading & Error States */}
      {loading ? (
        <div className="flex justify-center items-center min-h-[300px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className={`text-lg ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
              लोड हो रहा है...
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="flex justify-center items-center min-h-[300px]">
          <div className={`max-w-md w-full mx-auto p-6 rounded-lg text-center ${darkMode ? "bg-zinc-900" : "bg-white"
            } shadow-lg`}>
            <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${darkMode ? "bg-red-900/20" : "bg-red-50"
              }`}>
              <svg
                className="w-8 h-8 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className={`text-xl font-semibold mb-2 ${darkMode ? "text-white" : "text-gray-900"
              }`}>
              कोई e-paper नहीं मिला
            </h3>
            <p className={`${darkMode ? "text-gray-400" : "text-gray-600"}`}>
              {error}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {epapers.map((paper) => (
            <div
              key={paper._id}
              onClick={() => handleEpaperClick(paper._id)}
              className={`${darkMode ? "bg-zinc-900" : "bg-white"
                } p-2 rounded-lg shadow-lg hover:shadow-xl transition cursor-pointer`}
            >
              {paper?.state && (
                <h2 className="text-lg font-semibold line-clamp-1">
                  {paper.state.name}
                </h2>
              )}

              {/* Lazy thumbnail */}
              <LazyThumbnail paper={paper} renderMedia={renderMedia} />

              <p
                className={`${darkMode ? "text-gray-400" : "text-gray-600"
                  } text-sm`}
              >
                {paper.publicationDate
                  ? new Date(paper.publicationDate).toLocaleDateString("hi-IN")
                  : "No Date"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EPaperCard;