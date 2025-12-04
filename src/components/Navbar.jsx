import React, { useState, useContext, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Sun,
  Moon,
  Home,
  Video,
  Search,
  BookOpen,
  Newspaper,
  User,
  ChevronDown,
  ChevronUp,
  Mail,
  MessageSquare,
  Settings,
  LogOut,
  PauseCircleIcon,
  PlayCircleIcon,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import { ThemeContext } from "./ThemeContext";
import { useSelector, useDispatch } from "react-redux";
import { clearCredentials, getProfile } from "../store/Slices/authSlice";
import axiosInstance from "../services/axiosConfig";
import { toast } from "react-toastify";
import { fetchActiveCategories } from "../store/Slices/categorySlice";
import mobDarkLogo from "/lion-Logo-two.png";
import logoLight from "/lion-Logo-two.png";

const IMAGE_BASE_URL = (
  import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads"
).replace(/\/+$/, "");

export default function Navbar() {
  const { user, isAuthenticated } = useSelector((state) => state.user);
  const { categories } = useSelector((state) => state.category);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const [showUserModal, setShowUserModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const currentPath = location.pathname;

  const getLinkClasses = (path) =>
    `flex items-center gap-2 ${currentPath === path ? "text-[#FF0009]" : "hover:text-[#FF0009]"}`;

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await axiosInstance.post("/user/logout");
      dispatch(clearCredentials());
      localStorage.removeItem("userPhone");
      localStorage.removeItem("tempPhone");
      localStorage.removeItem("isNewUser");
      localStorage.removeItem("selectedCitiesData");
      localStorage.removeItem("selectedStatesData");
      localStorage.removeItem("allStates");
      localStorage.removeItem("allCities");
      setShowUserModal(false);
      toast.success("लॉग आउट सफल!");
      navigate("/signup", { replace: true });
    } catch (error) {
      //console.error("Logout error:", error);
      const errorMessage =
        error.response?.data?.message ||
        "लॉग आउट करने में त्रुटि हुई। कृपया पुनः प्रयास करें।";
      toast.error(errorMessage);
    } finally {
      setIsLoggingOut(false);
    }
  };

  useEffect(() => {
    dispatch(fetchActiveCategories());
  }, [dispatch]);

  useEffect(() => {
    setShowUserModal(false);
  }, [location.pathname]);

  const getImageUrl = (imgName) => {
    const placeholder = `${IMAGE_BASE_URL}/category-placeholder.png`;
    if (!imgName) return placeholder;
    if (/^https?:\/\//i.test(imgName)) return imgName;
    return `${IMAGE_BASE_URL}/${String(imgName).replace(/^\/+/, "")}`;
  };

  return (
    <>
      <header
        className={`${darkMode ? "bg-zinc-900 text-white" : "bg-[#FAFAFA] text-black"
          } sticky top-0 z-50`}
      >
        <div className="container max-w-7xl mx-auto px-4 py-5 pb-3 md:py-2">
          {/* <div className="container mx-auto px-4 py-5 pb-3 md:py-2"> */}
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            {/* /* Logo - Desktop: lion-logo.png, Mobile: theme-based  */}
            <Link to="/" className="flex items-center gap-2">
              {/* Desktop Logo (use same theme-based mobile image) */}
              <img
                src={darkMode ? mobDarkLogo : logoLight}
                alt="logo"
                className="hidden md:block h-10 w-auto"
              // className="hidden md:block h-10 w-auto"
              />
              {/* Mobile Logo - Theme based */}
              <img
                src={darkMode ? mobDarkLogo : logoLight}
                alt="logo"
                className="md:hidden"
                style={
                  darkMode
                    ? { height: "32px", width: "auto", objectFit: "contain" }
                    : { height: "32px", width: "auto", objectFit: "contain" }
                }
              />
            </Link>

            {/* Mobile-only top icon linking to E-paper */}
            {/* <Link to="/e-paper" className="md:hidden ml-3" aria-label="E-Paper">
                   <Newspaper className={`w-6 h-6 ${darkMode ? "text-white" : "text-black"}`} />
                 </Link> */}

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8 text-base font-semibold">
              <Link
                to="/"
                className={getLinkClasses("/")}
                style={currentPath === "/" ? { color: "#FF0008" } : undefined}
              >
                <Home className="w-5 h-5" /> होम
              </Link>

              <Link to="/videos" className={getLinkClasses("/videos")}>
                <Video className="w-5 h-5" /> वीडियो
              </Link>

              <Link to="/search" className={getLinkClasses("/search")}>
                <Search className="w-5 h-5" /> सर्च
              </Link>

              <Link to="/talkshow" className={getLinkClasses("/talkshow")}>
                <BookOpen className="w-5 h-5" /> टॉक शॉ
              </Link>

              <Link to="/e-paper" className="flex items-center gap-2 hover:text-[#FF0009]">
                <Newspaper className="w-5 h-5" /> ई-पेपर
              </Link>

              <Link to="/shok-sandesh" className={getLinkClasses("/shok-sandesh")}>
                <PauseCircleIcon className="w-5 h-5" /> शोक सन्देश
              </Link>

              {/* User Icon + Modal */}
              <div className="relative">
                <button className="flex items-center gap-1 hover:text-[#FF0009]" onClick={() => setShowUserModal(!showUserModal)}>
                  <User className="w-5 h-5" />
                  {showUserModal ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>

                {showUserModal && (
                  <div className={`absolute right-0 mt-2 w-64 ${darkMode ? "bg-zinc-800 text-white" : "bg-white text-black"} shadow-lg rounded-md z-50 p-4`}>
                    {isAuthenticated ? (
                      <>
                        <div className="flex flex-col items-start justify-center mb-3">
                          <span className="text-base font-semibold mt-1">{user?.fullName || "अतिथि उपयोगकर्ता"}</span>
                          <span className="text-base font-semibold mt-1">
                            {user?.phone ? (user.phone.length === 10 ? `+91 ${user.phone}` : user.phone) : "फोन नंबर उपलब्ध नहीं"}
                          </span>
                        </div>

                        <hr className={`${darkMode ? "border-zinc-700" : "border-gray-300"} mb-3`} />

                        <button onClick={() => { setShowUserModal(false); navigate("/account-settings"); }} className="w-full text-left py-2 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded flex items-center justify-between">
                          खाता सेटिंग्स <Settings className="w-4 h-4" />
                        </button>

                        <button onClick={toggleTheme} className="w-full text-left py-2 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded flex items-center justify-between mt-2">
                          {darkMode ? "लाइट मोड" : "डार्क मोड"} {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </button>

                        <button onClick={handleLogout} disabled={isLoggingOut} className={`w-full text-left py-2 mt-2 rounded flex items-center justify-between text-red-500 font-semibold ${isLoggingOut ? "opacity-50 cursor-not-allowed" : ""}`}>
                          लॉग आउट <LogOut className="w-4 h-4" />
                        </button>

                        <button onClick={() => { setShowUserModal(false); navigate("/user-posts"); }} className="w-full text-left py-2 mt-2 rounded flex items-center justify-between">
                          उपयोगकर्ता द्वारा बनाई गई पोस्ट <BookOpen className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between py-2">
                          <span>मेरी प्रोफाइल</span>
                          <Link to="/signup" className="text-xs px-2 py-1 bg-[#FF0009] text-white rounded hover:bg-[#FF0009]" onClick={() => setShowUserModal(false)}>Signup</Link>
                        </div>

                        <button onClick={toggleTheme} className="w-full text-left py-2 mt-2 rounded flex items-center justify-between">
                          {darkMode ? "लाइट मोड" : "डार्क मोड"} {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </button>

                        <button onClick={() => { setShowUserModal(false); navigate("/user-posts"); }} className="w-full text-left py-2 mt-2 rounded flex items-center justify-between">
                          उपयोगकर्ता द्वारा बनाई गई पोस्ट <BookOpen className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    <div className="mt-3 border-t border-gray-300 dark:border-zinc-600 pt-2">
                      <Link to="/faq" className="text-sm font-semibold hover:text-[#FF0009] flex items-center justify-between w-full" onClick={() => setShowUserModal(false)}>
                        FAQs <MessageSquare className="w-4 h-4" />
                      </Link>
                    </div>

                    <div className="mt-3 border-t border-gray-300 dark:border-zinc-600 pt-2">
                      <a href="mailto:feedback@example.com?subject=Website Feedback" className="text-sm font-semibold hover:text-[#FF0009] flex items-center justify-between w-full" onClick={() => setShowUserModal(false)}>
                        फीडबैक दें <Mail className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </nav>

            {/* Mobile Navigation */}
            <nav className="flex md:hidden items-center gap-4">
              <Link to="/e-paper" className="hover:text-[#FF0009] text-sm font-semibold">
                <BookOpen className="w-5 h-5" />
              </Link>
              <Link to="/talkshow" className="hover:text-[#FF0009] text-sm font-semibold">
                <Newspaper className="w-5 h-5" />
              </Link>
              <Link to="/search">
                <Search className={`w-5 h-5 ${darkMode ? "text-white" : "text-black"}`} />
              </Link>
              <Link to="/shok-sandesh" className="hover:text-[#FF0009] text-sm font-semibold">
                <PauseCircleIcon className="w-5 h-5" />
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Modal */}
      {showUserModal && (
        <div className={`fixed inset-0 z-[9999] md:hidden ${darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"}`}>
          {/* Header */}
          <div className={`flex items-center px-4 py-4 border-b ${darkMode ? "border-zinc-700" : "border-gray-200"}`}>
            <button onClick={() => setShowUserModal(false)} className="mr-3">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-bold">प्रोफ़ाइल</h2>
          </div>

          {/* Content */}
          <div className="overflow-y-auto h-[calc(100vh-60px)]">
            {isAuthenticated ? (
              <>
                {/* User Info */}
                <div className={`px-4 py-4 border-b ${darkMode ? "border-zinc-700" : "border-gray-200"}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-base font-semibold">{user?.phone ? (user.phone.length === 10 ? `+91 ${user.phone}` : user.phone) : "फोन नंबर उपलब्ध नहीं"}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-[#FF0009] flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  <button
                    onClick={() => {
                      setShowUserModal(false);
                      navigate("/account-settings");
                    }}
                    className={`w-full px-4 py-4 flex items-center justify-between border-b ${darkMode ? "border-zinc-700 hover:bg-zinc-800" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    <span className="text-base">अकाउंट सेटिंग्स</span>
                    <Settings className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-400"}`} />
                  </button>

                  <button
                    onClick={() => {
                      toggleTheme();
                    }}
                    className={`w-full px-4 py-4 flex items-center justify-between border-b ${darkMode ? "border-zinc-700 hover:bg-zinc-800" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-base">{darkMode ? "लाइट मोड" : "डार्क मोड"}</span>
                    </div>
                    <div className={`w-12 h-6 rounded-full relative transition-colors ${darkMode ? "bg-[#FF0009]" : "bg-gray-300"}`}>
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${darkMode ? "right-1" : "left-1"}`}></div>
                    </div>
                  </button>

                  <Link
                    to="/faq"
                    onClick={() => setShowUserModal(false)}
                    className={`w-full px-4 py-4 flex items-center justify-between border-b ${darkMode ? "border-zinc-700 hover:bg-zinc-800" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    <span className="text-base">FAQs</span>
                    <MessageSquare className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-400"}`} />
                  </Link>

                  <a
                    href="mailto:feedback@example.com?subject=Website Feedback"
                    onClick={() => setShowUserModal(false)}
                    className={`w-full px-4 py-4 flex items-center justify-between border-b ${darkMode ? "border-zinc-700 hover:bg-zinc-800" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    <span className="text-base">फीडबैक देंं</span>
                    <Mail className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-400"}`} />
                  </a>

                  <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className={`w-full px-4 py-4 flex items-center justify-between border-b ${darkMode ? "border-zinc-700 hover:bg-zinc-800" : "border-gray-200 hover:bg-gray-50"} ${isLoggingOut ? "opacity-50" : ""}`}
                  >
                    <span className="text-base">लॉग आउट करें</span>
                    <LogOut className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-400"}`} />
                  </button>

                  <button
                    onClick={() => {
                      setShowUserModal(false);
                      navigate("/user-posts");
                    }}
                    className={`w-full px-4 py-4 flex items-center justify-between ${darkMode ? "hover:bg-zinc-800" : "hover:bg-gray-50"}`}
                  >
                    <span className="text-base">उपयोगकर्ता द्वारा बनाई गई पोस्ट</span>
                    <BookOpen className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-400"}`} />
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Guest User */}
                <div className={`px-4 py-4 border-b ${darkMode ? "border-zinc-700" : "border-gray-200"}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-base">मेरी प्रोफाइल</span>
                    <Link
                      to="/signup"
                      className="px-4 py-2 bg-[#FF0009] text-white rounded-lg text-sm font-semibold hover:bg-[#FF0009]"
                      onClick={() => setShowUserModal(false)}
                    >
                      Signup
                    </Link>
                  </div>
                </div>

                {/* Menu Items for Guest */}
                <div className="py-2">
                  <button
                    onClick={() => {
                      toggleTheme();
                    }}
                    className={`w-full px-4 py-4 flex items-center justify-between border-b ${darkMode ? "border-zinc-700 hover:bg-zinc-800" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-base">{darkMode ? "लाइट मोड" : "डार्क मोड"}</span>
                    </div>
                    <div className={`w-12 h-6 rounded-full relative transition-colors ${darkMode ? "bg-[#FF0009]" : "bg-gray-300"}`}>
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${darkMode ? "right-1" : "left-1"}`}></div>
                    </div>
                  </button>

                  <Link
                    to="/faq"
                    onClick={() => setShowUserModal(false)}
                    className={`w-full px-4 py-4 flex items-center justify-between border-b ${darkMode ? "border-zinc-700 hover:bg-zinc-800" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    <span className="text-base">FAQs</span>
                    <MessageSquare className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-400"}`} />
                  </Link>

                  <a
                    href="mailto:feedback@example.com?subject=Website Feedback"
                    onClick={() => setShowUserModal(false)}
                    className={`w-full px-4 py-4 flex items-center justify-between border-b ${darkMode ? "border-zinc-700 hover:bg-zinc-800" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    <span className="text-base">फीडबैक देंं</span>
                    <Mail className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-400"}`} />
                  </a>

                  <button
                    onClick={() => {
                      setShowUserModal(false);
                      navigate("/user-posts");
                    }}
                    className={`w-full px-4 py-4 flex items-center justify-between ${darkMode ? "hover:bg-zinc-800" : "hover:bg-gray-50"}`}
                  >
                    <span className="text-base">उपयोगकर्ता द्वारा बनाई गई पोस्ट</span>
                    <BookOpen className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-400"}`} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Bottom Mobile Nav */}
      {/* mobile bottom bar: use ThemeContext instead of Tailwind dark: variant to avoid unexpected dark styling */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 md:hidden backdrop-blur-sm ${darkMode
            ? "bg-zinc-900 border-t border-zinc-700 text-white"
            : "bg-white border-t border-gray-200 text-black"
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-around">
          <Link
            to="/"
            className="flex flex-col items-center text-xs text-center"
            aria-label="Home"
            style={currentPath === "/" ? { color: "#FF0008" } : undefined}
          >
            <Home
              className="w-5 h-5"
              style={currentPath === "/" ? { color: "#FF0008" } : undefined}
            />
            <span className="mt-1">होम</span>
          </Link>

          <Link
            to="/videos"
            className="flex flex-col items-center text-xs text-center"
            aria-label="Videos"
            style={currentPath === "/videos" ? { color: "#FF0008" } : undefined}
          >
            <PlayCircleIcon
              className="w-6 h-6"
              style={currentPath === "/videos" ? { color: "#FF0008" } : undefined}
            />
            <span className="mt-1">देखें</span>
          </Link>

          <button
            onClick={() => setShowUserModal(!showUserModal)}
            className="flex flex-col items-center text-xs text-center"
            aria-haspopup="true"
            aria-expanded={showUserModal}
          >
            <User className={`w-5 h-5 ${darkMode ? "text-white" : "text-black"}`} />
            <span className="mt-1">प्रोफ़ाइल</span>
          </button>
        </div>
      </div>
    </>
  );
}