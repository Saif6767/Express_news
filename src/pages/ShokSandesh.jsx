import React, { useEffect, useState, useRef, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../services/axiosConfig";
import { ThemeContext } from "../components/ThemeContext";
import incense from "/flower.png"
import corner from "/pngegg.webp"

const API_URL = "/shocksandesh/approved";
const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_URL || "https://nexnews.nexprism.in/uploads";

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("hi-IN", { year: "numeric", month: "short", day: "numeric" });
}

function ShokSandeshCard({ item, onShare }) {
  if (!item.deceasedName) return null;
  return (
    <div className="rounded-md h-fit scale-90 bg-gradient-to-br from-orange-50 to-yellow-50 relative"
      style={{
        border: "2px solid transparent",
        borderImage: "repeating-linear-gradient(45deg, #000000, #000000 10px, #000000 10px, #000000 20px) 0.8",
        borderRadius: "25px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
        padding: "8px",
        position: "relative"
      }}
    >
      {/* Decorative corner flowers */}
      <div className="absolute -top-[25px] -left-[25px] text-red-600 text-2xl"><img src={corner} className="rotate-90 h-32" alt="Corner decoration" /></div>
      <div className="absolute -top-[25px] -right-[25px] text-red-600 text-2xl"><img src={corner} className="rotate-180 h-32" alt="Corner decoration" /></div>
      <div className="absolute -bottom-[25px] -left-[25px] text-red-600 text-2xl"><img src={corner} className="rotate-0 h-32" alt="Corner decoration" /></div>
      <div className="absolute -bottom-[25px] -right-[25px] text-red-600 text-2xl"><img src={corner} className="rotate-270 h-32" alt="Corner decoration" style={{transform:'rotate(270deg)'}} /></div>

      {/* Heading with decorative border */}
      <div className="flex flex-col items-center">
        <div className=" text-white rounded-full ">
          <span className="text-2xl font-black text-red-700 tracking-wide">शोक सन्देश</span>
        </div>
        <div className="text-center font-semibold text-xs text-gray-800 px-4 leading-relaxed">
          अत्यंत दुःख के साथ सूचित किया जाता है कि हमारे मुखिया
        </div>
      </div>

      {/* Photo section with incense sticks */}
      <div className="flex items-end justify-center my-2">
        {/* Left incense */}
        <div className="flex flex-col items-center ">
          <img src={incense} alt="Incense" className="h-auto w-[70px] object-contain" />
        </div>

        {/* Photo with golden border */}
        <div className="relative">
          <div className="absolute inset-0 rounded-lg transform rotate-1"></div>
          <img
            src={
              item.image
                ? `${IMAGE_BASE_URL}/${item.image}`
                : "/default-user.png"
            }
            alt={item.deceasedName}
            className="relative w-40 h-40 object-cover shadow-xl"
          />
        </div>

        {/* Right incense */}
        <div className="flex flex-col items-center">
          <img src={incense} alt="Incense" className="h-auto w-[70px] object-contain" />
        </div>
      </div>

      {/* Name section with decorative elements */}
      <div className="text-center">
        <span className="text-3xl font-extrabold text-red-700 block">
          {item.title ? item.title + " " : ""}
          {item.deceasedName}
        </span>
        {item.designation && (
          <div className="text-base text-gray-800 font-semibold bg-red-100 inline-block px-4 py-1 rounded-full">
            ({item.designation})
          </div>
        )}
      </div>

      {/* Details section */}
      <div className="text-center text-gray-800 text-sm leading-relaxed">
        <div className="font-semibold">
          {item.relationship ? item.relationship + " " : ""}
          {item.fatherHusbandName ? "श्री " + item.fatherHusbandName : ""}
        </div>
        <div className="mt-3 text-sm font-bold leading-tighter">उनका स्वर्गवास दिनांक  <span > {formatDate(item.demiseDate)}</span> को हो गया।{item.message}</div>
        {item.bereaved && (
          <div className=" text-xs mt-3 border-t border-black/60 pt-2  text-black font-bold leading-tighter rounded-lg whitespace-pre-wrap break-words max-w-full overflow-hidden">
            {item.bereaved}
          </div>
        )}
        
          <div className="mt-3 text-xs text-gray-600 border-t border-red-200 pt-1">
            {item.address}
          </div>
          {item.contacts && item.contacts.length > 0 && (
            <div className="mt-1 text-xs text-gray-600">
               संपर्क: {item.contacts.join(", ")}
            </div>
          )}
          <div className="text-xs text-gray-500  p-1 rounded">
            पोस्टकर्ता: {item.user?.fullName} ({item.user?.phone})
          </div>
      </div>

      {/* Add Share Button */}
      <div className="absolute top-2 right-2">
        <button
          className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-semibold shadow hover:bg-red-700 transition"
          onClick={() => onShare(item)}
        >
          शेयर करें
        </button>
      </div>
    </div>
  );
}

