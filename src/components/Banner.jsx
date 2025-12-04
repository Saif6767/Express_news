import React, { useContext, useEffect, useState } from "react";
import { ThemeContext } from "./ThemeContext";
import axiosInstance from "../services/axiosConfig.js";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const Image_Baseurl = (
  import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads"
).replace(/\/+$/, "");

// Build image or video URL safely
const buildMediaUrl = (val) => {
  if (!val) return null;
  if (/^https?:\/\//i.test(val)) return val;
  return `${Image_Baseurl}/${String(val).replace(/^\/+/, "")}`;
};

const sentImpressions = new Set(); // Track sent impressions per page load

// Helper to send impression POST
const sendImpression = (adId) => {
  if (!adId || sentImpressions.has(adId)) return;
  sentImpressions.add(adId);
  //console.log("Calling impression API for banner ad:", adId); // <-- Add this line
  axiosInstance.post(`/advertisement/${adId}/impression`).catch(() => { });
};

export default function Banner({ category = null }) {
  const { darkMode } = useContext(ThemeContext);
  const [bannerAds, setBannerAds] = useState([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBannerAds = async () => {
      try {
        const response = await axiosInstance.get(
          `/advertisement?placementLocation=home-banner&status=active`
        );
        const ads = response?.data?.data || [];

        if (ads.length > 0) {
          // Shuffle ads array for randomness
          const shuffledAds = ads.sort(() => Math.random() - 0.5);
          setBannerAds(shuffledAds);

          // If category is provided, try to find category-specific ad first
          if (category && shuffledAds.length > 1) {
            const categorySpecificIndex = shuffledAds.findIndex(
              (ad) =>
                ad.category?.slug === category ||
                ad.category?.en_name?.toLowerCase() === category?.toLowerCase()
            );

            if (categorySpecificIndex !== -1) {
              setCurrentAdIndex(categorySpecificIndex);
            } else {
              // Use hash of category name to select consistent ad for this category
              const categoryHash = Array.from(category).reduce(
                (acc, char) => acc + char.charCodeAt(0),
                0
              );
              setCurrentAdIndex(categoryHash % shuffledAds.length);
            }
          } else {
            // Random starting index
            setCurrentAdIndex(Math.floor(Math.random() * shuffledAds.length));
          }
        }
      } catch (err) {
        //console.error("Banner advertisement fetch error:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBannerAds();
  }, [category]);

  // Auto-rotate ads every 10 seconds
  useEffect(() => {
    if (bannerAds.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentAdIndex((prevIndex) => (prevIndex + 1) % bannerAds.length);
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, [bannerAds.length]);

  // Impression tracking: only on initial load
  useEffect(() => {
    if (bannerAds.length && bannerAds[0]?._id) {
      sendImpression(bannerAds[0]._id);
    }
  }, [bannerAds]);

  const pickMedia = (ad) => {
    if (!ad) return null;
    const w = typeof window !== "undefined" ? window.innerWidth : 1024;

    const media = ad.media || ad;
    let candidate = null;

    if (w >= 1024)
      candidate = media.desktop || media.main || media.desktopImage || null;
    if (!candidate && w >= 768)
      candidate = media.tablet || media.tabletImage || media.main || null;
    if (!candidate)
      candidate =
        media.mobile ||
        media.mobileLarge ||
        media.mobileSmall ||
        media.main ||
        null;

    if (!candidate) return null;

    if (typeof candidate === "string")
      return buildMediaUrl(candidate) || candidate;
    if (candidate.url) return candidate.url;
    if (candidate.name) return buildMediaUrl(candidate.name);
    return null;
  };

  // Loading state
  if (loading) {
    return (
      <div
        className={`overflow-hidden h-full flex justify-center items-center ${darkMode ? "bg-zinc-900" : "bg-zinc-200"
          }`}
      >
        <div className="text-center text-gray-500">बैनर लोड हो रहा है...</div>
      </div>
    );
  }

  // If error or no banner ads, show fallback
  if (error || !bannerAds.length) {
    return (
      <div
        className={`overflow-hidden h-full flex justify-center ${darkMode ? "bg-zinc-900" : "bg-zinc-200"
          }`}
      >
        <img src="/add.jpeg" alt="Ad" className="h-full w-full" />
      </div>
    );
  }

  const currentAd = bannerAds[currentAdIndex];
  const src = pickMedia(currentAd);

  // If no valid media source, show fallback
  if (!src) {
    return (
      <div
        className={`overflow-hidden h-full flex justify-center ${darkMode ? "bg-zinc-900" : "bg-zinc-200"
          }`}
      >
        <img src="/add.jpeg" alt="Ad" className="h-full w-full" />
      </div>
    );
  }

  const isVideo = src?.endsWith(".mp4") || src?.endsWith(".webm");

  return (
    <div
      className={`relative overflow-hidden max-w-7xl mx-auto rounded-md max-h-[350px] flex justify-center ${darkMode ? "bg-zinc-900" : "bg-zinc-200"
        }`}
    >
      {/* Left Chevron */}
      {bannerAds.length > 1 && (
        <button
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-black/70 text-white rounded-full p-2"
          onClick={() =>
            setCurrentAdIndex((prev) =>
              prev === 0 ? 0 : prev - 1
            )
          }
          disabled={currentAdIndex === 0}
          aria-label="Previous Banner"
        >
          <FaChevronLeft size={20} />
        </button>
      )}

      {/* Right Chevron */}
      {bannerAds.length > 1 && (
        <button
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-black/70 text-white rounded-full p-2"
          onClick={() =>
            setCurrentAdIndex((prev) =>
              prev === bannerAds.length - 1 ? prev : prev + 1
            )
          }
          disabled={currentAdIndex === bannerAds.length - 1}
          aria-label="Next Banner"
        >
          <FaChevronRight size={20} />
        </button>
      )}

      {/* Ad rotation indicators */}
      {bannerAds.length > 1 && (
        <div className="absolute top-4 right-4 z-10 flex space-x-1">
          {bannerAds.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-colors duration-300 ${index === currentAdIndex ? "bg-white" : "bg-white/50"
                }`}
            />
          ))}
        </div>
      )}

      {/* Category indicator if applicable */}
      {/* {category && currentAd?.category && (
        <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-black/50 text-white text-xs rounded-full">
          {currentAd.category.name}
        </div>
      )} */}

      {currentAd?.destinationLink ? (
        <a
          href={currentAd.destinationLink}
          target="_blank"
          rel="noreferrer noopener"
          className="w-full h-full"
        >
          {isVideo ? (
            <video
              key={currentAdIndex} // Force re-render when ad changes
              src={src}
              className="h-full w-full object-cover"
              controls
              autoPlay
              muted
              loop
            />
          ) : (
            <img
              src={src}
              alt={currentAd?.title || "Banner Advertisement"}
              className="h-full w-full object-cover"
            />
          )}
        </a>
      ) : isVideo ? (
        <video
          key={currentAdIndex} // Force re-render when ad changes
          src={src}
          className="h-full w-full object-cover"
          controls
          autoPlay
          muted
          loop
        />
      ) : (
        <img
          src={src}
          alt={currentAd?.title || "Banner Advertisement"}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
