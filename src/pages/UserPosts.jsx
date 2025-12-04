import React, { useEffect, useState, useContext } from "react";
import { ThemeContext } from "../components/ThemeContext";
import { useDispatch, useSelector } from "react-redux";
import {
  createUserNews,
  fetchMyNews,
  selectUserNews,
  selectUserNewsStatus,
  selectUserNewsError,
  selectCreateNewsStatus,
  selectCreateNewsError,
  clearCreateStatus,
  selectMyPosts,
  selectMyPostsStatus,
  selectMyPostsError,
} from "../store/Slices/userNewsSlice";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../services/axiosConfig";
import { Eye, X, Upload, Image as ImageIcon, Video as VideoIcon, MapPin, Calendar, User, Mail, Phone, Trash2 } from "lucide-react";

const IMAGE_BASE_URL = (import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads").replace(/\/+$/, "");
const buildImageUrl = (val) => (!val ? `${IMAGE_BASE_URL}/category-placeholder.png` : /^https?:\/\//i.test(val) ? val : `${IMAGE_BASE_URL}/${String(val).replace(/^\/+/, "")}`);

const buildMediaUrl = (val) =>
  !val
    ? ""
    : /^https?:\/\//i.test(val)
    ? val
    : `${IMAGE_BASE_URL}/${String(val).replace(/^\/+/, "")}`;

const formatDate = (iso) => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleString("hi-IN", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
};

const getName = (val) => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") return val.name ?? val._id ?? "";
  return String(val);
};

export default function UserPosts() {
  const { darkMode } = useContext(ThemeContext);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const news = useSelector(selectUserNews) || [];
  const newsStatus = useSelector(selectUserNewsStatus);
  const newsError = useSelector(selectUserNewsError);
  const createStatus = useSelector(selectCreateNewsStatus);
  const createError = useSelector(selectCreateNewsError);

  const myPosts = useSelector(selectMyPosts) || [];
  const myPostsStatus = useSelector(selectMyPostsStatus);
  const myPostsError = useSelector(selectMyPostsError);

  const [form, setForm] = useState({
    title: "",
    description: "",
    state: "",
    city: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);

  const [statesList, setStatesList] = useState([]);
  const [statesLoading, setStatesLoading] = useState(false);
  const [statesError, setStatesError] = useState(null);
  
  const [citiesList, setCitiesList] = useState([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [citiesError, setCitiesError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    const fetchStates = async () => {
      setStatesLoading(true);
      setStatesError(null);
      try {
        const res = await axiosInstance.get("/states");
        const payload = res.data || {};
        const data = payload.data ?? payload;
        let list = [];
        if (Array.isArray(data)) {
          list = data;
        } else if (Array.isArray(data?.states)) {
          list = data.states;
        } else if (Array.isArray(payload?.states)) {
          list = payload.states;
        } else {
          list = Array.isArray(res.data?.states) ? res.data.states : [];
        }
        setStatesList(list);
      } catch (err) {
        setStatesError(err.response?.data?.message || err.message || "Failed to load states");
      } finally {
        setStatesLoading(false);
      }
    };
    fetchStates();
  }, []);

  const fetchCitiesForState = async (stateId) => {
    if (!stateId) {
      setCitiesList([]);
      return;
    }
    setCitiesLoading(true);
    setCitiesError(null);
    try {
      const res = await axiosInstance.get(`/cities/state/${stateId}`);
      const payload = res.data || {};
      const data = payload.data ?? payload;
      let list = [];
      if (Array.isArray(data)) {
        list = data;
      } else if (Array.isArray(data?.cities)) {
        list = data.cities;
      } else if (Array.isArray(payload?.cities)) {
        list = payload.cities;
      } else if (Array.isArray(res.data?.data?.cities)) {
        list = res.data.data.cities;
      } else {
        list = [];
      }
      setCitiesList(list);
    } catch (err) {
      setCitiesError(err.response?.data?.message || err.message || "Failed to load cities");
      setCitiesList([]);
    } finally {
      setCitiesLoading(false);
    }
  };

  useEffect(() => {
    dispatch(fetchMyNews({ page: 1, limit: 50 }));
  }, [dispatch]);

  useEffect(() => {
    if (createStatus === "succeeded") {
      toast.success("समाचार सफलतापूर्वक बनाया गया।");
      setForm({ title: "", description: "", state: "", city: "" });
      setImageFile(null);
      setVideoFile(null);
      setImagePreview(null);
      setVideoPreview(null);
      dispatch(fetchMyNews({ page: 1, limit: 50 }));
      dispatch(clearCreateStatus());
    } else if (createStatus === "failed") {
      toast.error(createError || "समाचार बनाते समय त्रुटि हुई।");
      dispatch(clearCreateStatus());
    }
  }, [createStatus, createError, dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  };

  const handleStateSelect = (e) => {
    const stateId = e.target.value;
    setForm((s) => ({ ...s, state: stateId, city: "" }));
    fetchCitiesForState(stateId);
  };

  const handleFileChange = (setter, previewSetter, type) => (e) => {
    const f = e.target.files?.[0] || null;
    setter(f);
    
    if (f && previewSetter) {
      const reader = new FileReader();
      reader.onloadend = () => {
        previewSetter(reader.result);
      };
      reader.readAsDataURL(f);
    } else if (previewSetter) {
      previewSetter(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      toast.error("शीर्षक और विवरण आवश्यक हैं।");
      return;
    }
    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("description", form.description);
    fd.append("state", form.state);
    fd.append("city", form.city);
    if (imageFile) fd.append("image", imageFile);
    if (videoFile) fd.append("video", videoFile);

    dispatch(createUserNews(fd));
  };

  const openModal = (post) => {
    setSelectedPost(post);
    setModalOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedPost(null);
    document.body.style.overflow = "";
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && modalOpen) closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  const clearForm = () => {
    setForm({ title: "", description: "", state: "", city: "" });
    setImageFile(null);
    setVideoFile(null);
    setImagePreview(null);
    setVideoPreview(null);
  };

  return (
    <div className={`${darkMode ? "bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 text-white" : "bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900"} min-h-screen py-8`}>
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header Section */}
        <div className="mb-8 flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-md font-medium transition ${
              darkMode ? "bg-zinc-800/60 hover:bg-zinc-800 text-white" : "bg-white/80 hover:bg-gray-100 text-gray-800"
            }`}
            aria-label="Go back"
          >
            ← वापस
          </button>
          <h1 className={`text-4xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}>
            नई समाचार पोस्ट बनाएं
          </h1>
          <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
            अपनी खबर साझा करें और लोगों तक पहुंचें
          </p>
        </div>

        {/* Create Form Card */}
        <div className={`rounded-2xl shadow-xl mb-12 overflow-hidden ${darkMode ? "bg-zinc-800/50 backdrop-blur-sm border border-zinc-700" : "bg-white border border-gray-200"}`}>
          <div className={`px-6 py-4 border-b ${darkMode ? "border-zinc-700 bg-zinc-800/70" : "border-gray-200 bg-gray-50"}`}>
            <h2 className="text-xl font-semibold">समाचार विवरण</h2>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Title Input */}
            <div>
              <label className="block text-sm font-semibold mb-2">शीर्षक *</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="अपनी खबर का शीर्षक दर्ज करें"
                className={`w-full px-4 py-3 rounded-lg border-2 transition-all focus:outline-none focus:ring-2 ${
                  darkMode 
                    ? "bg-zinc-900 border-zinc-700 focus:border-[#FF0009] focus:ring-red-500/20 text-white" 
                    : "bg-white border-gray-300 focus:border-[#FF0009] focus:ring-red-500/20"
                }`}
              />
            </div>

            {/* Description Textarea */}
            <div>
              <label className="block text-sm font-semibold mb-2">विवरण *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                placeholder="खबर का पूरा विवरण लिखें..."
                className={`w-full px-4 py-3 rounded-lg border-2 transition-all focus:outline-none focus:ring-2 resize-none ${
                  darkMode 
                    ? "bg-zinc-900 border-zinc-700 focus:border-[#FF0009] focus:ring-red-500/20 text-white" 
                    : "bg-white border-gray-300 focus:border-[#FF0009] focus:ring-red-500/20"
                }`}
              />
            </div>

            {/* State and City Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold mb-2">राज्य (State)</label>
                {statesLoading ? (
                  <div className={`px-4 py-3 rounded-lg ${darkMode ? "bg-zinc-900" : "bg-gray-100"} text-sm animate-pulse`}>
                    लोड हो रहा है...
                  </div>
                ) : statesError ? (
                  <div className="text-red-500 text-sm px-2">{statesError}</div>
                ) : (
                  <select
                    name="state"
                    value={form.state}
                    onChange={handleStateSelect}
                    className={`w-full px-4 py-3 rounded-lg border-2 transition-all focus:outline-none focus:ring-2 ${
                      darkMode 
                        ? "bg-zinc-900 border-zinc-700 focus:border-[#FF0009] focus:ring-red-500/20 text-white" 
                        : "bg-white border-gray-300 focus:border-[#FF0009] focus:ring-red-500/20"
                    }`}
                  >
                    <option value="">एक राज्य चुनें</option>
                    {statesList.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">शहर (City)</label>
                {citiesLoading ? (
                  <div className={`px-4 py-3 rounded-lg ${darkMode ? "bg-zinc-900" : "bg-gray-100"} text-sm animate-pulse`}>
                    लोड हो रहा है...
                  </div>
                ) : citiesError ? (
                  <div className="text-red-500 text-sm px-2">{citiesError}</div>
                ) : (
                  <select
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    disabled={!form.state}
                    className={`w-full px-4 py-3 rounded-lg border-2 transition-all focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                      darkMode 
                        ? "bg-zinc-900 border-zinc-700 focus:border-[#FF0009] focus:ring-red-500/20 text-white" 
                        : "bg-white border-gray-300 focus:border-[#FF0009] focus:ring-red-500/20"
                    }`}
                  >
                    <option value="">एक शहर चुनें</option>
                    {citiesList.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* File Upload Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  <ImageIcon className="inline w-4 h-4 mr-1" />
                  कवर इमेज (optional)
                </label>
                <div className={`relative border-2 border-dashed rounded-lg p-4 transition-all hover:border-[#FF0009] ${
                  darkMode ? "border-zinc-700 bg-zinc-900/50" : "border-gray-300 bg-gray-50"
                }`}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange(setImageFile, setImagePreview, 'image')}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {imagePreview ? (
                    <div className="relative">
                      <img src={imagePreview} alt="Preview" className="w-full h-40 object-cover rounded" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setImageFile(null);
                          setImagePreview(null);
                        }}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Upload className={`mx-auto w-8 h-8 mb-2 ${darkMode ? "text-gray-500" : "text-gray-400"}`} />
                      <p className="text-sm text-gray-500">क्लिक करके इमेज अपलोड करें</p>
                    </div>
                  )}
                </div>
                {imageFile && !imagePreview && <p className="text-sm mt-2 text-gray-500">{imageFile.name}</p>}
              </div>

              {/* Video Upload */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  <VideoIcon className="inline w-4 h-4 mr-1" />
                  वीडियो (optional)
                </label>
                <div className={`relative border-2 border-dashed rounded-lg p-4 transition-all hover:border-[#FF0009] ${
                  darkMode ? "border-zinc-700 bg-zinc-900/50" : "border-gray-300 bg-gray-50"
                }`}>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleFileChange(setVideoFile, setVideoPreview, 'video')}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {videoPreview ? (
                    <div className="relative">
                      <video src={videoPreview} className="w-full h-40 object-cover rounded" controls />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVideoFile(null);
                          setVideoPreview(null);
                        }}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Upload className={`mx-auto w-8 h-8 mb-2 ${darkMode ? "text-gray-500" : "text-gray-400"}`} />
                      <p className="text-sm text-gray-500">क्लिक करके वीडियो अपलोड करें</p>
                    </div>
                  )}
                </div>
                {videoFile && !videoPreview && <p className="text-sm mt-2 text-gray-500">{videoFile.name}</p>}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                type="submit"
                disabled={createStatus === "loading"}
                className="px-8 py-3 bg-gradient-to-r from-[#FF0009] to-[#e95156] text-white font-semibold rounded-lg shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed transition-all hover:scale-105"
              >
                {createStatus === "loading" ? "सबमिट कर रहा..." : "सबमिट करें"}
              </button>
              <button
                type="button"
                onClick={clearForm}
                className={`px-6 py-3 rounded-lg font-medium transition-all hover:scale-105 ${
                  darkMode 
                    ? "bg-zinc-700 hover:bg-zinc-600 text-white" 
                    : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                }`}
              >
                साफ़ करें
              </button>
              {createStatus === "failed" && (
                <div className="text-red-500 text-sm">{createError}</div>
              )}
            </div>
          </form>
        </div>

        {/* Posts List Section */}
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-6">मेरे समाचार</h2>
          
          {myPostsStatus === "loading" && (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF0009]"></div>
            </div>
          )}
          
          {myPostsStatus === "failed" && (
            <div className={`p-6 rounded-lg ${darkMode ? "bg-red-900/20 text-red-400" : "bg-red-50 text-red-600"}`}>
              {myPostsError}
            </div>
          )}
          
          {myPostsStatus !== "loading" && myPosts.length === 0 && (
            <div className={`text-center py-12 rounded-lg ${darkMode ? "bg-zinc-800/50" : "bg-gray-50"}`}>
              <p className="text-gray-500 text-lg">कोई समाचार नहीं मिला।</p>
            </div>
          )}

          <div className="grid gap-6">
            {myPosts.map((n) => (
              <div
                key={n._id || n.slug}
                className={`rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden group ${
                  darkMode ? "bg-zinc-800/50 border border-zinc-700" : "bg-white border border-gray-200"
                }`}
              >
                <div className="flex flex-col md:flex-row">
                  {/* Image Section */}
                  <Link
                    to={`/article/${n.slug || n._id}`}
                    className="md:w-72 h-48 md:h-auto flex-shrink-0 overflow-hidden"
                  >
                    <img
                      src={buildImageUrl(n.image)}
                      alt={n.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </Link>

                  {/* Content Section */}
                  <div className="flex-1 p-6">
                    <Link to={`/article/${n.slug || n._id}`}>
                      <h3 className="text-xl font-bold mb-3 hover:text-[#FF0009] transition-colors line-clamp-2">
                        {n.title}
                      </h3>
                    </Link>

                    <div className={`flex flex-wrap gap-3 text-sm mb-3 ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                      {n.state && (
                        <span className="flex items-center gap-1">
                          <MapPin size={14} />
                          {getName(n.state)}
                        </span>
                      )}
                      {n.city && (
                        <span className="flex items-center gap-1">
                          • {getName(n.city)}
                        </span>
                      )}
                      {n.createdAt && (
                        <span className="flex items-center gap-1">
                          <Calendar size={14} />
                          {formatDate(n.createdAt)}
                        </span>
                      )}
                    </div>

                    <p className={`text-sm line-clamp-3 mb-4 ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
                      {n.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                        n.status === "approved" 
                          ? "bg-green-500/20 text-green-400"
                          : n.status === "pending"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : "bg-gray-500/20 text-gray-400"
                      }`}>
                        {n.status || "pending"}
                      </span>

                      <button
                        onClick={() => openModal(n)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all hover:scale-105 ${
                          darkMode 
                            ? "bg-zinc-700 hover:bg-zinc-600 text-white" 
                            : "bg-gray-100 hover:bg-gray-200 text-gray-800"
                        }`}
                      >
                        <Eye size={16} />
                        विवरण देखें
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Details Modal */}
        {modalOpen && selectedPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModal} />
            
            <div
              className={`relative max-w-4xl w-full rounded-2xl shadow-2xl overflow-auto ${
                darkMode ? "bg-zinc-900 text-white" : "bg-white text-gray-900"
              }`}
              style={{ maxHeight: "90vh" }}
            >
              {/* Modal Header */}
              <div className={`sticky top-0 z-10 px-6 py-4 border-b backdrop-blur-sm ${
                darkMode ? "border-zinc-700 bg-zinc-900/95" : "border-gray-200 bg-white/95"
              }`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">{selectedPost.title}</h2>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      selectedPost.status === "approved" 
                        ? "bg-green-500/20 text-green-400"
                        : selectedPost.status === "pending"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-gray-500/20 text-gray-400"
                    }`}>
                      {selectedPost.status || "pending"}
                    </span>
                  </div>
                  <button
                    onClick={closeModal}
                    className={`p-2 rounded-lg transition-colors ${
                      darkMode ? "hover:bg-zinc-800" : "hover:bg-gray-100"
                    }`}
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* User Info */}
                {selectedPost.user && (
                  <div className={`p-4 rounded-lg ${darkMode ? "bg-zinc-800" : "bg-gray-50"}`}>
                    <h3 className="font-semibold mb-3 text-lg">लेखक की जानकारी</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <User size={16} className="text-[#FF0009]" />
                        <span>{selectedPost.user.fullName || getName(selectedPost.user)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone size={16} className="text-[#FF0009]" />
                        <span>{selectedPost.user.phone || "—"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail size={16} className="text-[#FF0009]" />
                        <span>{selectedPost.user.email || "—"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-[#FF0009]" />
                        <span>{formatDate(selectedPost.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Image */}
                {selectedPost.image && (
                  <div>
                    <h3 className="font-semibold mb-2">कवर इमेज</h3>
                    <img
                      src={buildImageUrl(selectedPost.image)}
                      alt={selectedPost.title}
                      className="w-full rounded-lg shadow-lg"
                    />
                  </div>
                )}

                {/* Description */}
                <div>
                  <h3 className="font-semibold mb-2">विवरण</h3>
                  <p className={`whitespace-pre-wrap text-sm leading-relaxed ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                    {selectedPost.description || "—"}
                  </p>
                </div>

                {/* Location Info */}
                <div className={`p-4 rounded-lg ${darkMode ? "bg-zinc-800" : "bg-gray-50"}`}>
                  <h3 className="font-semibold mb-3">स्थान</h3>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div>
                      <span className="font-medium">राज्य:</span> {getName(selectedPost.state) || "—"}
                    </div>
                    <div>
                      <span className="font-medium">शहर:</span> {getName(selectedPost.city) || "—"}
                    </div>
                  </div>
                </div>

                {/* Video */}
                {selectedPost.video && (
                  <div>
                    <h3 className="font-semibold mb-2">वीडियो</h3>
                    <video controls className="w-full rounded-lg shadow-lg bg-black">
                      <source src={buildMediaUrl(selectedPost.video)} />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                )}

                {/* Technical Details */}
                <details className={`p-4 rounded-lg cursor-pointer ${darkMode ? "bg-zinc-800" : "bg-gray-50"}`}>
                  <summary className="font-semibold">तकनीकी जानकारी</summary>
                  <div className="mt-3 space-y-2 text-sm">
                    <div><span className="font-medium">Post ID:</span> {selectedPost._id}</div>
                    <div><span className="font-medium">Slug:</span> {selectedPost.slug || "—"}</div>
                    {selectedPost.updatedAt && (
                      <div><span className="font-medium">अपडेट किया गया:</span> {formatDate(selectedPost.updatedAt)}</div>
                    )}
                    {selectedPost.__v !== undefined && (
                      <div><span className="font-medium">Version:</span> {selectedPost.__v}</div>
                    )}
                  </div>
                </details>

                {/* Raw JSON */}
                {/* <details className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                  <summary className="cursor-pointer font-medium mb-2">पूरा डेटा (Raw JSON)</summary>
                  <pre className={`whitespace-pre-wrap p-4 rounded-lg overflow-x-auto ${darkMode ? "bg-zinc-950" : "bg-gray-100"}`}>
                    {JSON.stringify(selectedPost, null, 2)}
                  </pre>
                </details> */}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}