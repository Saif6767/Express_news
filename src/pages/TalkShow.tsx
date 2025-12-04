'use client';

import React, { useState, useCallback, useRef, useEffect, useContext } from "react";
import { ThemeContext } from "../components/ThemeContext";

interface VideoItem {
  id: string;
  title: string;
  thumbnail: string;
  position: number;
}

const TalkShow: React.FC = () => {
  const { darkMode } = useContext(ThemeContext);
  const bgClass = darkMode ? "bg-zinc-900 text-white" : "bg-white text-black";
  const headerClass = darkMode
    ? "sticky top-0 bg-zinc-900/95 backdrop-blur-sm z-40 border-b border-gray-800 shadow-lg"
    : "sticky top-0 bg-white/95 backdrop-blur-sm z-40 border-b border-gray-200 shadow-lg";
  const panelBg = darkMode ? "bg-zinc-900" : "bg-gray-100";
  const mutedText = darkMode ? "text-gray-400" : "text-gray-600";
  const mutedText2 = darkMode ? "text-gray-300" : "text-gray-700";

  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const [totalCount, setTotalCount] = useState<number | null>(null);

  const playlistId = "PLkhWt_MTp17cG91a3gPpGpyVHLudF4KjK";
  const API_KEY = "AIzaSyDgC74TSbqgwWJYsNBF6jUZX2CnydZ84jw";
  const mainPlayerRef = useRef<HTMLDivElement | null>(null);
  const observer = useRef<IntersectionObserver | null>(null);

  // Fetch playlist items
  const fetchPlaylistVideos = useCallback(async (pageToken?: string) => {
    if (!pageToken) setLoading(true);
    else setLoadingMore(true);

    try {
      const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${playlistId}&key=${API_KEY}${pageToken ? `&pageToken=${pageToken}` : ""}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("API request failed");

      const data = await res.json();

      const newVideos: VideoItem[] = data.items
        .filter((item: any) => item.snippet.title !== "Private video" && item.snippet.title !== "Deleted video")
        .map((item: any) => ({
          id: item.snippet.resourceId.videoId,
          title: item.snippet.title,
          thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default.url,
          position: item.snippet.position + 1,
        }));

      setVideos(prev => pageToken ? [...prev, ...newVideos] : newVideos);
      setNextPageToken(data.nextPageToken || undefined);
      setTotalCount(data.pageInfo.totalResults);

      if (!pageToken) setSelectedVideoIndex(0);
    } catch (err) {
      console.error(err);
      alert("Failed to load videos. Check console & API key quota.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [playlistId, API_KEY]);

  // Initial load
  useEffect(() => {
    fetchPlaylistVideos();
  }, [fetchPlaylistVideos]);

  // Infinite scroll observer
  const lastVideoRef = useCallback((node: HTMLDivElement | null) => {
    if (loadingMore || !nextPageToken) return;
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && nextPageToken) {
          fetchPlaylistVideos(nextPageToken);
        }
      },
      { rootMargin: "500px" }
    );

    if (node) observer.current.observe(node);
  }, [loadingMore, nextPageToken, fetchPlaylistVideos]);

  const handleVideoClick = (index: number) => {
    setSelectedVideoIndex(index);
    mainPlayerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const selectedVideo = videos[selectedVideoIndex];
  const displayedVideos = videos; // Now we show ALL loaded videos

  return (
    <div className={`min-h-screen ${bgClass}`}>
      {/* HEADER */}
      <header className={headerClass}>
        <div className="max-w-7xl mx-auto px-4 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="bg-gradient-to-br from-red-600 to-red-700 p-1 sm:p-3 rounded-xl shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent">
                Talk With BMR
              </h1>
              <p className={`text-xs ${mutedText} font-medium`}>All Episodes</p>
            </div>
          </div>
          <a
            href={`https://www.youtube.com/playlist?list=${playlistId}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-sm px-3 md:px-5 py-2.5 rounded-full font-semibold transition-all duration-200 flex items-center gap-2 ${
              darkMode
                ? "bg-zinc-800 text-white hover:bg-zinc-700 hover:shadow-lg"
                : "bg-gray-100 text-black hover:bg-gray-200 hover:shadow-md"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
            Open Playlist
          </a>
        </div>
      </header>

      {/* LOADING */}
      {loading && (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-red-600"></div>
          <p className={`mt-4 ${mutedText}`}>Loading episodes...</p>
        </div>
      )}

      {/* MAIN CONTENT */}
      {!loading && videos.length > 0 && (
        <main className="max-w-7xl mx-auto p-4">
          {/* MAIN PLAYER */}
          <div ref={mainPlayerRef} className="mb-8">
            <div className={`relative w-full rounded-lg overflow-hidden shadow-2xl ${panelBg}`} style={{ height: 400 }}>
              <iframe
                className="absolute inset-0 w-full h-full"
                src={`https://www.youtube.com/embed/${selectedVideo?.id}?autoplay=1&rel=0`}
                title={selectedVideo?.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="mt-4">
              <h2 className="text-xl font-bold line-clamp-2">{selectedVideo?.title}</h2>
              <p className={`text-sm ${mutedText} mt-1`}>
                Episode {selectedVideoIndex + 1} of {totalCount || videos.length}
              </p>
            </div>
          </div>

          {/* VIDEO GRID - SHOW ALL LOADED VIDEOS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedVideos.map((video, i) => {
              const isLast = i === displayedVideos.length - 1;
              const isSelected = i === selectedVideoIndex;

              return (
                <div
                  key={video.id}
                  ref={isLast ? lastVideoRef : null}
                  onClick={() => handleVideoClick(i)}
                  className={`relative group cursor-pointer rounded-xl overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                    isSelected ? "ring-4 ring-red-600 ring-offset-4 ring-offset-transparent" : ""
                  }`}
                >
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover aspect-video"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors" />

                  {/* Play Icon */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-white/95 rounded-full p-4 shadow-2xl transform scale-90 group-hover:scale-100 transition-transform">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  </div>

                  {/* Episode Badge */}
                  <div className="absolute top-3 left-3 bg-red-600 text-white text-xs px-3 py-1.5 rounded-full font-bold shadow-lg">
                    Episode {i + 1}
                  </div>

                  {/* Title */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/70 to-transparent">
                    <p className="text-sm font-semibold line-clamp-2 text-white">
                      {video.title}
                    </p>
                  </div>

                  {/* Playing Indicator */}
                  {isSelected && (
                    <div className="absolute top-3 right-3 bg-green-500 text-white text-xs px-3 py-1.5 rounded-full font-bold animate-pulse">
                      Playing
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Loading More */}
          {loadingMore && (
            <p className={`text-center py-10 ${mutedText2}`}>Loading more episodes...</p>
          )}

          {/* End of Playlist */}
          {!nextPageToken && !loadingMore && (
            <p className={`text-center py-10 font-medium ${mutedText}`}>
              All {totalCount || videos.length} episodes loaded
            </p>
          )}
        </main>
      )}
    </div>
  );
};

export default TalkShow;