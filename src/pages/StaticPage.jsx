import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import pagesService from "../services/pagesService";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const Image_Baseurl = (
  import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads"
)
  .replace(/\/+$|$/, "")
  .replace(/\/+$/, "");

const buildImageUrl = (val) => {
  if (!val) return `${Image_Baseurl}/category-placeholder.png`;
  if (/^https?:\/\//i.test(val)) return val;
  return `${Image_Baseurl}/${String(val).replace(/^\/+/, "")}`;
};

// local helper to render Editor.js blocks (expanded)
const renderList = (items = [], ordered = false) => {
  if (!Array.isArray(items)) return null;
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className={`mb-4 ${ordered ? "list-decimal" : "list-disc"} pl-6`}>
      {items.map((it, i) => {
        // Editor.js list items may be strings or objects with { content, items }
        const content = typeof it === "string" ? it : it?.content || "";
        const nested =
          typeof it === "object" && Array.isArray(it.items) ? it.items : null;
        return (
          <li key={i} className="mb-1">
            <span dangerouslySetInnerHTML={{ __html: content }} />
            {nested ? renderList(nested, ordered) : null}
          </li>
        );
      })}
    </Tag>
  );
};

const renderEditorBlocks = (blocks = []) =>
  blocks.map((block, idx) => {
    const t = block.type;
    const d = block.data || {};

    if (t === "paragraph") {
      return (
        <p
          key={idx}
          className="mb-4 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: d.text || "" }}
        />
      );
    }

    if (t === "header") {
      const level = d.level || 3;
      const Tag = `h${Math.min(Math.max(level, 1), 6)}`;
      return (
        <Tag
          key={idx}
          className="font-semibold my-3"
          dangerouslySetInnerHTML={{ __html: d.text || "" }}
        />
      );
    }

    if (t === "image") {
      const file = d.file || {};
      const src = file.url || (file.name ? buildImageUrl(file.name) : null);
      return src ? (
        <div key={idx} className="my-4">
          <img
            src={src}
            alt={d.caption || ""}
            className="w-full object-cover"
          />
          {d.caption ? (
            <p className="text-sm text-gray-500 mt-1">{d.caption}</p>
          ) : null}
        </div>
      ) : null;
    }

    if (t === "list") {
      const ordered = d.style === "ordered";
      const items = d.items || [];
      return (
        <div key={idx} className="mb-4">
          {renderList(items, ordered)}
        </div>
      );
    }

    if (t === "checklist") {
      const items = d.items || [];
      return (
        <ul key={idx} className="mb-4 pl-6">
          {items.map((it, i) => (
            <li key={i} className="mb-2 flex items-start gap-2">
              <input
                type="checkbox"
                defaultChecked={!!it.checked}
                className="mt-1"
              />
              <span
                dangerouslySetInnerHTML={{
                  __html: it.text || it.content || "",
                }}
              />
            </li>
          ))}
        </ul>
      );
    }

    if (t === "embed" || t === "video") {
      const embedHtml = d.embed?.html || d.html || null;
      const src = d.embed?.url || d.source || d.file?.url || d.url || null;
      if (embedHtml) {
        return (
          <div
            key={idx}
            className="my-6"
            dangerouslySetInnerHTML={{ __html: embedHtml }}
          />
        );
      }
      if (src) {
        const isVideoFile = /\.(mp4|webm|ogg)(\?|$)/i.test(src);
        if (isVideoFile) {
          return (
            <div key={idx} className="my-6">
              <video src={src} controls className="w-full max-h-[480px]" />
            </div>
          );
        }
        return (
          <div key={idx} className="my-6">
            <div
              className="relative"
              style={{ paddingBottom: "56.25%", height: 0 }}
            >
              <iframe
                src={src}
                title={d.caption || `embed-${idx}`}
                frameBorder="0"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              />
            </div>
          </div>
        );
      }
    }

    if (t === "quote") {
      return (
        <blockquote
          key={idx}
          className="border-l-4 pl-4 italic my-4 text-gray-700"
        >
          <div
            dangerouslySetInnerHTML={{ __html: d.text || d.caption || "" }}
          />
          {d.caption ? <div className="mt-2 text-sm">— {d.caption}</div> : null}
        </blockquote>
      );
    }

    if (t === "table") {
      const content = d.content || [];
      return (
        <div key={idx} className="overflow-auto mb-4">
          <table className="w-full table-auto border-collapse">
            <tbody>
              {content.map((row, r) => (
                <tr key={r} className="border-t">
                  {row.map((cell, c) => (
                    <td key={c} className="p-2 align-top border">
                      <div dangerouslySetInnerHTML={{ __html: cell || "" }} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (t === "delimiter") {
      return <hr key={idx} className="my-6" />;
    }

    if (t === "raw") {
      return (
        <div
          key={idx}
          className="mb-4"
          dangerouslySetInnerHTML={{ __html: d.html || d.content || "" }}
        />
      );
    }

    if (d.text || d.caption || d.description) {
      return (
        <p
          key={idx}
          className="mb-4"
          dangerouslySetInnerHTML={{
            __html: d.text || d.caption || d.description || "",
          }}
        />
      );
    }

    return null;
  });

export default function StaticPage() {
  const { type } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // page: { title, html (string)?, blocks (array)? }
  const [page, setPage] = useState({ title: "", html: "", blocks: null });

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    pagesService
      .getPageByType(type)
      .then((res) => {
        if (!mounted) return;
        const resObj = res?.data || {};
        // backend shape: { success:true, data: { pages: [ ... ], pagination: {...} } }
        const payload = resObj.data || resObj;
        let pageObj = null;
        if (
          payload.pages &&
          Array.isArray(payload.pages) &&
          payload.pages.length > 0
        ) {
          pageObj = payload.pages[0];
        } else if (payload.page) {
          pageObj = payload.page;
        } else if (resObj.page) {
          pageObj = resObj.page;
        } else if (payload && payload.title) {
          pageObj = payload;
        }

        if (!pageObj) {
          setPage({ title: type, html: "", blocks: null });
          return;
        }

        const title = pageObj.title || pageObj.metaTitle || type;

        // content may be raw HTML or Editor.js object
        const content =
          pageObj.content || pageObj.html || pageObj.contentHtml || null;

        if (content && typeof content === "string") {
          setPage({ title, html: content, blocks: null });
        } else if (
          content &&
          typeof content === "object" &&
          Array.isArray(content.blocks)
        ) {
          setPage({ title, html: "", blocks: content.blocks });
        } else {
          // fallback: if there is an excerpt use it
          const excerpt = pageObj.excerpt || "";
          setPage({ title, html: excerpt, blocks: null });
        }
      })
      .catch((err) => {
        if (!mounted) return;
        setError(
          err?.response?.data?.message || err.message || "Failed to load page"
        );
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [type]);

  if (loading) return <div className="p-6">लोड हो रहा है...</div>;
  if (error)
    return <div className="p-6 text-red-600">त्रुटि: {String(error)}</div>;

  return (
    <div className="min-h-screen bg-white  text-black  transition-colors duration-300">
      <Navbar />
      <main className="max-w-4xl min-h-[calc(100vh-200px)] pt-20 mx-auto p-6">
        <h1 className="text-3xl font-bold mb-4">{page.title}</h1>
        {page.html ? (
          <div
            className="prose dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: page.html }}
          />
        ) : page.blocks ? (
          <div className="prose dark:prose-invert">
            {renderEditorBlocks(page.blocks)}
          </div>
        ) : (
          <div className="text-gray-600">कोई सामग्री उपलब्ध नहीं है।</div>
        )}
      </main>
      <Footer />
    </div>
  );
}
