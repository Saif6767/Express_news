import React, { useState, useEffect, useContext } from "react";
import {
  User,
  Sun,
  Moon,
  Settings,
  LogOut,
  MessageSquare,
  Mail,
  ChevronDown,
} from "lucide-react";
import { ThemeContext } from "../../components/ThemeContext";
import axiosInstance from "../../services/axiosConfig.js";
import { isPublishedArticle } from "../../utils/articleUtils";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { clearCredentials } from "../../store/Slices/authSlice";
import Navbar from "../../components/Navbar.jsx";

const IMAGE_URL = import.meta.env.VITE_IMAGE_URL;

const Magzinee = () => {
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const [showUserModal, setShowUserModal] = useState(false);
  const [magazines, setMagazines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showEpaperModal, setShowEpaperModal] = useState(false);

  const { user, isAuthenticated } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const signupDate = new Date("2025-10-01");
  const currentDate = new Date();
  const oneWeekInMs = 7 * 24 * 60 * 60 * 1000;
  const isOneWeekCompleted = currentDate - signupDate < oneWeekInMs;

  useEffect(() => {
    const fetchMagazines = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get("/magazines");
        if (res.data.success) {
          const returned = res.data.magazines || [];
          setMagazines(returned.filter((m) => isPublishedArticle(m)));
        } else {
          setError("कोई मैग्जीन नहीं मिली।");
        }
      } catch (err) {
        //console.error(err);
        setError("डेटा लोड करने में त्रुटि हुई।");
      } finally {
        setLoading(false);
      }
    };
    fetchMagazines();
  }, []);

  const handleMagazineClick = (href) => {
    if (isOneWeekCompleted) {
      setShowEpaperModal(true);
    } else {
      navigate(href);
    }
  };

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/user/logout");
      dispatch(clearCredentials());
      setShowUserModal(false);
      navigate("/signup", { replace: true });
      alert("आप सफलतापूर्वक लॉग आउट हो गए हैं!");
    } catch (error) {
      //console.error(error);
      alert("लॉग आउट में त्रुटि हुई।");
    }
  };

  // Helper to render preview
  const renderPreview = (page) => {
    const url = `${IMAGE_URL}/${page.imageUrl}`;
    const isPdf = page.imageUrl.toLowerCase().endsWith(".pdf");

    if (isPdf) {
      return (
        <iframe
          src={`${url}#view=FitH&toolbar=0&navpanes=0`}
          title="PDF Preview"
          className="w-full h-full rounded-md block"
          style={{ border: "none", overflow: "hidden" }}
          scrolling="no"
          aria-hidden="false"
        />
      );
    } else {
      return (
        <img
          src={url}
          alt="Preview"
          className="w-full h-full object-cover rounded-md"
        />
      );
    }
  };

  return (
    // page-scoped container to apply CSS overrides only on this page
    <div className="magzinee-only-user">
      {/* Page-scoped overrides: hide all desktop nav items except the user button (.relative),
          and hide the mobile nav. We scope by .magzinee-only-user so Navbar file is not changed. */}
      <style>
        {`
          /* Hide all desktop nav children then show only the user container (.relative) */
          .magzinee-only-user header nav.hidden.md\\:flex > * { display: none !important; }
          .magzinee-only-user header nav.hidden.md\\:flex > .relative { display: flex !important; }

          /* Hide mobile nav entirely on this page */
          .magzinee-only-user header nav.flex.md\\:hidden { display: none !important; }

          /* Ensure nav layout doesn't collapse and logo remains visible */
          .magzinee-only-user header .container > .flex > .hidden { display: block !important; }
        `}
      </style>

      <div
        className={`${darkMode ? "bg-gray-900 text-white" : "bg-white text-black"
          } min-h-screen transition-colors duration-300`}
      >
        {/* HEADER - unchanged */}

        <Navbar />

        {/* MAGAZINES GRID */}
        <div className="xl:max-w-7xl container  mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4">मैग्जीन</h1>
          {loading ? (
            <p>लोड हो रहा है...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : magazines.length === 0 ? (
            <p>कोई मैग्जीन नहीं मिली।</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {magazines.map((mag) => {
                const firstPage = mag.pages?.[0];
                if (!firstPage) return null;

                return (
                  <div
                    key={mag._id}
                    onClick={() => handleMagazineClick(`/magazine/${mag._id}`)}
                    className={`p-4 cursor-pointer rounded-lg border border-black/10 cursor-pointer ${darkMode ? "bg-gray-800" : "bg-white"
                      }`}
                  >
                    <div className="w-full h-40 cursor-pointer bg-white border border-black/10 p-2 hide-scrollbar-element rounded-md overflow-hidden">
                      {renderPreview(firstPage)}
                    </div>
                    {/* <h2 className="text-lg font-semibold mt-2">{mag.title}</h2> */}

                    <div className="flex mt-3 cursor-pointer justify-between gap-2 items-center">
                      <p
                        className={`${darkMode ? "text-gray-400" : "text-gray-600"
                          } text-sm`}
                      >
                        {new Date(mag.publicationDate).toLocaleDateString(
                          "hi-IN"
                        )}
                      </p>
                      <div className=" flex items-center cursor-pointer justify-between">
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            const shareUrl = `${window.location.origin}/magazine/${mag._id}`;
                            const shareData = {
                              title: mag.title,
                              text: `पढ़ें: ${mag.title}`,
                              url: shareUrl,
                            };

                            if (navigator.share) {
                              try {
                                await navigator.share(shareData);
                              } catch (err) {
                                //console.error("Share failed:", err);
                              }
                            } else {
                              try {
                                await navigator.clipboard.writeText(shareUrl);
                                alert("लिंक कॉपी हो गया: " + shareUrl);
                              } catch (err) {
                                // fallback for older browsers
                                window.prompt(
                                  "कृपया इस लिंक को कॉपी करें:",
                                  shareUrl
                                );
                              }
                            }
                          }}
                          className={`inline-flex cursor-pointer  items-center gap-2 px-3 py-1 rounded-full text-sm ${darkMode
                              ? "bg-gray-700 text-white"
                              : " text-gray-800"
                            } hover:opacity-90 opacity-80`}
                          aria-label="Share magazine"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="inline-block"
                          >
                            <circle cx="18" cy="5" r="3"></circle>
                            <circle cx="6" cy="12" r="3"></circle>
                            <circle cx="18" cy="19" r="3"></circle>
                            <path d="M8.59 13.51L15.42 17.49"></path>
                            <path d="M15.41 6.51L8.59 10.49"></path>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* MODAL & FOOTER - unchanged */}
        {showEpaperModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div
              className={`p-6 rounded-lg text-center max-w-md relative ${darkMode ? "bg-gray-900 text-white" : "bg-white text-black"
                }`}
            >
              <button
                onClick={() => setShowEpaperModal(false)}
                className="absolute top-2 right-2 text-white text-xl font-bold hover:text-yellow-400"
              >
                ×
              </button>
              <div className="flex justify-center mb-4">
                <svg
                  className="w-16 h-16 text-yellow-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
              <p className="mb-4">
                आपको यह याद दिलाना है कि फ्री e-paper के लिए आपको 7 दिन पहले ही
                भुगतान करना होगा।
              </p>
              <button
                onClick={() => {
                  setShowEpaperModal(false);
                  navigate("/price");
                }}
                className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
              >
                रोज़ e-paper पढ़ें
              </button>
            </div>
          </div>
        )}

        <footer
          className={`w-full mt-10 p-4 text-center  text-xs text-gray-500 border-t ${darkMode ? "border-gray-700" : "border-gray-300"
            }`}
        >
          <div className="mb-2 flex flex-wrap justify-center items-center gap-2">
            <span className="cursor-pointer hover:underline">About Us</span> |{" "}
            <span className="cursor-pointer hover:underline">
              Cookie Policy
            </span>{" "}
            |{" "}
            <span className="cursor-pointer hover:underline">
              Privacy Policy
            </span>{" "}
            |{" "}
            <span className="cursor-pointer hover:underline">
              Terms and Conditions
            </span>{" "}
            |{" "}
            <span className="cursor-pointer hover:underline">
              Refunds Policy
            </span>{" "}
            | <span className="cursor-pointer hover:underline">Contact Us</span>
          </div>
          <div>Copyright@2024-25 Lion Express Ltd. All Rights Reserved</div>
        </footer>
      </div>
    </div>
  );
};

export default Magzinee;
