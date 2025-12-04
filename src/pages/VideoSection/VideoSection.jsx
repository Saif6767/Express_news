import React, { useState, useEffect, useContext, useRef, useCallback } from "react";
import { isPublishedArticle } from "../../utils/articleUtils";
import Navbar from "../../components/Navbar";
import Banner from "../../components/Banner";
import { ThemeContext } from "../../components/ThemeContext";
import { FaArrowLeft, FaChevronUp, FaChevronDown, FaFacebook, FaTwitter, FaLink } from "react-icons/fa";
import { VscDebugStart } from "react-icons/vsc";
import { Link, useNavigate } from "react-router-dom";
import { FaXTwitter } from "react-icons/fa6";

const IMAGE_URL = (
  import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads"
).replace(/\/+$/, "");
const baseURL = import.meta.env.VITE_BASE_URL || "https://nexnews.nexprism.in";

const getTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;

  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} दिन पहले`;
  if (hours > 0) return `${hours} घंटे पहले`;
  if (minutes > 0) return `${minutes} मिनट पहले`;
  return "अभी अभी";
};

const VideoCard = ({ video, onVideoSelect }) => {
  const { darkMode } = useContext(ThemeContext);
  const titleColor = darkMode ? "text-white" : "text-black";
  const descColor = darkMode ? "text-gray-200" : "text-gray-700";
  const borderColor = darkMode ? "border-gray-700" : "border-gray-300";

  const imgSrc = video?.thumbnailImage
    ? `${IMAGE_URL}/${video.thumbnailImage}`
    : /\.(png|jpe?g|gif|webp|svg|bmp|avif)(\?.*)?$/i.test(
        video?.videoImage || ""
      )
    ? `${IMAGE_URL}/${video.videoImage}`
    : undefined;

  return (
    <div
      className={`relative rounded-sm shadow-md overflow-hidden border w-full ${borderColor} cursor-pointer group`}
      onClick={onVideoSelect}
    >
      <div className="w-full h-64 md:h-80 lg:h-96 overflow-hidden relative">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={video?.title || "thumbnail"}
            className="w-full h-full object-cover rounded-t-md transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full rounded-t-md bg-gray-200 dark:bg-zinc-800 flex items-center justify-center">
            <VscDebugStart className="text-white text-4xl opacity-60" />
          </div>
        )}

        <div className="absolute inset-0 bg-black/40 hover:bg-black/20 transition-all flex items-center justify-center">
          <div className="h-12 w-12 flex justify-center items-center rounded-full bg-black/70">
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="white"
              className="drop-shadow-lg"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full p-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent">
        <h3 className={`text-base font-semibold text-white mb-1 ${titleColor}`}>
          {video.title}{" "}
        </h3>
        <p className={`text-xs mt-1 text-white ${descColor}`}>
          ⏱ {getTimeAgo(video.createdAt)}
        </p>
      </div>
    </div>
  );
};

const VideoSection = () => {
  const navigate = useNavigate();
  const { darkMode } = useContext(ThemeContext);
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [autoOpened, setAutoOpened] = useState(false);

  // Video control states
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Swipe animation states
  const [touchStart, setTouchStart] = useState(null);
  const [touchMove, setTouchMove] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const minSwipeDistance = 80;
  const containerRef = useRef(null);

  const mobileVideoRef = useRef(null);
  const desktopVideoRef = useRef(null);

  const shareVideo = (e, platform) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const videoTitle = selectedVideo?.title || "Video";
    const shareUrl = window.location.origin + (selectedVideo?._id ? `/video/${selectedVideo._id}` : window.location.pathname);

    if (navigator.share) {
      navigator
        .share({ title: videoTitle, url: shareUrl })
        .catch(() => {});
      return;
    }

    if (platform === "facebook") {
      const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
      window.open(fb, "fbshare", "width=640,height=480");
      return;
    }
    if (platform === "twitter") {
      const tw = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(videoTitle)}`;
      window.open(tw, "twshare", "width=640,height=420");
      return;
    }
    if (platform === "copy") {
      try {
        navigator.clipboard.writeText(shareUrl);
        alert("लिंक क्लिपबोर्ड में कॉपी हो गया");
      } catch {
        window.prompt("कृपया इस लिंक को कॉपी करें:", shareUrl);
      }
    }
  };

  const togglePlayPause = () => {
    const video = document.getElementById('mobile-video');
    if (video) {
      if (isPlaying) {
        video.pause();
        setIsPlaying(false);
      } else {
        video.play().catch(err => console.log('Play error:', err));
        setIsPlaying(true);
      }
    }
  };

  const handleTimeUpdate = (e) => {
    const video = e.target;
    setCurrentTime(video.currentTime);
  };

  const handleLoadedMetadata = (e) => {
    const video = e.target;
    setDuration(video.duration);
  };

  const handleSeek = (e) => {
    const video = document.getElementById('mobile-video');
    const newTime = (e.target.value / 100) * duration;
    if (video) {
      video.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const toggleMute = () => {
    const video = document.getElementById('mobile-video');
    if (video) {
      video.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const changePlaybackRate = () => {
    const video = document.getElementById('mobile-video');
    const rates = [0.5, 0.75, 1, 1.25, 1.5, 2];
    const currentIndex = rates.indexOf(playbackRate);
    const nextRate = rates[(currentIndex + 1) % rates.length];
    if (video) {
      video.playbackRate = nextRate;
      setPlaybackRate(nextRate);
    }
  };

  const skipBackward = () => {
    const video = document.getElementById('mobile-video');
    if (video) {
      video.currentTime = Math.max(0, video.currentTime - 10);
    }
  };

  const skipForward = () => {
    const video = document.getElementById('mobile-video');
    if (video) {
      video.currentTime = Math.min(duration, video.currentTime + 10);
    }
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const bgClass = darkMode ? "bg-zinc-900 text-white" : "bg-white text-black";

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const BASE_URL =
          import.meta.env.VITE_API_BASE_URL || "https://nexnews.nexprism.in";
        const res = await fetch(`${BASE_URL}/shorts`);
        if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
        const data = await res.json();
        const returned = data?.data?.shorts || [];
        try {
          setVideos(returned.filter((v) => isPublishedArticle(v)));
        } catch (e) {
          setVideos(
            returned.filter(
              (v) =>
                v &&
                (v.status === true ||
                  v.isPublished === true ||
                  (v.status &&
                    typeof v.status === "string" &&
                    v.status.toLowerCase() === "published"))
            )
          );
        }
      } catch (error) {
        // console.error("❌ Error fetching shorts:", error);
      }
    };
    fetchVideos();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const isMobile = window.matchMedia && window.matchMedia("(max-width: 767px)").matches;
      if (isMobile && videos.length > 0 && !selectedVideo && !autoOpened) {
        setSelectedVideo(videos[0]);
        setSelectedIndex(0);
        setAutoOpened(true);
      }
    } catch (err) {}
  }, [videos, selectedVideo, autoOpened]);

  const handleVideoSelect = (video, index) => {
    setSelectedVideo(video);
    setSelectedIndex(index);
  };

  const closeVideoDetail = () => {
    setAutoOpened(true);
    setSelectedVideo(null);
    setSelectedIndex(null);

    try {
      const isMobile =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(max-width: 767px)").matches;
      if (isMobile) {
        navigate("/videos");
      }
    } catch (err) {}
  };

  const showNextVideo = () => {
    if (selectedIndex < videos.length - 1) {
      setIsTransitioning(true);
      setTimeout(() => {
        const nextIndex = selectedIndex + 1;
        setSelectedVideo(videos[nextIndex]);
        setSelectedIndex(nextIndex);
        setCurrentTime(0);
        setIsPlaying(false);
        setIsTransitioning(false);
        setTouchMove(0);
      }, 300);
    }
  };

  const showPrevVideo = () => {
    if (selectedIndex > 0) {
      setIsTransitioning(true);
      setTimeout(() => {
        const prevIndex = selectedIndex - 1;
        setSelectedVideo(videos[prevIndex]);
        setSelectedIndex(prevIndex);
        setCurrentTime(0);
        setIsPlaying(false);
        setIsTransitioning(false);
        setTouchMove(0);
      }, 300);
    }
  };

  // Enhanced touch handlers with smooth animation
  const onTouchStart = (e) => {
    if (isTransitioning) return;
    setTouchStart(e.targetTouches[0].clientY);
    setTouchMove(0);
  };

  const onTouchMove = (e) => {
    if (!touchStart || isTransitioning) return;
    
    const currentTouch = e.targetTouches[0].clientY;
    const diff = currentTouch - touchStart;
    
    // Add resistance at boundaries
    if ((selectedIndex === 0 && diff > 0) || 
        (selectedIndex === videos.length - 1 && diff < 0)) {
      setTouchMove(diff * 0.3); // Reduced movement at boundaries
    } else {
      setTouchMove(diff);
    }
  };

  const onTouchEnd = () => {
    if (!touchStart || isTransitioning) {
      setTouchMove(0);
      setTouchStart(null);
      return;
    }
    
    const distance = -touchMove;
    
    if (Math.abs(distance) > minSwipeDistance) {
      if (distance > 0 && selectedIndex < videos.length - 1) {
        // Swipe up = next video
        showNextVideo();
      } else if (distance < 0 && selectedIndex > 0) {
        // Swipe down = previous video
        showPrevVideo();
      } else {
        // Reset position if can't navigate
        setTouchMove(0);
      }
    } else {
      // Reset if swipe was too short
      setTouchMove(0);
    }
    
    setTouchStart(null);
  };

  return (
    <div className={`flex flex-col min-h-screen ${bgClass}`}>
      <Navbar />
      <div className="hidden md:block">
        <Banner />
      </div>

      <div className="container max-w-5xl mx-auto px-4 py-6">
        {videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className={`max-w-md w-full mx-auto p-8 rounded-lg ${darkMode ? "bg-zinc-800" : "bg-gray-100"}`}>
              <div className={`w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center ${darkMode ? "bg-zinc-700" : "bg-gray-200"}`}>
                <svg 
                  className={`w-10 h-10 ${darkMode ? "text-gray-400" : "text-gray-500"}`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" 
                  />
                </svg>
              </div>
              <h3 className={`text-2xl font-bold mb-3 ${darkMode ? "text-white" : "text-gray-900"}`}>
                कोई वीडियो उपलब्ध नहीं है
              </h3>
              <p className={`text-base ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                अभी कोई वीडियो उपलब्ध नहीं है। कृपया बाद में फिर से जांचें।
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop & Tablet Grid */}
            <div className="hidden md:grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {videos.map((video, index) => (
                <VideoCard
                  key={video._id}
                  video={video}
                  onVideoSelect={() => handleVideoSelect(video, index)}
                />
              ))}
            </div>
          </>
        )}

        {/* Mobile Reels Style Scroll */}
        <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 md:hidden">
        {/* <div className="md:hidden h-[85vh] overflow-y-scroll snap-y snap-mandatory space-y-6"> */}
          {videos.map((video, index) => (
            <div
              key={video._id}
              className="snap-start h-[200px] relative flex items-center justify-center"
              onClick={() => handleVideoSelect(video, index)}
            >
              <video
                src={`${IMAGE_URL}/${video.videoImage}`}
                poster={`${IMAGE_URL}/${video.thumbnailImage}`}
                className="w-full h-full object-cover rounded-md"
                // controls
              />

              <button
                type="button"
                aria-label="Open video"
                onClick={(e) => {
                  e.stopPropagation();
                  handleVideoSelect(video, index);
                }}
                className="absolute inset-0 z-20 bg-transparent"
              />

              <div className="absolute bottom-0 text-white bg-black/50 p-3 rounded-md w-[100%]">
              {/* <div className="absolute bottom-8 left-4 text-white bg-black/50 p-3 rounded-md w-[90%]"> */}
                <h3 className="text-md font-semibold">{video.title}</h3>
                {/* <p className="text-sm">{video.description}</p> */}
              </div>
            </div>
          ))}
        </div>

        {/* Modal - With Smooth Swipe Animation */}
        {selectedVideo && (
          <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
            {/* Mobile View with Animated Swipe */}
            <div 
              ref={containerRef}
              className="md:hidden relative w-full h-full overflow-hidden"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              style={{
                transform: `translateY(${touchMove}px)`,
                transition: touchStart ? 'none' : 'transform 0.3s ease-out'
              }}
            >
              {/* Top Bar with Logo and Button */}
              <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-gradient-to-b from-black/70 to-transparent">
                <button
                  onClick={closeVideoDetail}
                  className="text-white p-2"
                >
                  <FaArrowLeft size={20} />
                </button>
                <div className="flex items-center gap-2">
                  <Link to="/" className="flex items-center gap-2">
                    <img src="/lion-logo.png" alt="logo" className="h-10 w-10" />
                  </Link>
                  <span className="text-white font-bold text-lg"></span>
                </div>
              </div>

              {/* Video Player */}
              <div className="w-full h-full relative">
                {/\.(png|jpe?g|gif|webp|svg|bmp|avif)(\?.*)?$/i.test(selectedVideo.videoImage) ? (
                  <img
                    src={`${IMAGE_URL}/${selectedVideo.videoImage}`}
                    alt={selectedVideo.title || "image"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <video
                      id="mobile-video"
                      key={selectedVideo._id}
                      src={
                        selectedVideo.videoImage.includes("uploads")
                          ? `${baseURL}/${selectedVideo.videoImage}`
                          : `${IMAGE_URL}/${selectedVideo.videoImage}`
                      }
                      poster={
                        selectedVideo.thumbnailImage
                          ? `${IMAGE_URL}/${selectedVideo.thumbnailImage}`
                          : undefined
                      }
                      autoPlay
                      className="w-full h-full object-cover"
                      onTimeUpdate={handleTimeUpdate}
                      onLoadedMetadata={handleLoadedMetadata}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    />
                    
                    {/* Custom Video Controls at Bottom */}
                    <div className="absolute bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-black/80 to-transparent pb-2 pt-8">
                      {/* Timeline */}
                      <div className="px-4 mb-2">
                        <div className="flex items-center justify-between text-white text-xs mb-1">
                          <span>{formatTime(currentTime)}</span>
                          <span>{formatTime(duration)}</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={duration ? (currentTime / duration) * 100 : 0}
                          onChange={handleSeek}
                          className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-[#FF0009]"
                        />
                      </div>
                      
                      {/* Control Buttons */}
                      <div className="flex items-center justify-between px-8">
                        <button onClick={changePlaybackRate} className="text-white text-sm mb">
                          <div className="flex items-center gap-1">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
                              <path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                            </svg>
                            <span>{playbackRate}x</span>
                          </div>
                        </button>
                        
                        <div className="flex items-center gap-6">
                          <button onClick={skipBackward} className="text-white">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                              <path d="M11.99 5V1l-5 5 5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6h-2c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
                            </svg>
                          </button>
                          
                          <button onClick={togglePlayPause} className="text-white">
                            {isPlaying ? (
                              <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
                                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                              </svg>
                            ) : (
                              <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
                                <path d="M8 5v14l11-7z"/>
                              </svg>
                            )}
                          </button>
                          
                          <button onClick={skipForward} className="text-white">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                              <path d="M12.01 19V23l5-5-5-5v4c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6h2c0-4.42-3.58-8-8-8s-8 3.58-8 8 3.58 8 8 8z"/>
                            </svg>
                          </button>
                        </div>
                        
                        <button onClick={toggleMute} className="text-white">
                          {isMuted || volume === 0 ? (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                              <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                            </svg>
                          ) : (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Mobile overlay share buttons */}
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 z-50 flex flex-col gap-3 md:hidden">
                <button
                  onClick={(e) => shareVideo(e, "facebook")}
                  className="bg-blue-600 text-white p-2 rounded-full shadow-lg"
                  aria-label="Share on Facebook"
                >
                  <FaFacebook />
                </button>
                <button
                  onClick={(e) => shareVideo(e, "twitter")}
                  className="bg-sky-500 text-white p-2 rounded-full shadow-lg"
                  aria-label="Share on Twitter"
                >
                  <FaXTwitter />
                </button>
                <button
                  onClick={(e) => shareVideo(e, "copy")}
                  className="bg-gray-800 text-white p-2 rounded-full shadow-lg"
                  aria-label="Copy link"
                >
                  <FaLink />
                </button>
              </div>

              {/* Bottom Info Overlay */}
              <div className="absolute bottom-32 left-4 right-4 z-40">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-white text-md">{selectedVideo.title}</span>
                </div>
              </div>

              {/* Location Tag */}
              {selectedVideo.location && (
                <div className="absolute bottom-4 left-4 z-40">
                  <div className="bg-black/60 px-3 py-1 rounded-full flex items-center gap-1">
                    <span className="text-[#FF0009] text-xs">📍</span>
                    <span className="text-white text-xs">{selectedVideo.location}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Desktop View */}
            <div className="hidden md:flex relative w-full h-full items-center justify-center">
              {/* Close Button */}
              <button
                onClick={closeVideoDetail}
                className="absolute left-8 top-8 z-50 text-white p-3 bg-black/50 rounded-full hover:bg-black/70"
              >
                <FaArrowLeft size={20} />
              </button>

              {/* Video Container */}
              <div className="relative w-[400px] h-[700px] bg-black rounded-lg overflow-hidden">
                {/* Top Bar */}
                <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-gradient-to-b from-black/70 to-transparent">
                  <div className="flex items-center gap-2">
                    <Link to="/" className="flex items-center gap-2">
                      <img src="/lion-logo.png" alt="logo" className="h-10 w-10" />
                    </Link>
                    <span className="text-white font-semibold"></span>
                  </div>
                </div>

                {/* Social Share Buttons (Desktop) */}
                <div className="absolute right-3 bottom-30 hidden md:flex flex-col gap-2 items-center z-40">
                  <button
                    onClick={(e) => shareVideo(e, "facebook")}
                    className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 shadow-lg"
                    aria-label="Share on Facebook"
                  >
                    <FaFacebook size={18} />
                  </button>
                  <div className="text-white text-xs">फेसबुक</div>

                  <button
                    onClick={(e) => shareVideo(e, "twitter")}
                    className="bg-blue-400 text-white p-3 rounded-full hover:bg-blue-500 shadow-lg"
                    aria-label="Share on Twitter"
                  >
                    <FaXTwitter size={18} />
                  </button>
                  <div className="text-white text-xs">ट्विटर</div>

                  <button
                    onClick={(e) => shareVideo(e, "copy")}
                    className="bg-gray-700 text-white p-3 rounded-full hover:bg-gray-600 shadow-lg"
                    aria-label="Copy link"
                  >
                    <FaLink size={18} />
                  </button>
                  <div className="text-white text-xs">कॉपी लिंक</div>
                </div>

                {/* Video */}
                <div className="w-full h-full">
                  {/\.(png|jpe?g|gif|webp|svg|bmp|avif)(\?.*)?$/i.test(selectedVideo.videoImage) ? (
                    <img
                      src={`${IMAGE_URL}/${selectedVideo.videoImage}`}
                      alt={selectedVideo.title || "image"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      key={selectedVideo._id}
                      src={
                        selectedVideo.videoImage.includes("uploads")
                          ? `${baseURL}/${selectedVideo.videoImage}`
                          : `${IMAGE_URL}/${selectedVideo.videoImage}`
                      }
                      poster={
                        selectedVideo.thumbnailImage
                          ? `${IMAGE_URL}/${selectedVideo.thumbnailImage}`
                          : undefined
                      }
                      controls
                      autoPlay
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* Bottom Overlay with Dynamic Title */}
                <div className="absolute bottom-20 left-4 right-4 z-40">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-white text-sm">{selectedVideo.title}</span>
                  </div>
                </div>

                {/* Location Tag */}
                {selectedVideo.location && (
                  <div className="absolute bottom-4 left-4 z-40">
                    <div className="bg-black/60 px-3 py-1 rounded-full flex items-center gap-1">
                      <span className="text-[#FF0009] text-xs">📍</span>
                      <span className="text-white text-xs">{selectedVideo.location}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Side Navigation Buttons */}
              <div className="absolute right-8 top-1/2 transform -translate-y-1/2 flex flex-col gap-4">
                <button
                  onClick={showPrevVideo}
                  disabled={selectedIndex === 0}
                  className="bg-white text-black p-3 rounded-full hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaChevronUp size={20} />
                </button>
                <button
                  onClick={showNextVideo}
                  disabled={selectedIndex === videos.length - 1}
                  className="bg-white text-black p-3 rounded-full hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaChevronDown size={20} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoSection;