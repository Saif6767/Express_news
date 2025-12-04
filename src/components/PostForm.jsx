import React, { useContext, useState, useEffect } from "react";
import { ThemeContext } from "./ThemeContext";
import "../styles/CreatePost.css";
import axiosInstance from "../services/axiosConfig";
import { useDispatch, useSelector } from "react-redux";
import {
  createUserNews,
  selectCreateNewsStatus,
  selectCreateNewsError,
  clearCreateStatus,
} from "../store/Slices/userNewsSlice";

export default function PostForm({ onSuccess }) {
  const { darkMode } = useContext(ThemeContext);
  const dispatch = useDispatch();
  const createStatus = useSelector(selectCreateNewsStatus);
  const createError = useSelector(selectCreateNewsError);

  const [type, setType] = useState("samachar");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);

  // samachar fields
  const [shirshak, setShirshak] = useState("");
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedStateId, setSelectedStateId] = useState("");
  const [selectedCityId, setSelectedCityId] = useState("");
  const [rajya, setRajya] = useState("");
  const [sahar, setSahar] = useState("");

  // shokhsandesh fields
  const [title, setTitle] = useState("");
  const [deceasedName, setDeceasedName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [fatherHusbandName, setFatherHusbandName] = useState("");
  const [designation, setDesignation] = useState("");
  const [demiseDate, setDemiseDate] = useState("");
  const [message, setMessage] = useState("");
  const [bereaved, setBereaved] = useState("");
  const [contacts, setContacts] = useState([""]);
  const [address, setAddress] = useState("");
  const [institution, setInstitution] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // Multiple images
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  // Login modal state
  const [showLoginModal, setShowLoginModal] = useState(false);

  // NEW: Banned/Blocked modal state - only for shokhsandesh
  const [showBannedModal, setShowBannedModal] = useState(false);
  const [bannedMessage, setBannedMessage] = useState("");

  // Fetch states on mount
  useEffect(() => {
    let mounted = true;
    const loadStates = async () => {
      try {
        const res = await axiosInstance.get("/states");
        if (!mounted) return;
        const items = res.data?.data?.states ? res.data?.data?.states : [];
        setStates(Array.isArray(items) ? items : []);
      } catch (err) {
        //console.error("states fetch error", err);
      }
    };
    loadStates();
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch cities when state changes
  useEffect(() => {
    let mounted = true;
    setCities([]);
    setSelectedCityId("");
    setSahar("");
    if (!selectedStateId) return;

    const loadCities = async () => {
      try {
        const res = await axiosInstance.get("/cities", {
          params: { state: selectedStateId },
        });
        if (!mounted) return;
        const items = res.data?.data?.cities ? res.data?.data?.cities : [];
        setCities(Array.isArray(items) ? items : []);
      } catch (err) {
        //console.error("cities fetch error", err);
      }
    };
    loadCities();
    return () => {
      mounted = false;
    };
  }, [selectedStateId]);

  const handleVideo = (e) => {
    const f = e.target.files?.[0] ?? null;
    setVideo(f);
    setVideoPreview(f ? URL.createObjectURL(f) : null);
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files ?? []);
    setImages((prev) => [...prev, ...files]);
    setImagePreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const handleContactChange = (idx, value) => {
    setContacts(contacts.map((c, i) => (i === idx ? value : c)));
  };
  const addContact = () => setContacts([...contacts, ""]);
  const removeContact = (idx) => setContacts(contacts.filter((_, i) => i !== idx));

  const resetForm = () => {
    setDescription("");
    setVideo(null);
    setVideoPreview(null);
    setShirshak("");
    setRajya("");
    setSahar("");
    setSelectedStateId("");
    setSelectedCityId("");
    setTitle("");
    setDeceasedName("");
    setRelationship("");
    setFatherHusbandName("");
    setDesignation("");
    setDemiseDate("");
    setMessage("");
    setBereaved("");
    setPhone("");
    setEmail("");
    setAddress("");
    setInstitution("");
    setContacts([""]);
    setImages([]);
    setImagePreviews([]);
    dispatch(clearCreateStatus());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check login from localStorage
    if (!localStorage.getItem("accessToken")) {
      setShowLoginModal(true);
      return;
    }

    if (type === "samachar" && (!shirshak || !selectedStateId || !selectedCityId)) {
      alert("कृपया शीर्षक, राज्य और शहर चुनें।");
      return;
    }
    if (type === "shokhsandesh" && (!deceasedName || contacts.filter(Boolean).length === 0 || !message)) {
      alert("कृपया नाम, कम से कम एक संपर्क और संदेश भरें।");
      return;
    }

    const fd = new FormData();
    fd.append("type", type);
    fd.append("status", "pending");
    fd.append("description", description || "");
    if (video) fd.append("video", video);

    // Append all images
    images.forEach((img) => fd.append("images", img));

    if (type === "samachar") {
      const stateObj = states.find((s) => String(s._id ?? s.id ?? s.id) === String(selectedStateId)) || {};
      const cityObj = cities.find((c) => String(c._id ?? c.id ?? c.id) === String(selectedCityId)) || {};

      fd.append("title", shirshak);
      fd.append("state", selectedStateId);
      fd.append("city", selectedCityId);
      fd.append("rajya", stateObj.name || stateObj.state || rajya || "");
      fd.append("sahar", cityObj.name || cityObj.city || sahar || "");
    } else {
      fd.append("title", title);
      fd.append("deceasedName", deceasedName);
      fd.append("relationship", relationship);
      fd.append("fatherHusbandName", fatherHusbandName);
      fd.append("designation", designation);
      fd.append("demiseDate", demiseDate);
      fd.append("message", message);
      fd.append("bereaved", bereaved);
      fd.append("contacts", JSON.stringify(contacts.filter(Boolean)));
      fd.append("address", address);
      fd.append("institution", institution);
    }

    try {
      if (type === "samachar") {
        const resultAction = await dispatch(createUserNews(fd));
        const payload = resultAction?.payload;
        const errorData = resultAction?.error?.message || resultAction?.error;

        if (
          (payload && (payload?.toLowerCase().includes("banned") || payload?.toLowerCase().includes("blocked"))) ||
          (errorData && (errorData.toLowerCase().includes("banned") || errorData.toLowerCase().includes("blocked")))
        ) {
          // show modal instead of alert for banned/blocked accounts
          setBannedMessage((payload && String(payload)) || String(errorData) || "आप प्रतिबंधित या ब्लॉक हैं।");
          setShowBannedModal(true);
        } else if (payload && payload.success === false && payload.message) {
          alert(payload.message);
        } else {
          alert("आपका पोस्ट सबमिट हो गया है। प्रशासन से अनुमोदन के बाद प्रकाशित होगा।");
          resetForm();
          if (typeof onSuccess === "function") onSuccess();
        }
      } else {
        // shokhsandesh submission
        const response = await axiosInstance.post("/shocksandesh", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        // Check for banned/blocked and show modal instead of alert
        if (
          response.data &&
          response.data.success === false &&
          (response.data.message?.toLowerCase().includes("banned") ||
            response.data.message?.toLowerCase().includes("blocked"))
        ) {
          setBannedMessage(response.data.message || "आप शोक संदेश पोस्ट करने के लिए प्रतिबंधित हैं।");
          setShowBannedModal(true);
        } else {
          alert("आपका शोक संदेश सबमिट हो गया है। प्रशासन से अनुमोदन के बाद प्रकाशित होगा।");
          resetForm();
          if (typeof onSuccess === "function") onSuccess();
        }
      }
    } catch (err) {
      //console.error("submit error", err);
      const msg = err.response?.data?.message || err.message || "सबमिशन में त्रुटि हुई।";

      // Also catch banned/blocked from error
      if (msg.toLowerCase().includes("banned") || msg.toLowerCase().includes("blocked")) {
        setBannedMessage(msg);
        setShowBannedModal(true);
      } else {
        alert(msg);
      }
    }
  };

  // Show login modal if not logged in on mount
  useEffect(() => {
    const isLoggedIn = !!localStorage.getItem("accessToken");
    if (!isLoggedIn) setShowLoginModal(true);
  }, []);

  // Login Required Modal
  if (showLoginModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className={`relative rounded-lg shadow-lg p-8 max-w-sm w-full text-center ${darkMode ? "bg-gray-900 text-white" : "bg-white text-black"}`}>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setShowLoginModal(false)}
            className={`absolute top-3 right-3 p-1 rounded-full transition-colors ${darkMode ? "text-gray-200 hover:bg-zinc-700" : "text-gray-700 hover:bg-gray-200"
              }`}
            title="Close"
          >
            X
          </button>
          <h2 className="text-xl font-bold mb-4 text-[#FF0009]">लॉगिन आवश्यक</h2>
          <p className="mb-6">पोस्ट या शोकसंदेश बनाने के लिए कृपया पहले लॉगिन करें।</p>
          <button
            className="px-6 py-2 rounded bg-[#FF0009] text-white font-semibold hover:bg-[#FF0009]"
            onClick={() => {
              setShowLoginModal(false);
              window.location.href = "/signup";
            }}
          >
            लॉगिन पेज पर जाएँ
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Banned/Blocked Modal - Only for shokhsandesh */}
      {showBannedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div
            className={`relative rounded-xl shadow-2xl p-10 max-w-md w-full text-center border-2 ${darkMode
                ? "bg-zinc-900 border-red-800 text-white"
                : "bg-white border-red-300 text-black"
              }`}
          >
            <button
              aria-label="Close"
              onClick={() => setShowBannedModal(false)}
              className={`absolute top-4 right-4 text-3xl font-bold transition-colors ${darkMode ? "text-gray-200 hover:text-gray-300" : "text-gray-700 hover:text-gray-800"
                }`}
            >
              ×
            </button>

            <div className="mb-6">
              <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${darkMode ? "bg-red-900/20" : "bg-red-100"
                }`}>
                <svg
                  className={`${darkMode ? "w-14 h-14 text-red-400" : "w-14 h-14 text-red-600"}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>

            <h2 className={`text-3xl font-bold mb-4 ${darkMode ? "text-red-400" : "text-red-600"}`}>खाता प्रतिबंधित</h2>
            <p className={`text-lg mb-8 leading-relaxed ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
              {bannedMessage || "आपको शोक संदेश पोस्ट करने की अनुमति नहीं है। कृपया प्रशासन से संपर्क करें।"}
            </p>

            <button
              onClick={() => setShowBannedModal(false)}
              className={`px-10 py-3 text-lg font-semibold rounded-lg transition-shadow ${darkMode
                  ? "bg-red-600 text-white hover:bg-red-700 shadow-md"
                  : "bg-red-600 text-white hover:bg-red-700 shadow-lg"
                }`}
            >
              बंद करें
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className={`max-w-4xl mx-auto ${darkMode ? "text-white" : "text-gray-800"}`}
      >
        {/* Header Section */}
        <div className={`mb-6 pb-4 border-b-2 ${darkMode ? "border-[#FF0009]/30" : "border-[#FF0009]/20"}`}>
          <h2 className="text-2xl font-bold mb-2 text-[#FF0009]">नया पोस्ट बनाएं</h2>
          <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
            कृपया नीचे सभी आवश्यक जानकारी भरें
          </p>
        </div>

        {/* Post Type Selection */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-3 text-[#FF0009]">पोस्ट प्रकार चुनें</label>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setType("samachar")}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all duration-200 ${type === "samachar"
                  ? "bg-[#FF0009] text-white shadow-lg"
                  : darkMode
                    ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              समाचार
            </button>
            <button
              type="button"
              onClick={() => setType("shokhsandesh")}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all duration-200 ${type === "shokhsandesh"
                  ? "bg-[#FF0009] text-white shadow-lg"
                  : darkMode
                    ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              शोकसंदेश
            </button>
          </div>
        </div>

        {/* Dynamic Form Fields */}
        <div className={`mb-6 p-6 rounded-xl ${darkMode ? "bg-gray-800/50" : "bg-gray-50"}`}>
          {type === "samachar" ? (
            <div className="space-y-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-1 w-1 bg-[#FF0009] rounded-full"></div>
                <h3 className="text-lg font-semibold text-[#FF0009]">समाचार विवरण</h3>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  शीर्षक <span className="text-[#FF0009]">*</span>
                </label>
                <input
                  value={shirshak}
                  onChange={(e) => setShirshak(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                  placeholder="शीर्षक दर्ज करें"
                />
              </div>

              {/* State and City */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    जिला <span className="text-[#FF0009]">*</span>
                  </label>
                  <select
                    value={selectedStateId}
                    onChange={(e) => {
                      setSelectedStateId(e.target.value);
                      const st = states.find((s) => String(s._id ?? s.id ?? s.id) === e.target.value);
                      setRajya(st?.name || st?.state || "");
                    }}
                    className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                        ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                        : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                      } outline-none`}
                  >
                    <option value="">जिला चुनें</option>
                    {states.map((s) => (
                      <option key={s._id ?? s.id} value={s._id ?? s.id}>
                        {s.name || s.state || s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    शहर / स्थान <span className="text-[#FF0009]">*</span>
                  </label>
                  <select
                    value={selectedCityId}
                    onChange={(e) => {
                      setSelectedCityId(e.target.value);
                      const c = cities.find((ci) => String(ci._id ?? ci.id ?? ci.id) === e.target.value);
                      setSahar(c?.name || c?.city || "");
                    }}
                    className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                        ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                        : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                      } outline-none disabled:opacity-50 disabled:cursor-not-allowed`}
                    disabled={!selectedStateId}
                  >
                    <option value="">{selectedStateId ? "शहर चुनें" : "पहले राज्य चुनें"}</option>
                    {cities.map((c) => (
                      <option key={c._id ?? c.id} value={c._id ?? c.id}>
                        {c.name || c.city || c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Video Upload */}
              <div>
                <label className="block text-sm font-medium mb-2">वीडियो (वैकल्पिक)</label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideo}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#FF0009] file:text-white hover:file:bg-[#FF0009] file:cursor-pointer ${darkMode
                      ? "bg-gray-900 border-gray-700 text-white"
                      : "bg-white border-gray-300 text-gray-800"
                    }`}
                />
                {videoPreview && (
                  <video
                    className="mt-4 w-full max-h-64 rounded-lg shadow-lg"
                    src={videoPreview}
                    controls
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-1 w-1 bg-[#FF0009] rounded-full"></div>
                <h3 className="text-lg font-semibold text-[#FF0009]">शोकसंदेश विवरण</h3>
              </div>

              {/* Title Honorific Dropdown */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  शीर्षक <span className="text-[#FF0009]">*</span>
                </label>
                <select
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                >
                  <option value="">शीर्षक चुनें</option>
                  <option value="श्री">श्री</option>
                  <option value="श्रीमती">श्रीमती</option>
                  <option value="सुश्री">सुश्री</option>
                </select>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  नाम <span className="text-[#FF0009]">*</span>
                </label>
                <input
                  value={deceasedName}
                  onChange={(e) => setDeceasedName(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                  placeholder="नाम दर्ज करें"
                  required
                />
              </div>

              {/* Relationship Dropdown */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  संबंध <span className="text-[#FF0009]">*</span>
                </label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  required
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                >
                  <option value="">संबंध चुनें</option>
                  <option value="सुपुत्र">सुपुत्र</option>
                  <option value="सुपुत्री">सुपुत्री</option>
                  <option value="पत्नी">पत्नी</option>
                </select>
              </div>

              {/* Father/Husband Name */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  पिता/पति का नाम <span className="text-[#FF0009]">*</span>
                </label>
                <input
                  value={fatherHusbandName}
                  onChange={(e) => setFatherHusbandName(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                  placeholder="पिता या पति का नाम दर्ज करें"
                  required
                />
              </div>

              {/* Designation */}
              <div>
                <label className="block text-sm font-medium mb-2">पदनाम</label>
                <input
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                  placeholder="पदनाम दर्ज करें (जैसे प्रोफेसर)"
                />
              </div>

              {/* Demise Date */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  स्वर्गवास दिनाँक
                </label>
                <input
                  type="date"
                  value={demiseDate}
                  onChange={(e) => setDemiseDate(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                />
              </div>

              {/* Bereaved */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  शोकाकुल (300-400 अक्षर)
                </label>
                <textarea
                  value={bereaved}
                  onChange={(e) => setBereaved(e.target.value)}
                  rows="3"
                  maxLength={400}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors resize-none ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                  placeholder="शोकाकुल का नाम/विवरण दर्ज करें"
                />
              </div>

              {/* Contacts - multiple boxes */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  संपर्क <span className="text-[#FF0009]">*</span>
                </label>
                {contacts.map((c, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      value={c}
                      onChange={(e) => handleContactChange(idx, e.target.value)}
                      className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                          ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                          : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                        } outline-none`}
                      placeholder="संपर्क (फ़ोन/ईमेल)"
                    />
                    {contacts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeContact(idx)}
                        className="px-3 py-2 rounded bg-red-500 text-white hover:bg-red-600"
                      >
                        हटाएँ
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addContact}
                  className="mt-2 px-4 py-2 rounded bg-[#FF0009] text-white hover:bg-[#FF0009]"
                >
                  + संपर्क जोड़ें
                </button>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium mb-2">पता</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                  placeholder="पता दर्ज करें"
                />
              </div>

              {/* Institution/Firm */}
              <div>
                <label className="block text-sm font-medium mb-2">प्रतिष्ठान/फर्म</label>
                <input
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                  placeholder="प्रतिष्ठान/फर्म का नाम दर्ज करें"
                />
              </div>

              {/* Condolence Message */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  संदेश <span className="text-[#FF0009]">*</span>
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows="4"
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors resize-none ${darkMode
                      ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                      : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                    } outline-none`}
                  placeholder="अपना संदेश यहाँ लिखें..."
                  required
                />
              </div>
            </div>
          )}
        </div>

        {/* Common Fields */}
        <div className={`mb-6 p-6 rounded-xl ${darkMode ? "bg-gray-800/50" : "bg-gray-50"}`}>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-1 w-1 bg-[#FF0009] rounded-full"></div>
            <h3 className="text-lg font-semibold text-[#FF0009]">अतिरिक्त जानकारी</h3>
          </div>

          <div className="space-y-5">
            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-2">
                विवरण <span className="text-[#FF0009]">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
                required
                className={`w-full px-4 py-3 rounded-lg border-2 transition-colors resize-none ${darkMode
                    ? "bg-gray-900 border-gray-700 focus:border-[#FF0009] text-white"
                    : "bg-white border-gray-300 focus:border-[#FF0009] text-gray-800"
                  } outline-none`}
                placeholder="विवरण संक्षेप में लिखें..."
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium mb-2">छवि (वैकल्पिक, एक या अधिक)</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImages}
                className={`w-full px-4 py-3 rounded-lg border-2 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#FF0009] file:text-white hover:file:bg-[#FF0009]file:cursor-pointer ${darkMode
                    ? "bg-gray-900 border-gray-700 text-white"
                    : "bg-white border-gray-300 text-gray-800"
                  }`}
              />
              {imagePreviews.length > 0 && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                  {imagePreviews.map((src, idx) => (
                    <img
                      key={idx}
                      src={src}
                      alt={`preview-${idx}`}
                      className="w-full max-h-64 object-cover rounded-lg shadow-lg"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Error Message */}
        {createError && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border-2 border-red-500/50">
            <p className="text-red-500 text-sm font-medium">{createError}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => {
              resetForm();
              if (typeof onSuccess === "function") onSuccess();
            }}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${darkMode
                ? "bg-gray-800 text-gray-300 hover:bg-gray-700 border-2 border-gray-700"
                : "bg-white text-gray-700 hover:bg-gray-100 border-2 border-gray-300"
              }`}
          >
            रद्द करें
          </button>
          <button
            type="submit"
            disabled={createStatus === "loading"}
            className="px-6 py-3 rounded-lg font-medium bg-[#FF0009] text-white hover:bg-[#FF0009] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            {createStatus === "loading" ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                सबमिट कर रहे हैं...
              </span>
            ) : (
              "सबमिट करें (अनुमोदन हेतु)"
            )}
          </button>
        </div>
      </form>
    </>
  );
}