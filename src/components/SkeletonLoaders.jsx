import React from "react";

// Skeleton for individual article cards (combines mobile and desktop)
export const ArticleCardSkeleton = () => {
  return (
    <>
      {/* Mobile Version */}
      <div className="md:hidden animate-pulse">
        <div className="flex gap-3 p-3 border-b border-gray-200 dark:border-gray-700">
          {/* Image skeleton */}
          <div className="w-24 h-24 bg-gray-300 dark:bg-gray-700 rounded flex-shrink-0 shimmer"></div>
          
          {/* Content skeleton */}
          <div className="flex-1 space-y-2">
            {/* Category badge */}
            <div className="h-4 w-16 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
            
            {/* Title lines */}
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6 shimmer"></div>
            
            {/* Meta info */}
            <div className="h-3 w-24 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          </div>
        </div>
      </div>

      {/* Desktop Version */}
      <div className="hidden md:block animate-pulse">
        <div className="flex gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
          {/* Image skeleton */}
          <div className="w-48 h-32 bg-gray-300 dark:bg-gray-700 rounded flex-shrink-0 shimmer"></div>
          
          {/* Content skeleton */}
          <div className="flex-1 space-y-3">
            {/* Category badge */}
            <div className="h-5 w-20 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
            
            {/* Title lines */}
            <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
            <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-4/5 shimmer"></div>
            
            {/* Meta info */}
            <div className="h-4 w-32 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          </div>
        </div>
      </div>
    </>
  );
};

// Skeleton for top article section
export const TopArticleSkeleton = () => {
  return (
    <div className="animate-pulse mb-6">
      {/* Image skeleton */}
      <div className="w-full h-64 md:h-96 bg-gray-300 dark:bg-gray-700 rounded-lg mb-4 shimmer"></div>
      
      {/* Category badge */}
      <div className="h-6 w-24 bg-gray-300 dark:bg-gray-700 rounded mb-3 shimmer"></div>
      
      {/* Title lines */}
      <div className="space-y-3 mb-4">
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-5/6 shimmer"></div>
      </div>
      
      {/* Meta info */}
      <div className="h-4 w-40 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
    </div>
  );
};

// Skeleton for article detail page
export const ArticleDetailSkeleton = () => {
  return (
    <div className="container max-w-7xl mx-auto px-4 py-6">
      <div className="max-w-4xl mx-auto animate-pulse">
        {/* Breadcrumb skeleton */}
        <div className="h-4 w-48 bg-gray-300 dark:bg-gray-700 rounded mb-4 shimmer"></div>
        
        {/* Title skeleton */}
        <div className="space-y-3 mb-6">
          <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-4/5 shimmer"></div>
        </div>
        
        {/* Meta info skeleton */}
        <div className="flex gap-4 mb-6">
          <div className="h-4 w-32 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          <div className="h-4 w-24 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
        </div>
        
        {/* Cover image skeleton */}
        <div className="w-full h-96 bg-gray-300 dark:bg-gray-700 rounded-lg mb-6 shimmer"></div>
        
        {/* Content paragraphs skeleton */}
        <div className="space-y-4">
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6 shimmer"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-4/5 shimmer"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4 shimmer"></div>
        </div>
      </div>
    </div>
  );
};

// Helper component to render multiple article card skeletons
export const ArticleListSkeleton = ({ count = 5 }) => {
  return (
    <div className="space-y-0">
      {Array.from({ length: count }).map((_, index) => (
        <ArticleCardSkeleton key={index} />
      ))}
    </div>
  );
};

// Skeleton for Category sidebar (desktop)
export const CategorySkeleton = ({ mobile = false }) => {
  if (mobile) {
    return (
      <div className="flex gap-4 no-scrollbar pl-[10px] md:pl-0 md:gap-2 pb-2 overflow-x-auto animate-pulse">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-center gap-2 min-w-fit">
            <div className="w-5 h-5 bg-gray-300 dark:bg-gray-700 rounded-full shimmer"></div>
            <div className="h-4 w-16 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="sticky top-20 p-1 lg:p-2 flex flex-col gap-6 animate-pulse">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="flex items-center gap-3">
          <div className="w-6 h-6 bg-gray-300 dark:bg-gray-700 rounded-full shimmer"></div>
          <div className="h-4 w-24 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
        </div>
      ))}
    </div>
  );
};

// Skeleton for RightPanel
export const RightPanelSkeleton = () => {
  return (
    <div className="flex sticky top-20 flex-col gap-3 w-full">
      {/* Advertisement skeleton */}
      <div className="rounded-lg shadow border border-gray-200 dark:border-gray-700 overflow-hidden h-[400px] w-full bg-gray-300 dark:bg-gray-700 shimmer animate-pulse"></div>
      
      {/* Cricket match skeleton */}
      <div className="rounded-lg shadow border border-gray-200 dark:border-gray-700 overflow-hidden animate-pulse">
        <div className="bg-gray-300 dark:bg-gray-700 px-3 py-2 h-10 shimmer"></div>
        <div className="p-3 space-y-3">
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6 shimmer"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-4/5 shimmer"></div>
        </div>
      </div>
      
      {/* Rashifal skeleton */}
      <div className="rounded-lg shadow border border-gray-200 dark:border-gray-700 overflow-hidden animate-pulse">
        <div className="bg-gray-300 dark:bg-gray-700 px-3 py-2 h-10 shimmer"></div>
        <div className="p-3 space-y-3">
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded shimmer"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4 shimmer"></div>
        </div>
      </div>
    </div>
  );
};
