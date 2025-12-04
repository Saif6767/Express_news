import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  User,
  Sun,
  Pencil,
  Wallet,
  History,
  Lock,
  LogOut,
  ChevronRight,
  Settings,
  Moon,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Mail,
} from "lucide-react";
import { ThemeContext } from "./ThemeContext";
import MessageModal from "./MessageModal";
import { useSelector, useDispatch } from "react-redux";
import { clearCredentials } from "../store/Slices/authSlice";
import axiosInstance from "../services/axiosConfig";
import { toast } from "react-toastify";
import Navbar from "./Navbar";

const customColors = {
  "db-black": "#121212",
  "db-gray": "#282828",
  "db-text": "#e0e0e0",
  // replaced old yellow with single accent color
  "db-accent": "#FF0009",
};

const Account = () => {
  const { user, isAuthenticated } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const [showModal, setShowModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false); // Prevent multiple logout attempts

  // Fallback to location.state for name/phone if not authenticated
  const userInfo = {
    name: isAuthenticated
      ? user?.fullName || "अतिथि उपयोगकर्ता"
      : location.state?.name || "सैफ़ अली ख़ान",
    phone: isAuthenticated
      ? user?.phone
        ? user.phone.length === 10
          ? `+91 ${user.phone}`
          : user.phone
        : "फोन नंबर उपलब्ध नहीं"
      : location.state?.phone || "+91 9670345907",
  };

  const handleAction = (section) => {
    if (section === "लॉग आउट करे") {
      handleLogout();
    } else {
      let sectionKey = "profile";
      if (section === "मेम्बरशिप डिटेल") sectionKey = "membership";
      else if (section === "ऑर्डर हिस्ट्री") sectionKey = "orders";

      navigate("/profile-edit", { state: { activeSection: sectionKey } });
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

  // Close modal when navigating to a new page
  useEffect(() => {
    setShowUserModal(false);
  }, [location.pathname]);

  const bgClass = darkMode
    ? "bg-db-black text-db-text"
    : "bg-gray-50 text-gray-900";
  const textColor = darkMode ? "text-db-text" : "text-gray-800";

  const menuItems = [
    // {
    //   title: "मेम्बरशिप डिटेल",
    //   icon: Wallet,
    //   message: "आपका सदस्यता विवरण जल्द ही प्रदर्शित होगा।",
    // },
    // {
    //   title: "ऑर्डर हिस्ट्री",
    //   icon: History,
    //   message: "आपके पिछले ऑर्डर का इतिहास यहां है।",
    // },
    {
      title: "लॉग आउट करे",
      icon: LogOut,
      message: "आपकी सुरक्षा सेटिंग्स लोड हो रही हैं।",
    },
  ];

  return (
    <>
      <Navbar />
      <div
        className={`min-h-screen ${bgClass} font-sans flex flex-col items-center py-0 px-4 sm:px-6 lg:px-8`}
        style={{
          backgroundColor: darkMode ? customColors["db-black"] : "#f0f0f0",
        }}
      >
        <MessageModal
          isOpen={showModal}
          message={modalMessage}
          onClose={() => setShowModal(false)}
          darkMode={darkMode}
        />


        {/* Main Content */}
        <main className="w-full max-w-screen-xl py-8">
          {/* Profile Section */}
          <section className="flex flex-col items-center mb-10 p-6">
            <div
              className="w-24 h-24 rounded-full bg-gray-500 flex items-center justify-center mb-4 border-4"
              style={{ borderColor: customColors["db-accent"] }}
            >
              <User className="text-white text-4xl w-10 h-10" />
            </div>
            <p className={`text-xl font-semibold mb-1 ${textColor}`}>
              {userInfo.name}
            </p>
            <p className="text-base text-gray-400 mb-4">{userInfo.phone}</p>
            <Link
              to="/profile-edit"
              className={`flex items-center space-x-2 text-sm py-1.5 px-4 rounded-full border hover:bg-[#FF0009]/10 transition duration-150 font-medium`}
              style={{
                borderColor: customColors["db-accent"],
                color: customColors["db-accent"],
              }}
            >
              <Pencil className="w-4 h-4" />
              <span>एडिट करें</span>
            </Link>
          </section>

          {/* Menu Section */}
          <section className="mt-8 space-y-3 px-4 sm:px-6 md:px-0 max-w-md mx-auto">
            <h2 className={`text-xl font-semibold mb-4 ${textColor}`}>
              अकाउंट सेटिंग्स
            </h2>
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  onClick={() => handleAction(item.title)}
                  className={`flex justify-between items-center p-4 rounded-xl cursor-pointer shadow-sm transition hover:scale-[1.01]`}
                  style={{
                    backgroundColor: darkMode
                      ? customColors["db-gray"]
                      : "#ffffff",
                  }}
                >
                  <div className="flex items-center space-x-4">
                    <Icon className="w-6 h-6 text-[#FF0009]" />
                    <span className={`text-lg font-medium ${textColor}`}>
                      {item.title}
                    </span>
                  </div>
                  <ChevronRight
                    className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-500"
                      }`}
                  />
                </div>
              );
            })}
          </section>
        </main>

        {/* Footer */}
        <footer
          className={`w-full mt-10 p-4 text-center text-xs text-gray-500 border-t ${darkMode ? "border-gray-700" : "border-gray-300"
            }`}
        >
          {/* Top Links */}
          <div className="mb-2 flex flex-wrap justify-center items-center gap-2">
            <span className="cursor-pointer hover:underline">About Us</span>
            <span>|</span>
            <span className="cursor-pointer hover:underline">Cookie Policy</span>
            <span>|</span>
            <span className="cursor-pointer hover:underline">Privacy Policy</span>
            <span>|</span>
            <span className="cursor-pointer hover:underline">
              Terms and Conditions
            </span>
            <span>|</span>
            <span className="cursor-pointer hover:underline">Refunds Policy</span>
            <span>|</span>
            <span className="cursor-pointer hover:underline">Contact Us</span>
          </div>

          {/* Copyright */}
          <div>Copyright@2024-25 Lion Express Ltd. All Rights Reserved</div>
        </footer>
      </div>
    </>
  );
};

export default Account;