// Share Modal Component
function ShareModal({ open, onClose, shareLink, shareText, darkMode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className={`rounded-xl shadow-lg max-w-md w-full p-6 relative ${
        darkMode ? "bg-zinc-800 text-white" : "bg-white text-black"
      }`}>
        <button
          className={`absolute top-2 right-2 text-xl ${
            darkMode ? "text-gray-400 hover:text-red-500" : "text-gray-500 hover:text-red-600"
          }`}
          onClick={onClose}
        >×</button>
        <h2 className="text-lg font-bold text-red-700 mb-2">शेयर करें</h2>
        <div className="mb-3">
          <div className={`font-semibold text-sm mb-1 ${darkMode ? "text-gray-300" : "text-gray-700"}`}>लिंक:</div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={shareLink}
              readOnly
              className={`border px-2 py-1 rounded w-full text-xs ${
                darkMode ? "bg-zinc-700 border-gray-600 text-white" : "bg-white border-gray-300 text-black"
              }`}
            />
            <button
              className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs"
              onClick={() => {navigator.clipboard.writeText(shareLink)}}
            >कॉपी</button>
          </div>
        </div>
        <div className="mb-3">
          <div className={`font-semibold text-sm mb-1 ${darkMode ? "text-gray-300" : "text-gray-700"}`}>सन्देश:</div>
          <textarea
            value={shareText}
            readOnly
            rows={6}
            className={`border px-2 py-1 rounded w-full text-xs ${
              darkMode ? "bg-zinc-700 border-gray-600 text-white" : "bg-white border-gray-300 text-black"
            }`}
          />
          <button
            className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs mt-2"
            onClick={() => {navigator.clipboard.writeText(shareText)}}
          >सन्देश कॉपी करें</button>
        </div>
        <div className="flex justify-end">
          <button
            className="bg-red-600 text-white px-4 py-2 rounded font-semibold"
            onClick={onClose}
          >बंद करें</button>
        </div>
      </div>
    </div>
  );
}

// Helper to format share text
function getShareText(item) {
  return (
    `शोक सन्देश 🙏\n` +
    `अत्यंत दुःख के साथ सूचित किया जाता है कि हमारे मुखिया\n` +
    `${item.title ? item.title + " " : ""}${item.deceasedName}\n` +
    (item.designation ? `(${item.designation})\n` : "") +
    (item.relationship || "") +
    (item.fatherHusbandName ? " श्री " + item.fatherHusbandName : "") + "\n" +
    `उनका स्वर्गवास दिनांक ${formatDate(item.demiseDate)} को हो गया।\n` +
    (item.message ? item.message + "\n" : "") +
    (item.bereaved ? `शोकाकुल: ${item.bereaved}\n` : "") +
    (item.address ? `पता: ${item.address}\n` : "") +
    (item.contacts && item.contacts.length > 0 ? `संपर्क: ${item.contacts.join(", ")}\n` : "") +
    (item.user?.fullName ? `पोस्टकर्ता: ${item.user.fullName} (${item.user.phone})\n` : "")
  );
}

