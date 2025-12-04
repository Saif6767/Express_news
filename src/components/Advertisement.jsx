import React, { useEffect, useState, useRef } from "react";
import axiosInstance from "../services/axiosConfig.js";

const Image_Baseurl = (
  import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads"
).replace(/\/+$/, "");

// Global cache to store fetched ads and track usage
let adsCache = [];
let isFetching = false;
let fetchPromise = null;
let usedAdIds = new Set(); // Track which ads have been used
const sentImpressions = new Set(); // Track sent impressions per page load

// Helper to send impression POST
const sendImpression = (adId) => {
  if (!adId || sentImpressions.has(adId)) return;
  sentImpressions.add(adId);
  //console.log("Calling impression API for ad:", adId); // <-- Add this line
  axiosInstance.post(`/advertisement/${adId}/impression`).catch(() => { });
};

// Build image or video URL safely
const buildMediaUrl = (val) => {
  if (!val) return null;
  if (/^https?:\/\//i.test(val)) return val;
  return `${Image_Baseurl}/${String(val).replace(/^\/+/, "")}`;
};

const Advertisement = ({ placement = "general", className = "my-4", ad }) => {
  const [currentAd, setCurrentAd] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Track sent impressions for city ads (per page load)
  const sentCityAdImpressions = useRef(new Set());

  useEffect(() => {
    let mounted = true;

    // If ad prop is provided, use it directly
    if (ad) {
      setCurrentAd(ad);
      setLoading(false);
      return;
    }

    const fetchAds = async () => {
      // If already fetching, wait for that promise
      if (isFetching && fetchPromise) {
        return fetchPromise;
      }

      // Use cached ads if available
      if (adsCache.length > 0) {
        return adsCache;
      }

      // Start fetching
      isFetching = true;
      fetchPromise = axiosInstance
        .get(`/advertisement?placementLocation=article-detail&status=active`)
        .then((res) => {
          const data = res?.data?.data || [];
          // Shuffle ads once when fetched
          adsCache = data.sort(() => Math.random() - 0.5);
          isFetching = false;
          fetchPromise = null;
          return adsCache;
        })
        .catch((err) => {
          //console.error("Advertisement fetch error:", err);
          isFetching = false;
          fetchPromise = null;
          throw err;
        });

      return fetchPromise;
    };

    const loadAd = async () => {
      try {
        const ads = await fetchAds();

        if (mounted && ads.length > 0) {
          // If only one ad available and it's already used, don't show anything
          if (ads.length === 1 && usedAdIds.has(ads[0]._id)) {
            setCurrentAd(null);
            setLoading(false);
            return;
          }

          // Find an unused ad
          const availableAds = ads.filter((ad) => !usedAdIds.has(ad._id));

          // If no unused ads available, reset and start over (only if more than 1 ad total)
          if (availableAds.length === 0 && ads.length > 1) {
            usedAdIds.clear();
            const selectedAd = ads[0];
            usedAdIds.add(selectedAd._id);
            setCurrentAd(selectedAd);
          } else if (availableAds.length > 0) {
            // Use placement hash to determine which unused ad to pick
            const placementHash = Array.from(placement).reduce(
              (acc, char) => acc + char.charCodeAt(0),
              0
            );

            const adIndex = placementHash % availableAds.length;
            const selectedAd = availableAds[adIndex];

            // Mark this ad as used
            usedAdIds.add(selectedAd._id);
            setCurrentAd(selectedAd);
          } else {
            // No available ads to show
            setCurrentAd(null);
          }
        } else if (mounted && ads.length === 0) {
          setCurrentAd(null);
        }
      } catch (err) {
        //console.error("Advertisement load error:", err);
        if (mounted) setError(err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadAd();

    return () => {
      mounted = false;
    };
  }, [placement, ad]);

  // Impression tracking for city ads (ad prop)
  useEffect(() => {
    if (ad && ad._id && !sentCityAdImpressions.current.has(ad._id)) {
      sentCityAdImpressions.current.add(ad._id);
      axiosInstance.post(`/advertisement/${ad._id}/impression`).catch(() => { });
    }
  }, [ad]);

  // Impression tracking for global ads (fetch logic)
  useEffect(() => {
    // Only send impression if ad prop is NOT present
    if (!ad && currentAd?._id) {
      sendImpression(currentAd._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentAd, ad]);

  const pickMedia = (adObj) => {
    if (!adObj) return null;
    const w = typeof window !== "undefined" ? window.innerWidth : 1024;

    const media = adObj.media || adObj;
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
        className={`w-full border rounded p-4 text-center text-sm text-gray-400 ${className}`}
      >
        विज्ञापन लोड हो रहा है...
      </div>
    );
  }

  // If no ad or error, return null (don't show anything)
  // Always use ad prop if present, else fallback to currentAd
  const displayAd = ad || currentAd;
  if (error || !displayAd) {
    return null;
  }

  const src = pickMedia(displayAd);
  if (!src) return null;

  const isVideo = src?.endsWith(".mp4") || src?.endsWith(".webm");

  return (
    <div className={`${className} w-full  flex justify-center`}>
      {displayAd?.destinationLink ? (
        <a
          href={displayAd.destinationLink}
          target="_blank"
          rel="noreferrer noopener"
          className="w-full h-fit md:my-6"
        >
          {isVideo ? (
            <video
              src={src}
              className="w-full object-cover rounded-md"
              controls
              autoPlay
              muted
              loop
            />
          ) : (
            <img
              src={src}
              alt={displayAd?.title || "Advertisement"}
              className="w-full object-cover rounded-md"
            />
          )}
        </a>
      ) : isVideo ? (
        <video
          src={src}
          className="w-full object-cover rounded-md"
          controls
          autoPlay
          muted
          loop
        />
      ) : (
        <img
          src={src}
          alt={displayAd?.title || "Advertisement"}
          className="w-full object-cover rounded-md"
        />
      )}
    </div>
  );
};

export default Advertisement;
