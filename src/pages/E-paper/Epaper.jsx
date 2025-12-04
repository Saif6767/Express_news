import React, { useState, useContext, useEffect, useMemo } from "react";
import {
  User,
  ChevronUp,
  ChevronDown,
  Sun,
  Moon,
  Settings,
  LogOut,
  MessageSquare,
  Calendar,
} from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ThemeContext } from "../../components/ThemeContext";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import EPaperCard from "./EPaperCard";
import { useSelector, useDispatch } from "react-redux";
import { clearCredentials } from "../../store/Slices/authSlice";
import axiosInstance from "../../services/axiosConfig";
import { toast } from "react-toastify";

export default function EPaper({ onBack }) {
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const { user, isAuthenticated } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [showUserModal, setShowUserModal] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  // Set default date to today
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // Initialize selectedDate from ?date=YYYY-MM-DD if present, else today
  const [selectedDate, setSelectedDate] = useState(() => {
    try {
      const params = new URLSearchParams(location.search);
      const dstr = params.get("date");
      if (dstr) {
        const d = new Date(dstr);
        d.setHours(0, 0, 0, 0);
        return d;
      }
    } catch { }
    return today;
  });

  // New state to track the actual date being displayed (after fallback)
  const [displayDate, setDisplayDate] = useState(selectedDate);

  // keep URL and state in sync if user navigates back/forward
  useEffect(() => {
    try {
      const params = new URLSearchParams(location.search);
      const dstr = params.get("date");
      if (dstr) {
        const d = new Date(dstr);
        d.setHours(0, 0, 0, 0);
        if (d.getTime() !== selectedDate.getTime()) setSelectedDate(d);
      }
    } catch { }
  }, [location.search]);

  // Track if tomorrow's e-paper is available
  const [tomorrowDisabled, setTomorrowDisabled] = useState(false);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  const bgColor = darkMode ? "#18181b" : "#ffffff";
  const cardBg = darkMode ? "#27272a" : "#f9fafb";

  // User info
  const userInfo = {
    name: isAuthenticated
      ? user?.fullName || "अतिथि उपयोगकर्ता"
      : "सैफ अली खान",
    phone: isAuthenticated
      ? user?.phone
        ? user.phone.length === 10
          ? `+91 ${user.phone}`
          : user.phone
        : "फोन नंबर उपलब्ध नहीं"
      : "+91 9876543210",
  };

  // Protect route
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/signup", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Close modal on route change
  useEffect(() => {
    setShowUserModal(false);
  }, [location.pathname]);

  // Check login status
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token && isAuthenticated) {
      // User is authenticated
    } else {
      setShowLoginPopup(true);
    }
  }, [isAuthenticated]);

  // Handle card click
  const handleCardClick = () => {
    if (!isAuthenticated) {
      setShowLoginPopup(true);
    } else {
      //console.log("Card opened normally ✅");
    }
  };

  // Handle logout
  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await axiosInstance.post("/user/logout");
      dispatch(clearCredentials());
      localStorage.removeItem("userPhone");
      localStorage.removeItem("tempPhone");
      localStorage.removeItem("isNewUser");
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

  // Helper function to check if e-paper exists for a given date
  const checkEpaperExists = async (date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const params = new URLSearchParams();
    params.append("date", `${yyyy}-${mm}-${dd}`);

    try {
      const url = `/epapers?${params.toString()}`;
      const res = await axiosInstance.get(url);
      const data = res.data?.epapers?.length
        ? res.data.epapers
        : res.data?.magazines || [];
      return data.length > 0;
    } catch {
      return false;
    }
  };

  // New function to find the latest available e-paper date
  const findLatestAvailableDate = async (startDate) => {
    // First check if the selected date has e-paper
    const hasEpaper = await checkEpaperExists(startDate);
    if (hasEpaper) {
      return startDate;
    }

    // If not, search backwards up to 30 days
    for (let i = 1; i <= 30; i++) {
      const checkDate = new Date(startDate);
      checkDate.setDate(startDate.getDate() - i);
      checkDate.setHours(0, 0, 0, 0);

      const exists = await checkEpaperExists(checkDate);
      if (exists) {
        //console.log(`✅ Found e-paper for ${checkDate.toLocaleDateString('hi-IN')}`);
        return checkDate;
      }
    }

    // If no e-paper found in last 30 days, return the original date
    return startDate;
  };

  // Effect to handle fallback logic when selectedDate changes
  useEffect(() => {
    const updateDisplayDate = async () => {
      const latestDate = await findLatestAvailableDate(selectedDate);
      setDisplayDate(latestDate);

      // If we fell back to a different date, show a toast notification
      if (latestDate.getTime() !== selectedDate.getTime()) {
        const formattedDate = latestDate.toLocaleDateString('hi-IN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
        toast.info(`चयनित तारीख के लिए ई-पेपर उपलब्ध नहीं है। ${formattedDate} का ई-पेपर दिखाया जा रहा है।`, {
          autoClose: 4000
        });
      }
    };

    updateDisplayDate();
  }, [selectedDate]);

  // Helper to check if tomorrow's e-paper exists
  const checkTomorrowEpaper = async () => {
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const exists = await checkEpaperExists(tomorrow);
    setTomorrowDisabled(!exists);
  };

  // Helper to check enabled dates (all past enabled, future only if e-paper exists)
  const [enabledDates, setEnabledDates] = useState([today]);

  const checkEnabledDates = async () => {
    const dates = [];
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    // Enable all past dates up to 1 year
    for (let i = -365; i <= 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      d.setHours(0, 0, 0, 0);

      if (d.getTime() <= now.getTime()) {
        // Past or today: always enabled
        dates.push(new Date(d));
      } else {
        // Future: enable only if e-paper exists
        const exists = await checkEpaperExists(d);
        if (exists) {
          dates.push(new Date(d));
        }
      }
    }
    setEnabledDates(dates);
  };

  useEffect(() => {
    checkTomorrowEpaper();
    checkEnabledDates();
  }, [today]);

  return (
    <div
      className={`relative min-h-screen transition-all duration-300 ${darkMode ? "bg-[#1b1b1b] text-white" : "bg-gray-50 text-black"
        }`}
    >
      {/* Header */}
      <header
        className="w-full flex items-center justify-between p-2 border-b sticky top-0 z-50 transition-all duration-300"
        style={{
          backgroundColor: bgColor,
          borderColor: darkMode ? "#333" : "#d1d5db",
        }}
      >
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex flex-col items-center justify-center">
            <img src="/lion-Logo-two.png" alt="logo" className="h-[32px] md:h-14" />
          </Link>

          <div className="flex items-center gap-1 md:gap-3 relative">
            {/* Calendar */}
            <div>
              <button
                className="flex items-center gap-1 hover:text-white py-1 px-1 md:px-3 rounded hover:bg-[#FF0009] dark:hover:bg-[#FF0009] active:bg-[#FF0009] transition font-semibold"
                onClick={() => setShowCalendar(!showCalendar)}
              >
                <Calendar className="w-4 h-4" />
                <span className="hidden md:flex ">तारीख बदलें</span>
              </button>

              {showCalendar && (
                <div
                  className="absolute right-0 mt-2 z-50 shadow-lg rounded-md"
                  style={{ backgroundColor: cardBg }}
                >
                  <DatePicker
                    selected={selectedDate}
                    onChange={(date) => {
                      if (!date) return;
                      date.setHours(0, 0, 0, 0);
                      setSelectedDate(date);
                      setShowCalendar(false);
                      // update URL so navigation to detail retains the selected date
                      try {
                        const yyyy = date.getFullYear();
                        const mm = String(date.getMonth() + 1).padStart(2, "0");
                        const dd = String(date.getDate()).padStart(2, "0");
                        const q = `?date=${yyyy}-${mm}-${dd}`;
                        navigate(`${location.pathname}${q}`, { replace: true });
                      } catch { }
                    }}
                    inline
                    filterDate={date => {
                      date.setHours(0, 0, 0, 0);
                      return enabledDates.some(
                        d => d.getTime() === date.getTime()
                      );
                    }}
                    dayClassName={date => {
                      date.setHours(0, 0, 0, 0);
                      if (
                        !enabledDates.some(
                          d => d.getTime() === date.getTime()
                        )
                      ) {
                        return "bg-gray-200 text-gray-400 cursor-not-allowed";
                      }
                      return "";
                    }}
                  />
                </div>
              )}
            </div>

            {/* Magazine Button */}
            <Link
              to="/e-paper/magzine"
              className="flex items-center gap-1 py-1 px-3 rounded hover:bg-[#FF0009] dark:hover:bg-[#FF0009] transition font-semibold"
            >
              Magazine
            </Link>

            {/* User Modal */}
            <div className="relative">
              <button
                className="flex items-center gap-1 hover:text-[#FF0009]"
                onClick={() => setShowUserModal(!showUserModal)}
              >
                <User className="w-5 h-5" />
                {showUserModal ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>

              {showUserModal && (
                <div
                  className="absolute right-0 top-full mt-2 w-64 shadow-lg rounded-md z-50 p-4 transition-all duration-300"
                  style={{ backgroundColor: cardBg }}
                >
                  <div className="flex flex-col items-start justify-center mb-3">
                    <span className="text-base font-semibold mt-1">
                      {userInfo.name}
                    </span>
                    <span className="text-base font-semibold mt-1">
                      {userInfo.phone}
                    </span>
                  </div>
                  <hr
                    className="mb-3"
                    style={{ borderColor: darkMode ? "#444" : "#d1d5db" }}
                  />

                  <Link
                    to="/account-settings"
                    className="block py-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded flex justify-between items-center"
                    onClick={() => setShowUserModal(false)}
                  >
                    खाता सेटिंग्स <Settings className="w-4 h-4" />
                  </Link>

                  <button
                    onClick={toggleTheme}
                    className="block w-full text-left py-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded flex justify-between items-center mt-2"
                  >
                    {darkMode ? "लाइट मोड" : "डार्क मोड"}
                    {darkMode ? (
                      <Sun className="w-4 h-4" />
                    ) : (
                      <Moon className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className={`block w-full text-left py-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded flex justify-between items-center text-red-500 font-semibold mt-2 ${isLoggingOut ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                  >
                    लॉग आउट <LogOut className="w-4 h-4" />
                  </button>

                  <div
                    className="mt-3 border-t pt-2"
                    style={{ borderColor: darkMode ? "#444" : "#d1d5db" }}
                  >
                    <Link
                      to="/faq"
                      className="text-sm font-semibold hover:text-[#FF0009] flex justify-between items-center w-full"
                      onClick={() => setShowUserModal(false)}
                    >
                      FAQs <MessageSquare className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* E-Paper Cards - Now using displayDate instead of selectedDate */}
      <EPaperCard
        onCardClick={handleCardClick}
        isLoggedIn={isAuthenticated}
        selectedDate={displayDate}
        today={today}
      />

      {/* Login Popup */}
      {showLoginPopup && (
        <div className="fixed inset-0 bg-opacity-50 backdrop-blur-md flex items-center justify-center z-50">
          <div
            className={`p-8 rounded-2xl text-center w-[90%] sm:w-[450px] relative shadow-2xl ${darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-black"
              }`}
          >
            <button
              onClick={() => setShowLoginPopup(false)}
              className={`absolute top-4 right-4 text-3xl font-bold ${darkMode ? "text-white" : "text-black"
                }`}
            >
              &times;
            </button>

            <div className="flex justify-center mb-6">
              <svg
                className="w-20 h-20 text-yellow-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 11c1.657 0 3-1.343 3-3S13.657 5 12 5 9 6.343 9 8s1.343 3 3 3zm0 0v6m0 0h3m-3 0H9"
                ></path>
              </svg>
            </div>

            <h2 className="text-2xl font-semibold mb-3">
              कृपया पहले लॉगिन करें
            </h2>
            <p className="mb-8 text-lg leading-relaxed">
              ई-पेपर पढ़ने के लिए लॉगिन आवश्यक है।
            </p>

            <button
              onClick={() => {
                setShowLoginPopup(false);
                navigate("/signup", { replace: true });
              }}
              className="w-full py-3 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-white font-semibold text-lg transition-all"
            >
              लॉगिन करें
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer
        className={`w-full mt-10 p-4 text-center text-xs text-gray-500 border-t ${darkMode ? "border-gray-700" : "border-gray-300"
          }`}
      >
        <div className="mb-2 flex flex-wrap justify-center items-center gap-2">
          <Link to="/about" className="cursor-pointer hover:underline">
            About Us
          </Link>
          <span>|</span>
          <Link to="/cookie-policy" className="cursor-pointer hover:underline">
            Cookie Policy
          </Link>
          <span>|</span>
          <Link to="/privacy-policy" className="cursor-pointer hover:underline">
            Privacy Policy
          </Link>
          <span>|</span>
          <Link to="/terms" className="cursor-pointer hover:underline">
            Terms and Conditions
          </Link>
          <span>|</span>
          <Link to="/refunds" className="cursor-pointer hover:underline">
            Refunds Policy
          </Link>
          <span>|</span>
          <Link to="/contact" className="cursor-pointer hover:underline">
            Contact Us
          </Link>
        </div>
        <div>Copyright@2024-25 Lion Express Ltd. All Rights Reserved</div>
      </footer>
    </div>
  );
}