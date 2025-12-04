import React, { useEffect, useState, useContext, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../../services/axiosConfig";
import { ThemeContext } from "../../components/ThemeContext";
import { GrPrevious, GrNext } from "react-icons/gr";
import { FaPlus, FaMinus } from "react-icons/fa";
import { RotateCcw } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";

const IMAGE_URL = import.meta.env.VITE_IMAGE_URL;

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export default function MagazineDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { darkMode } = useContext(ThemeContext);
  const [magazine, setMagazine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [numPages, setNumPages] = useState(null);
  const [pdfData, setPdfData] = useState(null);

  const pdfOptions = useMemo(() => ({ cMapUrl: "cmaps/", cMapPacked: true }), []);

  useEffect(() => {
    const fetchMagazine = async () => {
      try {
        setLoading(true);
        //console.log("📰 Fetching magazine:", `/magazines/${id}`);
        const res = await axiosInstance.get(`/magazines/${id}`);
        //console.log("✅ Magazine response:", res.data);

        if (res.data.success && res.data.data) {
          setMagazine(res.data.data);
        } else {
          setError("मैगज़ीन नहीं मिली।");
        }
      } catch (err) {
        //console.error("❌ Magazine fetch error:", err);
        setError("डेटा लोड करने में त्रुटि हुई।");
      } finally {
        setLoading(false);
      }
    };
    fetchMagazine();
  }, [id]);

  // 📄 Fetch PDF as Base64 (CORS bypass)
  const fetchPdfAsBase64 = async (url) => {
    //console.log("📦 Fetching PDF:", url);
    try {
      const response = await fetch(url, {
        mode: "cors", // 👈 "no-cors" hide errors, so let's use "cors" to see the failure
      });

      //console.log("📡 Fetch response status:", response.status, response);
      if (!response.ok) {
        throw new Error(`Failed to fetch PDF (status: ${response.status})`);
      }

      const blob = await response.blob();
      //console.log("🧾 Blob received:", blob);

      const reader = new FileReader();
      return await new Promise((resolve) => {
        reader.onloadend = () => {
          //console.log("✅ PDF converted to Base64 successfully");
          resolve(reader.result);
        };
        reader.onerror = (e) => {
          //console.error("❌ FileReader error:", e);
        };
        reader.readAsDataURL(blob);
      });
    } catch (err) {
      //console.error("🚫 PDF load error:", err);
      setError("PDF लोड करने में समस्या हुई।");
      return null;
    }
  };

  useEffect(() => {
    const loadPdf = async () => {
      if (!magazine || !magazine.pages || magazine.pages.length === 0) {
        //console.log("⚠️ No magazine pages found yet");
        return;
      }

      const current = magazine.pages[currentPage - 1];
      //console.log("📘 Current page object:", current);

      const isPdf = current.imageUrl?.toLowerCase().endsWith(".pdf");
      //console.log("🧩 Is PDF:", isPdf);

      if (isPdf) {
        const fileUrl = `${IMAGE_URL}/${current.imageUrl}`;
        //console.log("🔗 File URL:", fileUrl);
        const dataUrl = await fetchPdfAsBase64(fileUrl);
        setPdfData(dataUrl);
      } else {
        //console.log("🖼️ It's an image, not a PDF");
        setPdfData(null);
      }
    };

    loadPdf();
  }, [magazine, currentPage]);

  // Render conditions
  if (loading) return <p className="text-center p-4">लोड हो रहा है...</p>;
  if (error) return <p className="text-center text-red-500 p-4">{error}</p>;
  if (!magazine || !magazine.pages || magazine.pages.length === 0)
    return <p className="text-center text-gray-500">मैगज़ीन नहीं मिली।</p>;

  const totalPages = magazine.pages.length;
  const current = magazine.pages[currentPage - 1];
  const isPdf = current.imageUrl.toLowerCase().endsWith(".pdf");
  const fileUrl = `${IMAGE_URL}/${current.imageUrl}`;

  //console.log("🧾 Rendering page:", currentPage, "/", totalPages, "| File:", fileUrl);

  return (
    <div
      className={`min-h-screen p-4 relative ${darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-black"
        }`}
    >
      <button
        onClick={() => navigate(-1)}
        className="absolute top-4 left-4 text-[#FF0009] hover:underline font-medium z-20"
      >
        ← वापस जाएं
      </button>

      <div className="max-w-5xl mx-auto text-center relative">
        <h1 className="text-3xl font-bold mb-2">{magazine.title}</h1>
        <p className="text-sm mb-4">
          प्रकाशन तिथि:{" "}
          {new Date(magazine.publicationDate).toLocaleDateString("hi-IN")}
        </p>

        <div
          className={`flex gap-3 justify-center sm:justify-end mb-4 ${darkMode ? "text-gray-300" : "text-gray-600"
            }`}
        >
          <button
            onClick={() => setZoomLevel((z) => Math.min(z + 0.2, 3))}
            disabled={zoomLevel >= 3}
            className={`p-2 rounded-full ${zoomLevel >= 3
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#FF0009] hover:bg-[#FF0009] text-white"
              }`}
          >
            <FaPlus className="w-4 h-4" />
          </button>

          <button
            onClick={() => setZoomLevel(1)}
            disabled={zoomLevel === 1}
            className={`p-2 rounded-full ${zoomLevel === 1
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#FF0009] hover:bg-[#FF0009] text-white"
              }`}
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setZoomLevel((z) => Math.max(z - 0.2, 0.5))}
            disabled={zoomLevel <= 0.5}
            className={`p-2 rounded-full ${zoomLevel <= 0.5
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#FF0009] hover:bg-[#FF0009] text-white"
              }`}
          >
            <FaMinus className="w-4 h-4" />
          </button>
        </div>

        <div
          className={`rounded-lg overflow-hidden shadow-lg mx-auto relative ${darkMode ? "bg-gray-800" : "bg-white"
            }`}
        >
          <div
            className="relative w-full flex justify-center items-start overflow-auto"
            style={{
              cursor: zoomLevel !== 1 ? "grab" : "default",
              height: "85vh",
            }}
          >
            <div
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: "top center",
                transition: "transform 0.2s ease-in-out",
              }}
            >
              {isPdf ? (
                pdfData ? (
                  <Document
                    file={pdfData}
                    onLoadSuccess={({ numPages }) => {
                      //console.log("✅ PDF Loaded with pages:", numPages);
                      setNumPages(numPages);
                    }}
                    onLoadError={(err) => console.error("❌ PDF Load Error:", err)}
                    loading={<div className="p-6">PDF लोड हो रहा है...</div>}
                    options={pdfOptions}
                  >
                    <Page
                      pageNumber={1}
                      width={800}
                      renderMode="canvas"
                      className="mx-auto"
                    />
                  </Document>
                ) : (
                  <p className="p-6 text-gray-500">PDF लोड हो रहा है...</p>
                )
              ) : (
                <img
                  src={fileUrl}
                  alt={`पेज ${current.pageNumber}`}
                  className="block max-w-none"
                  style={{
                    width: "auto",
                    height: "80vh",
                    objectFit: "contain",
                  }}
                  onError={(e) => console.error("❌ Image load failed:", e)}
                  onLoad={() => console.log("✅ Image loaded:", fileUrl)}
                />
              )}
            </div>
          </div>

          <div className="p-3 text-center text-sm">
            पेज {current.pageNumber} / {totalPages}
          </div>
        </div>

        <div className="flex justify-between mt-6">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${currentPage === 1
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#FF0009] hover:bg-[#FF0009] text-white"
              }`}
          >
            <GrPrevious size={20} /> पिछला
          </button>

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${currentPage === totalPages
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#FF0009] hover:bg-[#FF0009] text-white"
              }`}
          >
            अगला <GrNext size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
