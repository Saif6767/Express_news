import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  User,
  Wallet,
  History,
  Sun,
  Moon,
  LogOut,
  Settings,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from "lucide-react";
import { ThemeContext } from "../../components/ThemeContext";
import { clearCredentials, updateUser } from "../../store/Slices/authSlice";
import MessageModal from "../../components/MessageModal";
import { useSelector, useDispatch } from "react-redux";
import axiosInstance from "../../services/axiosConfig";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";

const customColors = {
  "db-black": "#121212",
  "db-gray": "#1f1f1f",
  "db-text": "#e0e0e0",
  "light-bg": "#f9f9f9",
  "light-card": "#ffffff",
  "light-text": "#1f2937",
};

const ProfileEditPage = () => {
  const { user, isAuthenticated } = useSelector(
    (state) => state.auth || state.user
  );
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { darkMode, toggleTheme } = useContext(ThemeContext);

  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [showUserModal, setShowUserModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // ✅ Active section from route state or default to "profile"
  const [activeSection, setActiveSection] = useState(
    location.state?.activeSection || "profile"
  );

  // Optional: reset location state after initial load
  useEffect(() => {
    if (location.state?.activeSection) {
      navigate(location.pathname, { replace: true });
    }
  }, [location, navigate]);

  // User info from Redux, with fallback
  const [userInfo, setUserInfo] = useState({
    name: isAuthenticated
      ? user?.fullName || "अतिथि उपयोगकर्ता"
      : "सैफ़ अली ख़ान",
    phone: isAuthenticated
      ? user?.phone
        ? user.phone.length === 10
          ? `+91 ${user.phone}`
          : user.phone
        : "फोन नंबर उपलब्ध नहीं"
      : "+91 9670345907",
  });

  const [editData, setEditData] = useState({ ...userInfo });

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

  const handleAction = (message) => {
    setModalMessage(message);
    setShowModal(true);
  };

  const cleanPhone = (displayPhone) => {
    const digits = displayPhone.replace(/\D/g, "");
    return digits.startsWith("91") ? digits.slice(2) : digits.slice(-10);
  };

  const handleSaveProfile = async () => {
    if (isSaving) return;
    setIsSaving(true);

    try {
      const payload = {};
      if (editData.name !== userInfo.name)
        payload.fullName = editData.name.trim();
      if (editData.phone !== userInfo.phone)
        payload.phone = cleanPhone(editData.phone);

      if (Object.keys(payload).length === 0) {
        handleAction("कोई बदलाव नहीं किया गया।");
        return;
      }

      const response = await axiosInstance.put("/user/profile", payload);

      if (response.data.success) {
        const { fullName, phone } = response.data.data.user;
        const updatedInfo = {
          name: fullName,
          phone: `+91 ${phone}`,
        };
        setUserInfo(updatedInfo);
        setEditData(updatedInfo);
        dispatch(updateUser({ fullName, phone }));

        handleAction("प्रोफ़ाइल सफलतापूर्वक अपडेट हो गया!");
      }
    } catch (err) {
      //console.error("Profile update error:", err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.err ||
        "प्रोफ़ाइल अपडेट करने में समस्या हुई।";
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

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

  const bgColor = darkMode
    ? customColors["db-black"]
    : customColors["light-bg"];
  const cardBg = darkMode
    ? customColors["db-gray"]
    : customColors["light-card"];
  const textColor = darkMode
    ? customColors["db-text"]
    : customColors["light-text"];

  return (
    <div
      className="min-h-screen flex flex-col justify-between transition-all duration-300"
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      <Navbar />

      {/* Main Content */}
      <main className="flex flex-col md:flex-row w-full max-w-7xl mx-auto  gap-6 px-4 flex-grow">
        {/* Left Sidebar */}
        <div
          className="w-full md:w-1/4 flex flex-col gap-4 p-4 rounded mb-4 md:mb-0"
          style={{ backgroundColor: cardBg }}
        >
          <button
            onClick={() => setActiveSection("profile")}
            className={`flex items-center gap-2 p-3 rounded hover:bg-[#FF0009] transition ${activeSection === "profile" ? "bg-[#FF0009]/40 font-semibold" : ""
              }`}
          >
            <User /> मेरी प्रोफ़ाइल
          </button>
          {/* <button
            onClick={() => setActiveSection("membership")}
            className={`flex items-center gap-2 p-3 rounded hover:bg-[#FF0009] transition ${
              activeSection === "membership"
                ? "bg-orange-200 font-semibold"
                : ""
            }`}
          >
            <Wallet /> मेंबरशिप विवरण
          </button>
          <button
            onClick={() => setActiveSection("orders")}
            className={`flex items-center gap-2 p-3 rounded hover:bg-[#FF0009] transition ${
              activeSection === "orders" ? "bg-orange-200 font-semibold" : ""
            }`}
          >
            <History /> ऑर्डर हिस्ट्री
          </button> */}
        </div>

        {/* Right Content */}
        <div
          className="w-full md:w-3/4 p-6 rounded shadow"
          style={{ backgroundColor: cardBg }}
        >
          {activeSection === "profile" && (
            <div>
              <h2 className="text-2xl font-bold mb-4">मेरी प्रोफ़ाइल</h2>
              <div className="flex flex-col gap-4 max-w-md">
                <input
                  type="text"
                  value={editData.name}
                  onChange={(e) => {
                    let value = e.target.value.slice(0, 15); // limit to 15 characters
                    //console.log("Char count:", value.length, "Value:", value);
                    setEditData({ ...editData, name: value });
                  }}
                  maxLength={15}
                  className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#FF0009] w-full"
                  placeholder="नाम"
                />
                <input
                  type="text"
                  value={editData.phone}
                  onChange={(e) =>
                    setEditData({ ...editData, phone: e.target.value })
                  }
                  readOnly
                  className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#FF0009] w-full"
                  placeholder="फोन नंबर"
                />
                <button
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                  className={`bg-[#FF0009] text-white px-5 py-2 rounded hover:bg-[#FF0009] transition font-semibold w-full ${isSaving ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                >
                  {isSaving ? "सेव कर रहे हैं…" : "प्रोफ़ाइल अपडेट करें"}
                </button>
              </div>
            </div>
          )}

          {/* {activeSection === "membership" && (
            <div>
              <h2 className="text-2xl font-bold mb-2">मेंबरशिप विवरण</h2>
              <p className="mb-4">
                अभी तक प्राइम मेंबरशिप नहीं ली गई है।
                <br />
                प्राइम मेंबरशिप पाने पर आप अनलिमिटेड ई-पेपर पढ़ सकते हैं।
              </p>
              <button
                onClick={() => navigate("/price")}
                className="bg-[#FF0009] text-white px-5 py-2 rounded hover:bg-[#FF0009] transition font-semibold w-full"
              >
                प्राइम मेंबरशिप लें
              </button>
            </div>
          )} */}

          {/* {activeSection === "orders" && (
            <div>
              <h2 className="text-2xl font-bold mb-2">ऑर्डर हिस्ट्री</h2>
              <p className="mb-4">आपने अभी तक कोई मेंबरशिप नहीं ली है।</p>
              <button
                onClick={() => navigate("/price")}
                className="bg-[#FF0009] text-white px-5 py-2 rounded hover:bg-[#FF0009] transition font-semibold w-full"
              >
                प्राइम मेंबरशिप लें
              </button>
            </div>
          )} */}
        </div>
      </main>

      {/* Footer */}
      <footer
        className="w-full p-4 text-center border-t transition-all duration-300"
        style={{
          backgroundColor: darkMode ? "#1c1c1c" : "#fff",
          borderColor: darkMode ? "#333" : "#d1d5db",
          color: darkMode ? "#cfcfcf" : "#4b5563",
        }}
      >
        <div className="mb-2 flex flex-wrap justify-center items-center gap-2 text-sm">
          <Link to="/about" className="hover:text-[#FF0009] hover:underline">
            About Us
          </Link>
          <span>|</span>
          <Link
            to="/cookie-policy"
            className="hover:text-[#FF0009] hover:underline"
          >
            Cookie Policy
          </Link>
          <span>|</span>
          <Link
            to="/privacy-policy"
            className="hover:text-[#FF0009] hover:underline"
          >
            Privacy Policy
          </Link>
          <span>|</span>
          <Link to="/terms" className="hover:text-[#FF0009] hover:underline">
            Terms and Conditions
          </Link>
          <span>|</span>
          <Link to="/refunds" className="hover:text-[#FF0009] hover:underline">
            Refunds Policy
          </Link>
          <span>|</span>
          <Link to="/contact" className="hover:text-[#FF0009] hover:underline">
            Contact Us
          </Link>
        </div>
        <p className="text-xs">
          Copyright © 2024-25 DB Corp Ltd. All Rights Reserved
        </p>
      </footer>

      {/* Message Modal */}
      <MessageModal
        isOpen={showModal}
        message={modalMessage}
        onClose={() => setShowModal(false)}
        darkMode={darkMode}
      />
    </div>
  );
};

export default ProfileEditPage;
