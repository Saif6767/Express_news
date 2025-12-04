// Utility helpers for article objects
// Normalize checks to determine whether an article should be shown to users

export function isPublishedArticle(item) {
  if (!item) return false;

  // Common variants the backend might use
  const status = (item.status || item.publishStatus || item.publish || item.isPublished || item.published);

  // If status is boolean, use it directly
  if (typeof status === "boolean") return status === true;

  // If status is a string, check common published values
  if (typeof status === "string") {
    const s = status.toLowerCase();
    return s === "published" || s === "live" || s === "public" || s === "publish";
  }

  // Fallback: if there's a `publishedAt` or `publishedOn` timestamp, treat as published
  if (item.publishedAt || item.published_on || item.published_on_date) return true;

  return false;
}

export default isPublishedArticle;
