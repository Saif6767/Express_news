import React, { useState, useContext } from "react";
import { Lock, Sun } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { sendOtp } from "../../store/Slices/authSlice";
import { toast } from "react-toastify";
import { ThemeContext } from "../../components/ThemeContext"; // use app ThemeContext

const Signup = () => {
  const { darkMode } = useContext(ThemeContext);
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+91");

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Theme-based classes (restored to original values)
  const bgClass = darkMode ? "bg-black text-white" : "bg-white text-black";
  const cardBg = darkMode ? "bg-black" : "bg-white";
  const inputBg = darkMode
    ? "bg-gray-800 text-white placeholder-gray-400 border-gray-700"
    : "bg-gray-100 text-black placeholder-gray-600 border-gray-300";
  const footerBg = darkMode
    ? "bg-neutral-800 text-white"
    : "bg-gray-100 text-black";

  const handleContinue = async () => {
    const phoneRegex = /^\d{10}$/;

    if (!phone) {
      toast.error("कृपया मोबाइल नंबर दर्ज करें");
      return;
    }
    if (!phoneRegex.test(phone)) {
      toast.error("कृपया वैध 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें");
      return;
    }

    try {
      // normalize to last 10 digits
      const digits = phone.replace(/\D/g, "");
      const formattedPhone = digits.slice(-10);

      const result = await dispatch(sendOtp(formattedPhone)).unwrap();

      if (result?.success) {
        localStorage.setItem("tempPhone", formattedPhone);
        localStorage.setItem("isNewUser", result.data?.isNewUser ?? false);
        navigate("/otp-verify", {
          state: { phone: formattedPhone, isNewUser: result.data?.isNewUser },
        });
        toast.success(`OTP ${formattedPhone} पर भेजा गया`);
      } else {
        toast.error(
          `OTP भेजने में त्रुटि: ${result?.message || "कृपया पुनः प्रयास करें"}`
        );
      }
    } catch (err) {
      // console.error("Error sending OTP:", err);
      toast.error("OTP भेजने में त्रुटि हुई। कृपया पुनः प्रयास करें।");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleContinue();
    }
  };

  return (
    <div className={`min-h-screen flex flex-col ${bgClass}`}>
      {/* Main Content */}
      <div className="flex flex-col items-center justify-center flex-1 px-4 py-8">
        {/* Header with Logo */}
        <div className="flex flex-col items-center">
          <Link to="/" className="flex items-center gap-2">
            <img src="/lion-Logo-two.png" alt="logo" className="h-14 w-auto" />
          </Link>
          <h1 className="text-2xl font-bold text-white">लायन एक्सप्रेस</h1>
        </div>

        {/* Card */}
        <div
          className={`w-full max-w-sm shadow-2xl rounded-lg p-3 flex flex-col items-center ${cardBg}`}
        >
          {/* Feature Image */}
          <div className="w-full bg-white rounded-lg mb-6 ">
            <img
              src="/L-1.jpg"
              alt="Signup Illustration"
              className="w-full h-auto"
            />
          </div>

          {/* Phone Input */}
          <div className="w-full mb-4">
            <div
              className={`flex items-center rounded-md overflow-hidden ${inputBg} border`}
            >
              <div className="flex items-center px-3 py-3 bg-neutral-800 border-r border-gray-700">
                <img
                  src="https://flagcdn.com/24x18/in.png"
                  alt="India flag"
                  className="w-5 h-4 mr-2 object-contain"
                  loading="lazy"
                />
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="bg-transparent text-white text-sm outline-none cursor-pointer"
                >
                  <option value="+91">+91</option>
                </select>
                <svg
                  className="w-3 h-3 ml-1"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <input
                type="tel"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                onKeyPress={handleKeyPress}
                placeholder="मोबाइल नंबर डालें"
                className="flex-1 px-4 py-3 bg-transparent outline-none text-sm"
                maxLength="10"
              />
            </div>
          </div>

          {/* Security Info */}
          <div className="flex items-center text-xs text-green-500 mb-4 bg-green-950 px-3 py-2 rounded w-full">
            <Lock className="w-3 h-3 mr-2 flex-shrink-0" />
            <span>
              आपकी जानकारी सुरक्षित है। आपका नंबर सिर्फ अकाउंट
              वेरिफिकेशन करने के लिए ले रहे हैं।
            </span>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleContinue}
            className="w-full py-3 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition duration-300 text-sm font-medium"
          >
            जारी रखें
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className={`text-xs text-center w-full py-4 ${footerBg}`}>
        <div className="mb-2 flex flex-wrap justify-center items-center gap-2 px-4">
          <Link to="/page/about">
            <span className="cursor-pointer hover:underline">About Us</span>
          </Link>
          <span>|</span>
          {/* <span className="cursor-pointer hover:underline">Cookie Policy</span>
          <span>|</span> */}
          <Link to="/page/privacy">
            <span className="cursor-pointer hover:underline">
              Privacy Policy
            </span>
          </Link>
          <span>|</span>

          <Link to="/page/terms">
            <span className="cursor-pointer hover:underline">
              Terms of Service
            </span>
          </Link>
          <span>|</span>
          {/* <span className="cursor-pointer hover:underline">Refund policy</span>
          <span>|</span> */}
          <Link to="/page/contact" className="hover:underline">
            <span className="cursor-pointer hover:underline">Contact Us</span>
          </Link>
        </div>
        <div className="text-gray-400">
          Copyright@2024-25 Lion Express Ltd. All Rights Reserved
        </div>
      </footer>
    </div>
  );
};

export default Signup;