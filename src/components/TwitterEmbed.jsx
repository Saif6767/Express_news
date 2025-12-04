import React, { useEffect, useRef, useState } from 'react';

const TwitterEmbed = ({ url }) => {
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) {
      setError('No URL provided');
      setLoading(false);
      return;
    }

    let mounted = true;
    let embedCreated = false;

    // Load Twitter widgets script if not already loaded
    const loadTwitterScript = () => {
      return new Promise((resolve, reject) => {
        if (window.twttr && window.twttr.widgets) {
          resolve(window.twttr);
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://platform.twitter.com/widgets.js';
        script.async = true;
        script.onload = () => resolve(window.twttr);
        script.onerror = () => reject(new Error('Failed to load Twitter script'));
        document.body.appendChild(script);
      });
    };

    // Extract tweet ID from URL
    const extractTweetId = (tweetUrl) => {
      const match = tweetUrl.match(/status\/(\d+)/);
      return match ? match[1] : null;
    };

    const embedTweet = async () => {
      try {
        const tweetId = extractTweetId(url);
        if (!tweetId) {
          if (mounted) {
            setError('Invalid Twitter URL');
            setLoading(false);
          }
          return;
        }

        const twttr = await loadTwitterScript();

        if (containerRef.current && mounted && !embedCreated) {
          // Clear previous content
          containerRef.current.innerHTML = '';

          // Create tweet embed
          await twttr.widgets.createTweet(tweetId, containerRef.current, {
            align: 'center',
            conversation: 'none',
            theme: 'light',
            dnt: true
          });

          embedCreated = true;

          if (mounted) {
            setLoading(false);
          }
        }
      } catch (err) {
        //console.error('Error embedding tweet:', err);
        if (mounted) {
          setError('Failed to load tweet');
          setLoading(false);
        }
      }
    };

    embedTweet();

    // Cleanup function
    return () => {
      mounted = false;
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [url]);

  if (error) {
    return (
      <div className="my-6 p-4 border border-gray-300 rounded-lg bg-gray-50">
        <p className="text-gray-600 text-center">
          Unable to load tweet. <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">View on Twitter</a>
        </p>
      </div>
    );
  }

  return (
    <div className="my-6 mx-auto justify-center">
      {loading && (
        <div className="w-full max-w-xl mx-auto border border-gray-200 rounded-xl p-4 bg-white shadow-sm">
          {/* Skeleton loader */}
          <div className="animate-pulse">
            {/* Header */}
            <div className="flex items-center mb-3">
              <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
              <div className="ml-3 flex-1">
                <div className="h-4 bg-gray-300 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-24"></div>
              </div>
            </div>

            {/* Tweet content */}
            <div className="space-y-2 mb-3">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>

            {/* Footer */}
            <div className="flex justify-between pt-3 border-t border-gray-100">
              <div className="h-3 bg-gray-200 rounded w-16"></div>
              <div className="h-3 bg-gray-200 rounded w-16"></div>
              <div className="h-3 bg-gray-200 rounded w-16"></div>
            </div>
          </div>
        </div>
      )}
      <div ref={containerRef} className="w-full max-w-xl mx-auto" />
    </div>
  );
};

export default TwitterEmbed;
