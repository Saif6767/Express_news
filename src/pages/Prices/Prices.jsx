import React, { useContext, useState, useEffect } from "react";
import axios from "axios";
import {
  Sun,
  Moon,
  Newspaper,
  User,
  ChevronDown,
  ChevronUp,
  Mail,
  MessageSquare,
  Settings,
  LogOut,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Img from "../../../public/primeimg.jpg";
import { ThemeContext } from "../../components/ThemeContext";
import { useSelector, useDispatch } from "react-redux";
import { clearCredentials } from "../../store/Slices/authSlice";
import axiosInstance from "../../services/axiosConfig";
import { toast } from "react-toastify";

const Prices = ({ onClose }) => {
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const [showUserModal, setShowUserModal] = useState(false);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { user, isAuthenticated } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await axiosInstance.get("/pricing");
        if (res.data.success) {
          setPlans(res.data.data.plans);
        }
      } catch (error) {
        console.error("Error fetching plans:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  // Logout function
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
      navigate("/signup", { replace: true });
      toast.success("लॉग आउट सफल!");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error(
        error.response?.data?.message || "लॉग आउट करने में त्रुटि हुई।"
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 flex flex-col items-center justify-start z-50 overflow-y-auto backdrop-blur-sm transition-colors duration-300 ${
        darkMode ? "bg-black/70 text-white" : "bg-gray-200/70 text-black"
      }`}
    >
      {/* Header */}
      <header
        className={`w-full ${
          darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
        } border-b border-gray-700 fixed top-0 left-0 right-0 z-50`}
      >
        <div className="container mx-auto px-4 py-2 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="/lion-logo.png" alt="logo" className="h-14 w-14" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-8 text-base font-semibold">
            <Link
              to="/e-paper"
              className="flex items-center gap-2 hover:text-[#FF0009]"
            >
              <Newspaper className="w-5 h-5" /> ई-पेपर
            </Link>

            {/* User Icon */}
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
                  className={`absolute right-0 mt-2 w-64 rounded-md shadow-lg z-50 p-4 ${
                    darkMode
                      ? "bg-zinc-800 text-white"
                      : "bg-white text-black border border-gray-300"
                  }`}
                >
                  {isAuthenticated ? (
                    <>
                      <div className="flex flex-col items-start justify-center mb-3">
                        <span className="text-base font-semibold mt-1">
                          {user?.fullName || "अतिथि उपयोगकर्ता"}
                        </span>
                        <span className="text-sm mt-1">
                          {user?.phone
                            ? user.phone.length === 10
                              ? `+91 ${user.phone}`
                              : user.phone
                            : "फोन नंबर उपलब्ध नहीं"}
                        </span>
                      </div>

                      <hr
                        className={`${
                          darkMode ? "border-zinc-700" : "border-gray-300"
                        } mb-3`}
                      />

                      <button
                        onClick={() => {
                          setShowUserModal(false);
                          navigate("/account-settings");
                        }}
                        className="w-full text-left py-2 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded flex items-center justify-between"
                      >
                        खाता सेटिंग्स
                        <Settings className="w-4 h-4" />
                      </button>

                      <button
                        onClick={toggleTheme}
                        className="w-full text-left py-2 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded flex items-center justify-between"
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
                        className={`w-full text-left py-2 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded flex items-center justify-between text-red-500 font-semibold ${
                          isLoggingOut ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        लॉग आउट
                        <LogOut className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between py-2">
                        <span>मेरी प्रोफाइल</span>
                        <Link
                          to="/signup"
                          className="text-xs px-2 py-1 bg-[#FF0009] text-white rounded hover:bg-[#FF0009]"
                          onClick={() => setShowUserModal(false)}
                        >
                          Signup
                        </Link>
                      </div>

                      <button
                        onClick={toggleTheme}
                        className="w-full text-left py-2 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded flex items-center justify-between mt-2"
                      >
                        {darkMode ? "लाइट मोड" : "डार्क मोड"}
                        {darkMode ? (
                          <Sun className="w-4 h-4" />
                        ) : (
                          <Moon className="w-4 h-4" />
                        )}
                      </button>
                    </>
                  )}

                  <div className="mt-3 border-t border-gray-300 dark:border-zinc-600 pt-2">
                    <Link
                      to="/faq"
                      className="text-sm font-semibold hover:text-[#FF0009] flex items-center justify-between w-full"
                      onClick={() => setShowUserModal(false)}
                    >
                      FAQs
                      <MessageSquare className="w-4 h-4" />
                    </Link>
                  </div>

                  <div className="mt-3 border-t border-gray-300 dark:border-zinc-600 pt-2">
                    <a
                      href="mailto:feedback@example.com?subject=Website Feedback"
                      className="text-sm font-semibold hover:text-[#FF0009] flex items-center justify-between w-full"
                      onClick={() => setShowUserModal(false)}
                    >
                      फीडबैक दें
                      <Mail className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Main Modal Card */}
      <div
        className={`p-10 rounded-2xl text-center max-w-4xl w-full relative shadow-2xl mt-24 transition-all duration-300 ${
          darkMode
            ? "bg-zinc-900 text-white border border-gray-700"
            : "bg-white text-black border border-gray-300"
        }`}
      >
        {/* Image Section */}
        <div className="relative mb-8 rounded-xl overflow-hidden flex items-center justify-center w-full">
          <img
            src={Img}
            alt="Premium E-Paper"
            className="w-full h-64 object-contain transition-transform duration-500 hover:scale-105"
          />
        </div>

        <p
          className={`text-sm font-semibold mb-6 ${
            darkMode ? "text-[#FF0009]" : "text-[#FF0009]"
          }`}
        >
          🎉 लिमिटेड टाइम ऑफर 🎉
        </p>

        {/* Dynamic Pricing Plans */}
        {loading ? (
          <p>Loading plans...</p>
        ) : (
          <div className="flex justify-center gap-3 flex-wrap mb-6">
            {plans.map((plan) => (
              <div
                key={plan._id}
                className={`relative p-3 rounded-xl border flex flex-col items-center gap-1 w-56 md:w-64 transition-transform duration-300 hover:scale-105 ${
                  plan.isPopular
                    ? darkMode
                      ? "border-yellow-400 bg-yellow-900 text-white"
                      : "border-yellow-400 bg-yellow-50 text-black"
                    : darkMode
                    ? "border-gray-600 bg-zinc-800 text-white"
                    : "border-gray-300 bg-white text-black"
                }`}
              >
                {plan.isPopular && (
                  <span className="absolute -top-2 px-2 py-1 rounded-full text-[10px] font-semibold bg-[#FF0009] text-white shadow-md">
                    Popular
                  </span>
                )}
                <h3 className="font-semibold text-md text-center">
                  {plan.planName}
                </h3>
                <p className="text-xs text-center text-gray-400 dark:text-gray-300">
                  {plan.planHeading || plan.description}
                </p>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-xs line-through text-gray-400 dark:text-gray-500">
                    ₹{plan.originalPrice}
                  </span>
                  <span className="text-lg font-bold text-green-600">
                    ₹{plan.discountedPrice || plan.price}
                  </span>
                </div>
                <span className="text-[10px] mt-1 text-gray-500 dark:text-gray-400">
                  {plan.durationMonths
                    ? `${plan.durationMonths} महीने`
                    : plan.billingCycle}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* CTA Button */}
        <button className="bg-[#FF0009] text-white px-8 py-4 rounded font-semibold hover:bg-[#FF0009] mb-2 transition-transform duration-300 hover:scale-105">
          Premium Plan Subscribe करें
        </button>

        <p
          className={`text-xs mt-2 ${
            darkMode ? "text-gray-400" : "text-gray-600"
          }`}
        >
          By proceeding you agree to our T&C
        </p>
      </div>

      {/* Footer */}
      <footer
        className={`w-full mt-10 p-4 text-center text-xs border-t transition-colors duration-300 ${
          darkMode
            ? "bg-zinc-900 text-white border-gray-700"
            : "bg-white text-black border-gray-300"
        }`}
      >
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
        <div
          className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-600"}`}
        >
          © 2024-25 DB Corp Ltd. All Rights Reserved
        </div>
      </footer>
    </div>
  );
};

export default Prices;