export default function ShokSandesh({ scrollToIdFromUrl, singleView }) {
  // Do not set default selectedDate to today
  const { darkMode } = useContext(ThemeContext);
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedDate, setSelectedDate] = useState(""); // default: show all
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareItem, setShareItem] = useState(null);
  const [showScrollMsg, setShowScrollMsg] = useState(false);
  const [singleData, setSingleData] = useState(null);

  // For scroll-to-card
  const cardRefs = useRef({});
  const scrollContainerRef = useRef(null);
  const params = useParams();
  const navigate = useNavigate();
  const scrollToId = scrollToIdFromUrl ? params.id : null;

  useEffect(() => {
    if (singleView && params.id) {
      // Fetch single card by id
      axiosInstance
        .get(`/shocksandesh/${params.id}`)
        .then((res) => {
          // Defensive: handle both {data: {...}} and {...}
          const entry = res.data?.data || res.data;
          if (entry && entry.deceasedName && entry.demiseDate) {
            setSingleData(entry);
          } else {
            setSingleData(null);
          }
        })
        .catch(() => setSingleData(null));
    } else {
      // Normal mode: filter by date/search/pagination
      let url;
      if (selectedDate) {
        url = `/shocksandesh/approved?demiseDate=${selectedDate}&page=${page}&limit=10&search=${encodeURIComponent(search)}`;
      } else {
        // Get last 7 days range
        const today = new Date();
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(today.getDate() - 12);
        const fromDate = sevenDaysAgo.toISOString().slice(0, 10);
        const toDate = today.toISOString().slice(0, 10);
        url = `/shocksandesh/approved?fromDate=${fromDate}&toDate=${toDate}&page=${page}&limit=10&search=${encodeURIComponent(search)}`;
      }
      axiosInstance
        .get(url)
        .then((res) => {
          // Defensive: ensure entries is always an array
          let entries = [];
          if (res.data?.data?.entries && Array.isArray(res.data.data.entries)) {
            entries = res.data.data.entries;
          } else if (Array.isArray(res.data?.data)) {
            entries = res.data.data;
          }
          entries = entries.filter(e => e.deceasedName && e.demiseDate);
          setData(entries);
          setTotalPages(Math.ceil((res.data.data?.total || entries.length || 1) / 10));
        });
    }
  }, [page, search, selectedDate, singleView, params.id]);

  // Scroll to card after data loads
  useEffect(() => {
    if (scrollToId && data.length > 0) {
      setTimeout(() => {
        const ref = cardRefs.current[scrollToId];
        if (ref && ref.scrollIntoView) {
          ref.scrollIntoView({ behavior: "smooth", block: "start" });
          setShowScrollMsg(true);
          setTimeout(() => setShowScrollMsg(false), 2500);
        }
      }, 300);
    }
  }, [data, scrollToId]);

  // Share handler
  function handleShare(item) {
    const shareLink = `${window.location.origin}/shoksandesh/${item._id}/view`;
    const shareText = getShareText(item);
    if (navigator.share) {
      navigator.share({
        title: "शोक सन्देश",
        text: shareText,
        url: shareLink
      });
    } else {
      setShareItem({ link: shareLink, text: shareText });
      setShareModalOpen(true);
    }
  }

  if (singleView) {
    return (
      <div className={`min-h-screen flex items-center justify-center py-4 ${
        darkMode 
          ? "bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900" 
          : "bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50"
      }`}>
        <div className="relative max-w-xl w-full mx-auto">
          {/* Always show the back button */}
          <button
            className="absolute top-2 left-2 bg-red-600 text-white px-4 py-2 rounded-full shadow font-semibold z-10"
            onClick={() => navigate("/")}
          >
            वापस जाएं
          </button>
          {singleData ? (
            <div className="flex flex-col items-center justify-center">
              <ShokSandeshCard item={singleData} onShare={handleShare} />
            </div>
          ) : (
            <div className={`flex flex-col items-center justify-center p-12 rounded-xl shadow-sm border ${
              darkMode 
                ? "bg-gradient-to-br from-zinc-800 to-zinc-900 border-gray-700" 
                : "bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200"
            }`}>
  <div className={`w-16 h-16 mb-4 rounded-full flex items-center justify-center ${
    darkMode ? "bg-gray-700" : "bg-gray-200"
  }`}>
    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  </div>
  <h3 className={`text-lg font-semibold mb-2 ${darkMode ? "text-gray-200" : "text-gray-700"}`}>कोई शोक सन्देश नहीं मिला</h3>
  <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-500"}`}>वर्तमान में कोई शोक सन्देश उपलब्ध नहीं है</p>
</div>
          )}
          <ShareModal
            open={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
            shareLink={shareItem?.link || ""}
            shareText={shareItem?.text || ""}
            darkMode={darkMode}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`h-screen flex flex-col ${
      darkMode 
        ? "bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900" 
        : "bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50"
    }`}>
      {/* Fixed Header */}
      <div className={`flex-shrink-0 backdrop-blur-sm shadow-lg p-3 z-10 ${
        darkMode ? "bg-zinc-800/80" : "bg-white/80"
      }`}>
       <div className="flex justify-between sm:justify-center">
         <a href="/"><img src="/lion-Logo-two.png" className="h-7 sm:hidden " alt="logo" /></a>
        <h1 className="text-xl font-bold text-center text-red-700 mb-2">शोक सन्देश 🙏</h1>
       </div>
        
        {/* Search and Date Filters Row */}
        <div className="flex flex-wrap items-center justify-center flex-row gap-2">
          <a href="/"><img src="/lion-Logo-two.png" className="h-7 hidden sm:block" alt="logo" /></a>
          <input
            type="text"
            placeholder="नाम से खोजें..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className={`border-2 rounded-full px-4 py-1.5 text-sm flex-1 !w-24 sm:w-auto max-w-md focus:outline-none focus:border-red-500 shadow-sm ${
              darkMode 
                ? "bg-zinc-700 text-white border-red-500" 
                : "bg-white text-black border-red-300"
            }`}
          />
          <input
            type="date"
            value={selectedDate}
            onChange={e => { setSelectedDate(e.target.value); setPage(1); }}
            className={`border-2 rounded-full px-3 py-1.5 text-sm  focus:outline-none focus:border-red-500 shadow-sm ${
              darkMode 
                ? "bg-zinc-700 text-white border-red-500" 
                : "bg-white text-black border-red-300"
            }`}
            placeholder="तिथि चुनें"
          />
          {selectedDate && (
            <button
              onClick={() => { setSelectedDate(""); setPage(1); }}
              className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-full hover:bg-red-200 transition"
            >
              साफ़ करें
            </button>
          )}
        </div>
      </div>
      
      {/* Scrollable Content Area - Reels Style */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-scroll snap-y snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style>{`
          .flex-1::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className={`flex flex-col items-center justify-center p-12 rounded-xl shadow-sm border ${
              darkMode 
                ? "bg-gradient-to-br from-zinc-800 to-zinc-900 border-gray-700" 
                : "bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200"
            }`}>
  <div className={`w-16 h-16 mb-4 rounded-full flex items-center justify-center ${
    darkMode ? "bg-gray-700" : "bg-gray-200"
  }`}>
    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  </div>
  <h3 className={`text-lg font-semibold mb-2 ${darkMode ? "text-gray-200" : "text-gray-700"}`}>कोई शोक सन्देश नहीं मिला</h3>
  <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-500"}`}>वर्तमान में कोई शोक सन्देश उपलब्ध नहीं है</p>
</div>
          </div>
        ) : (
          <>
            {data.map(item => (
              <div
                key={item._id}
                ref={el => { cardRefs.current[item._id] = el; }}
                className="snap-start h-fit flex items-start justify-center pt-4 px-4"
              >
                <div className="max-w-md w-full">
                  <ShokSandeshCard item={item} onShare={handleShare} />
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Pagination Footer (not fixed; placed in normal flow) */}
      {/* <div className="py-2">
        <div className="flex justify-center gap-3">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-5 py-2 rounded-full bg-red-600 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-700 transition shadow-md"
          >
            पिछला
          </button>
          <span className="px-5 py-2 bg-white rounded-full shadow-md font-semibold text-red-700">
            {page} / {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="px-5 py-2 rounded-full bg-red-600 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-700 transition shadow-md"
          >
            अगला
          </button>
        </div>
      </div> */}

      {/* Share Modal */}
      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        shareLink={shareItem?.link || ""}
        shareText={shareItem?.text || ""}
        darkMode={darkMode}
      />
      
      {/* Scroll message */}
      {showScrollMsg && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-green-600 text-white px-4 py-2 rounded shadow-lg z-50">
          कार्ड पर स्क्रॉल किया गया!
        </div>
      )}
    </div>
  );
}