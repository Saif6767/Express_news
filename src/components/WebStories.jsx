import React, { useState, useEffect, useRef, useContext } from "react";
import {
  ChevronLeft,
  ChevronRight,
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Share2,
} from "lucide-react";
import { ThemeContext } from "./ThemeContext";
import axiosInstance from "../services/axiosConfig";

const Image_BaseUrl = import.meta.env.VITE_IMAGE_URL;

const WebStories = () => {
  const { darkMode } = useContext(ThemeContext);
  const [stories, setStories] = useState([]);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showViewer, setShowViewer] = useState(false);

  const videoRef = useRef(null);
  const progressIntervalRef = useRef(null);
  const timeoutRef = useRef(null);

  // Persist progress per story-media so we can resume later.
  // Key: `${storyIndex}-${mediaIndex}` -> percent 0..100
  const savedProgressRef = useRef({});

  // Fetch stories
  useEffect(() => {
    const fetchStories = async () => {
      try {
        const response = await axiosInstance.get("/stories/active");
        const storiesData = response?.data?.data || [];

        // Process stories to normalize media array
        const processedStories = storiesData
          .map((story) => {
            const mediaItems = [];

            if (story.type === "image") {
              if (story.images && story.images.length > 0) {
                // Multiple images
                story.images.forEach((img) => {
                  mediaItems.push({
                    type: "image",
                    url: `${Image_BaseUrl}/${img.filename}`,
                    description: img.description || story.description,
                  });
                });
              } else if (story.image) {
                // Single image
                mediaItems.push({
                  type: "image",
                  url: `${Image_BaseUrl}/${story.image}`,
                  description: story.description,
                });
              }
            } else if (story.type === "video" && story.video) {
              mediaItems.push({
                type: "video",
                url: `${Image_BaseUrl}/${story.video}`,
                description: story.description,
              });
            }

            return {
              ...story,
              mediaItems,
            };
          })
          .filter((story) => story.mediaItems.length > 0);

        setStories(processedStories);
      } catch (error) {
        //console.error("Error fetching stories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStories();
  }, []);

  // Auto-progress logic
  useEffect(() => {
    if (!showViewer || !isPlaying) return;

    const currentStory = stories[currentStoryIndex];
    const currentMedia = currentStory?.mediaItems[currentMediaIndex];
    if (!currentMedia) return;

    const duration =
      currentMedia.type === "video"
        ? (videoRef.current?.duration || 15) * 1000
        : 5000; // 5s for images

    // restore saved progress for this media if any
    const key = `${currentStoryIndex}-${currentMediaIndex}`;
    const initialSavedPercent = Math.max(
      0,
      Math.min(100, savedProgressRef.current[key] ?? 0)
    );
    // ensure progress state starts at saved value
    setProgress(initialSavedPercent);
    // compute startTime so elapsed accounts for savedPercent
    const startTime = Date.now() - (initialSavedPercent / 100) * duration;

    progressIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      let progressPercent = (elapsed / duration) * 100;
      progressPercent = Math.max(0, Math.min(100, progressPercent));
      setProgress(progressPercent);
      // persist progress so resume works
      savedProgressRef.current[key] = progressPercent;

      if (elapsed >= duration) {
        nextMedia();
      }
    }, 50);

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [currentStoryIndex, currentMediaIndex, showViewer, isPlaying, stories]);

  const nextMedia = () => {
    const currentStory = stories[currentStoryIndex];

    if (currentMediaIndex < currentStory.mediaItems.length - 1) {
      setCurrentMediaIndex((prev) => prev + 1);
    } else if (currentStoryIndex < stories.length - 1) {
      setCurrentStoryIndex((prev) => prev + 1);
      setCurrentMediaIndex(0);
    } else {
      // End of all stories
      setShowViewer(false);
    }
    setProgress(0);
  };

  const prevMedia = () => {
    if (currentMediaIndex > 0) {
      setCurrentMediaIndex((prev) => prev - 1);
    } else if (currentStoryIndex > 0) {
      setCurrentStoryIndex((prev) => prev - 1);
      const prevStory = stories[currentStoryIndex - 1];
      setCurrentMediaIndex(prevStory.mediaItems.length - 1);
    }
    setProgress(0);
  };

  const openStoryViewer = (storyIndex) => {
    const key = `${storyIndex}-0`;
    const saved = Math.max(
      0,
      Math.min(100, savedProgressRef.current[key] ?? 0)
    );
    setCurrentStoryIndex(storyIndex);
    setCurrentMediaIndex(0);
    setShowViewer(true);
    setProgress(saved);
    setIsPlaying(true);
  };

  const closeViewer = () => {
    setShowViewer(false);
    setIsPlaying(false);
    setProgress(0);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
  };

  // Share current story using Web Share API with clipboard fallback
  const handleShare = async () => {
    const shareUrl = window.location.href;
    const title = currentStory?.title || "DB Story";

    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch (err) {
        // user cancelled or share failed; fallback to clipboard
        //console.warn("Web Share failed or cancelled", err);
      }
    }

    // Clipboard fallback
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        alert("लिंक क्लिपबोर्ड में कॉपी कर दी गई है");
      } else {
        // last resort: show prompt so user can manually copy
        try {
          prompt("कृपया इस लिंक को कॉपी करें:", shareUrl);
        } catch (err2) {
          //console.warn("Prompt fallback failed", err2);
        }
      }
    } catch (err) {
      //console.warn("Share fallback failed", err);
      try {
        prompt("कृपया इस लिंक को कॉपी करें:", shareUrl);
      } catch (err3) {
        //console.warn(err3);
      }
    }
  };

  // Format time for display
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 1) return "अभी";
    if (diffInHours < 24) return `${diffInHours} घंटे पहले`;
    return `${Math.floor(diffInHours / 24)} दिन पहले`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF0009]"></div>
      </div>
    );
  }

  const currentStory = stories[currentStoryIndex];
  const currentMedia = currentStory?.mediaItems[currentMediaIndex];

  return (
    <div>
      {/* Stories Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {stories.map((story, index) => (
          <div
            key={story._id}
            onClick={() => openStoryViewer(index)}
            className="relative cursor-pointer group"
          >
            {/* Story Thumbnail */}
            <div className="aspect-[9/16] rounded-lg overflow-hidden bg-gray-200 relative border-2 border-transparent group-hover:border-[#FF0009] transition-colors">
              {story.mediaItems[0]?.type === "video" ? (
                <div className="relative w-full h-full">
                  <video
                    src={story.mediaItems[0].url}
                    className="w-full h-full object-cover"
                    muted
                  />
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <Play className="w-8 h-8 text-white" fill="currentColor" />
                  </div>
                </div>
              ) : (
                <img
                  src={story.mediaItems[0]?.url}
                  alt={story.title}
                  className="w-full h-full object-cover"
                />
              )}

              {/* Multiple items indicator */}
              {story.mediaItems.length > 1 && (
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                  {story.mediaItems.length}
                </div>
              )}

              {/* Title overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                <h3 className="text-white text-sm font-medium truncate">
                  {story.title}
                </h3>
                <p className="text-white/80 text-xs truncate">
                  {formatTime(story.createdAt)}
                </p>
              </div>

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            </div>
          </div>
        ))}
      </div>

      {/* Story Viewer Modal */}
      {showViewer && currentStory && currentMedia && (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black z-50 flex items-center justify-center max-w-[400px] mx-auto">
            {/* Progress bars */}
            <div className="absolute top-4 left-4 right-4 z-20 flex gap-1">
              {currentStory.mediaItems.map((_, index) => (
                <div
                  key={index}
                  className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
                >
                  <div
                    className="h-full bg-white transition-all duration-100 ease-linear"
                    style={{
                      width:
                        index < currentMediaIndex
                          ? "100%"
                          : index === currentMediaIndex
                            ? `${progress}%`
                            : "0%",
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute top-6 left-4 right-4 z-20 flex items-center justify-between pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FF0009] flex items-center justify-center">
                  <span className="text-white font-bold text-sm">DB</span>
                </div>
                <div className="text-white">
                  <h3 className="font-semibold text-sm">
                    {currentStory.title}
                  </h3>
                  <p className="text-xs text-white/80">
                    {formatTime(currentStory.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {currentMedia.type === "video" && (
                  <>
                    <button
                      onClick={togglePlayPause}
                      className="text-white p-2 hover:bg-white/20 rounded-full transition-colors"
                    >
                      {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                    </button>
                    <button
                      onClick={toggleMute}
                      className="text-white p-2 hover:bg-white/20 rounded-full transition-colors"
                    >
                      {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                    </button>
                  </>
                )}

                {/* Play/Pause control added (left of Share) */}
                {/* <button
                  onClick={togglePlayPause}
                  className="text-white p-2 hover:bg-white/20 rounded-full transition-colors"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                </button> */}

                <button
                  onClick={handleShare}
                  className="text-white p-2 hover:bg-white/20 rounded-full transition-colors"
                  title="Share"
                  aria-label="Share"
                >
                  <Share2 size={20} />
                </button>
                <button
                  onClick={closeViewer}
                  className="text-white p-2 hover:bg-white/20 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Navigation areas - invisible but clickable */}
            <button
              onClick={prevMedia}
              className="absolute left-0 top-0 bottom-0 w-1/3 z-10"
              disabled={currentStoryIndex === 0 && currentMediaIndex === 0}
            />

            <button
              onClick={nextMedia}
              className="absolute right-0 top-0 bottom-0 w-1/3 z-10"
            />

            {/* Media Content */}
            <div className="w-full h-full max-w-[350px] flex items-center justify-center relative">
              {currentMedia.type === "video" ? (
                <video
                  ref={videoRef}
                  src={currentMedia.url}
                  className="max-w-full max-h-full object-contain"
                  autoPlay
                  muted={isMuted}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={nextMedia}
                  onLoadedMetadata={() => {
                    // restore time position for video from saved percent (if any)
                    const key = `${currentStoryIndex}-${currentMediaIndex}`;
                    const savedPercent = Math.max(
                      0,
                      Math.min(100, savedProgressRef.current[key] ?? 0)
                    );
                    if (
                      videoRef.current &&
                      videoRef.current.duration &&
                      savedPercent > 0
                    ) {
                      try {
                        videoRef.current.currentTime =
                          (savedPercent / 100) * videoRef.current.duration;
                      } catch (err) {
                        // ignore seeking/seek permission errors but log for diagnostics
                        //console.warn("Seek error", err);
                      }
                    }
                    // if not playing, ensure paused
                    if (!isPlaying && videoRef.current)
                      videoRef.current.pause();
                  }}
                />
              ) : (
                <img
                  src={currentMedia.url}
                  alt={currentStory.title}
                  className="max-w-full max-h-full object-contain"
                />
              )}

              {/* Description text directly on media - positioned at bottom */}
              {currentMedia.description && (
                <div className="absolute bottom-16 left-6 right-6 z-10">
                  <div className="text-white">
                    <p className="text-lg md:text-xl font-medium leading-relaxed text-shadow-lg drop-shadow-2xl">
                      {currentMedia.description}
                    </p>
                    {/* Tags if any */}
                    {currentStory.tags && currentStory.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {currentStory.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="text-sm bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Gradient overlay for better text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Navigation indicators */}
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
              {(currentStoryIndex > 0 || currentMediaIndex > 0) && (
                <div
                  onClick={prevMedia}
                  className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"
                >
                  <ChevronLeft className="text-white" size={20} />
                </div>
              )}
            </div>

            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10">
              <div
                onClick={nextMedia}
                className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"
              >
                <ChevronRight className="text-white" size={20} />
              </div>
            </div>

            {/* Story counter */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white/80 text-sm bg-black/50 px-3 py-1 rounded-full">
              {currentStoryIndex + 1} / {stories.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WebStories;
