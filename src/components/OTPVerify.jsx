import React, { useState, useContext, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ThemeContext } from "./ThemeContext";
import { ArrowLeft, CheckCircle } from "lucide-react";
import { useDispatch } from "react-redux";
import {
  verifyOtpForNewUser,
  verifyOtpForExistingUser,
  sendOtp,
} from "../store/Slices/authSlice";
import { toast } from "react-toastify";
import { translator } from "../services/Translator";

const OTPVerify = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { darkMode } = useContext(ThemeContext);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [otpInputs, setOtpInputs] = useState(["", "", "", "", "", ""]);
  const [verified, setVerified] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);

  // Get phone number and isNewUser from location state or localStorage
  const phone = location.state?.phone || localStorage.getItem("tempPhone");
  const isNewUserFromState =
    location.state?.isNewUser || localStorage.getItem("isNewUser") === "true";

  useEffect(() => {
    setIsNewUser(isNewUserFromState);
    if (!phone) {
      toast.error("मोबाइल नंबर उपलब्ध नहीं है। कृपया पुनः साइनअप करें।");
      navigate("/signup");
    }
  }, [phone, isNewUserFromState, navigate]);

  // Handle OTP input change
  const handleChange = (e, index) => {
    const value = e.target.value.slice(-1);
    const newOtpInputs = [...otpInputs];
    newOtpInputs[index] = value;
    setOtpInputs(newOtpInputs);

    // Focus next input
    if (value && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Handle keydown for backspace
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newOtpInputs = [...otpInputs];
      
      if (otpInputs[index]) {
        // If current input has value, clear it
        newOtpInputs[index] = "";
        setOtpInputs(newOtpInputs);
      } else if (index > 0) {
        // If current input is empty, move to previous and clear it
        newOtpInputs[index - 1] = "";
        setOtpInputs(newOtpInputs);
        inputRefs.current[index - 1].focus();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const enteredOtp = otpInputs.join("");
    if (enteredOtp.length !== 6) {
      toast.error("कृपया 6 अंकों का OTP दर्ज करें");
      return;
    }

    try {
      const action = isNewUser
        ? verifyOtpForNewUser({ phone, otp: enteredOtp, name, email })
        : verifyOtpForExistingUser({ phone, otp: enteredOtp });
      const result = await dispatch(action).unwrap();

      if (result.success) {
        localStorage.setItem("userPhone", phone);
        localStorage.removeItem("tempPhone");
        localStorage.removeItem("isNewUser");
        setVerified(true);
        toast.success("OTP सफलतापूर्वक वेरिफाई हुआ!");
        setTimeout(() => navigate("/"), 1000);
      } else {
        const message = await translator(result.message) || "OTP वेरिफाई करने में त्रुटि";
        toast.error(message);
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      const message = await translator(error) || "OTP वेरिफाई करने में त्रुटि";
      toast.error(message);
    }
  };

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleResend = async () => {
    setResending(true);
    try {
      await dispatch(sendOtp(phone)); // <-- pass phone as string, not object
      toast.success("OTP पुनः भेज दिया गया है।");
      setResendTimer(60); // or 300 for 5 min
    } catch (err) {
      toast.error("OTP भेजने में त्रुटि हुई।");
    } finally {
      setResending(false);
    }
  };

  // Theme-based classes
  const bgClass = darkMode ? "bg-black text-white" : "bg-white text-black";
  const inputBg = darkMode
    ? "bg-gray-800 text-white border-gray-700"
    : "bg-gray-100 text-black border-gray-300";

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center ${bgClass} px-4`}
    >
      <div
        className={`w-full sm:w-4/5 md:w-3/5 lg:w-fit shadow-lg rounded-xl p-6 ${
          darkMode ? "bg-zinc-900" : "bg-white"
        }`}
      >
        {/* Back Button */}
        <button
          onClick={() => navigate("/signup")}
          className="flex items-center text-sm mb-4 hover:underline text-[#FF0009]"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> वापस जाएं
        </button>

        {/* Header */}
        <h2 className="text-2xl font-semibold mb-4 text-center">
          OTP वेरिफाई करें
        </h2>
        <p className="text-center text-sm text-gray-500 mb-6">
          हमने OTP भेजा है: <span className="font-semibold">{phone}</span>
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col items-center">
          {isNewUser && (
            <div className="mb-6 w-full space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">पूरा नाम</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full outline-none p-2 rounded-md border ${inputBg} focus:ring-2 focus:ring-[#FF0009]`}
                  placeholder="अपना नाम दर्ज करें"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">ईमेल (वैकल्पिक)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full outline-none p-2 rounded-md border ${inputBg} focus:ring-2 focus:ring-[#FF0009]`}
                  placeholder="अपना ईमेल दर्ज करें"
                />
              </div>
            </div>
          )}

          {/* OTP Input */}
          <div className="flex justify-center gap-3 mb-6">
            {otpInputs.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="number"
                maxLength="1"
                value={digit}
                onChange={(e) => handleChange(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={`w-10 h-10 sm:w-12 sm:h-12 text-center rounded-md border focus:outline-none focus:ring-2 focus:ring-[#FF0009] text-lg ${inputBg}`}
              />
            ))}
          </div>

          {/* Resend OTP Option */}
          <div className="mb-4 text-center">
            <span className="text-sm text-gray-500">
              OTP नहीं मिला?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={resendTimer > 0 || resending}
                className={`underline text-[#FF0009] font-semibold disabled:text-gray-400`}
              >
                पुनः भेजें
              </button>
              {resendTimer > 0 && (
                <span className="ml-2 text-xs text-gray-400">
                  ({resendTimer} सेकंड बाद पुनः भेज सकते हैं)
                </span>
              )}
            </span>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-3/4 sm:w-1/2 py-2 bg-[#FF0009] text-white rounded-md hover:bg-[#FF0009] transition duration-300 shadow-md"
          >
            वेरिफाई करें
          </button>
        </form>

        {/* Verified Message */}
        {verified && (
          <div className="flex items-center justify-center mt-6 text-green-500">
            <CheckCircle className="w-5 h-5 mr-2" />
            <span>OTP सफलतापूर्वक वेरिफाई हुआ!</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default OTPVerify;