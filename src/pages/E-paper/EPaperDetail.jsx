import React, {
  useContext,
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ThemeContext } from "../../components/ThemeContext.jsx";
import axiosInstance from "../../services/axiosConfig.js";
import { GrPrevious, GrNext } from "react-icons/gr";
import { FaPlus, FaMinus } from "react-icons/fa";
import {
  RotateCcw,
  ChevronDown,
  Download,
  Share2,
  ZoomIn,
  ZoomOut,
  User,
  ChevronUp,
  Sun,
  Moon,
  Mail,
  Settings,
  LogOut,
  BookOpen,
  ChevronLeft,
} from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import { useSelector, useDispatch } from "react-redux";
import {
  clearCredentials,
  selectCurrentUser,
  selectIsAuthenticated,
} from "../../store/Slices/authSlice";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar.jsx";
import lionLogo from "/lion-logo.png";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "/pdf.worker.min.mjs",
  import.meta.url
).toString();

const IMAGE_URL = import.meta.env.VITE_IMAGE_URL;

function EPaperDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  /* ------------------------------------------------------------------ *
   *  STATE
   * ------------------------------------------------------------------ */
  const [epaper, setEpaper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isPdf, setIsPdf] = useState(false);
  const [pdfNumPages, setPdfNumPages] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfLoadError, setPdfLoadError] = useState("");
  const [pageRenderBaseWidth, setPageRenderBaseWidth] = useState(800);
  const viewerRef = useRef(null);
  const isDraggingRef = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showSocialShareModal, setShowSocialShareModal] = useState(false);
  const [sharePreview, setSharePreview] = useState(null);
  const [previewImageUrl, setPreviewImageUrl] = useState(null);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [lastPinchDistance, setLastPinchDistance] = useState(null);

  /* ------------------------------------------------------------------ *
   *  FETCH EPAPER
   * ------------------------------------------------------------------ */
  useEffect(() => {
    const fetchEpaper = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get(`/epapers/${id}`);

        if (res.data?.success && res.data?.epaper) {
          setEpaper(res.data.epaper);
        } else if (res.data?.data) {
          setEpaper(res.data.data);
        } else {
          setError("e-paper नहीं मिला।");
        }
      } catch (err) {
        console.error(err);
        setError("डेटा लोड करने में त्रुटि हुई।");
      } finally {
        setLoading(false);
      }
    };
    fetchEpaper();
  }, [id]);

  /* ------------------------------------------------------------------ *
   *  DETECT PDF vs IMAGE PAGES
   * ------------------------------------------------------------------ */
  useEffect(() => {
    if (!epaper) return;

    const urls = [];
    if (epaper.fileUrl) urls.push(epaper.fileUrl);
    if (epaper.pdfUrl) urls.push(epaper.pdfUrl);
    if (epaper.pages?.length)
      epaper.pages.forEach((p) => p?.fileUrl && urls.push(p.fileUrl));

    const pdfCandidate = urls.find((u) =>
      typeof u === "string" ? /\.pdf($|\?|#)/i.test(u) : false
    );

    const normalize = (u) => {
      if (!u) return null;
      if (/^https?:\/\//i.test(u) || u.startsWith("//")) return u;
      if (u.startsWith("/")) return `${IMAGE_URL}${u}`;
      return `${IMAGE_URL}/${u}`;
    };

    if (pdfCandidate) {
      setIsPdf(true);
      setPdfUrl(normalize(pdfCandidate));
      setCurrentPage(0);
    } else {
      setIsPdf(false);
    }
  }, [epaper]);

  const pdfOptions = useMemo(() => ({ cMapUrl: "cmaps/", cMapPacked: true }), []);

  /* ------------------------------------------------------------------ *
   *  DRAG-TO-PAN (mouse + touch)
   * ------------------------------------------------------------------ */
  const onDragStart = (e) => {
    const el = viewerRef.current;
    if (!el) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    isDraggingRef.current = true;
    setIsDragging(true);
    dragStart.current = {
      x: clientX,
      y: clientY,
      scrollLeft: el.scrollLeft,
      scrollTop: el.scrollTop,
    };
    document.body.style.userSelect = "none";
    el.style.cursor = "grabbing";
  };
  const onDragMove = (e) => {
    if (!isDraggingRef.current) return;
    const el = viewerRef.current;
    if (!el) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const dx = clientX - dragStart.current.x;
    const dy = clientY - dragStart.current.y;
    el.scrollLeft = dragStart.current.scrollLeft - dx;
    el.scrollTop = dragStart.current.scrollTop - dy;
    e.preventDefault();
  };
  const onDragEnd = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
    const el = viewerRef.current;
    if (el) el.style.cursor = zoomLevel !== 1 ? "grab" : "default";
    document.body.style.userSelect = "";
  };
  useEffect(() => {
    const el = viewerRef.current;
    if (el) el.style.cursor = zoomLevel !== 1 ? (isDragging ? "grabbing" : "grab") : "default";
  }, [zoomLevel, isDragging]);

  /* ------------------------------------------------------------------ *
   *  RESPONSIVE BASE WIDTH
   * ------------------------------------------------------------------ */
  useEffect(() => {
    const update = () => {
      const el = viewerRef.current;
      if (el) setPageRenderBaseWidth(Math.max(400, el.clientWidth - 40));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  /* ------------------------------------------------------------------ *
   *  ZOOM HANDLERS
   * ------------------------------------------------------------------ */
  const handleZoomIn = () => setZoomLevel((v) => Math.min(v + 0.2, 3));
  const handleZoomOut = () => setZoomLevel((v) => Math.max(v - 0.2, 1));
  const handleResetZoom = () => setZoomLevel(1);

  /* ------------------------------------------------------------------ *
   *  PAGE HELPERS
   * ------------------------------------------------------------------ */
  const totalPages = isPdf
    ? pdfNumPages || 0
    : epaper?.pages?.length || 0;

  const getVisiblePages = (total, curIdx) => {
    if (!total || total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const cur = curIdx + 1;
    const pages = [1];
    let start = Math.max(2, cur - 2);
    let end = Math.min(total - 1, cur + 2);
    if (start > 2) pages.push("...");
    for (let p = start; p <= end; p++) pages.push(p);
    if (end < total - 1) pages.push("...");
    pages.push(total);
    return pages;
  };

  const handleJumpToPage = () => {
    const max = totalPages || 1;
    const input = prompt(`Jump to page (1 - ${max}):`, String(currentPage + 1));
    if (!input) return;
    const p = parseInt(input, 10);
    if (p >= 1 && p <= max) setCurrentPage(p - 1);
    else toast.error("अमान्य पेज संख्या");
  };

  /* ------------------------------------------------------------------ *
   *  SHARE PREVIEW BUILDER
   * ------------------------------------------------------------------ */
  const buildSharePreview = useCallback(async () => {
    let imgUrl = "/lion-logo.png";
    if (isPdf && pdfUrl) imgUrl = await getPdfPageImage(pdfUrl);
    else if (epaper?.pages?.[0]?.fileUrl)
      imgUrl = `${IMAGE_URL}/${epaper.pages[0].fileUrl}`;

    const cityName = epaper.city?.name || epaper.publicationName || epaper.title || "Lion Express";
    const dateStr = epaper.publicationDate
      ? new Date(epaper.publicationDate).toLocaleDateString("hi-IN")
      : "";
    const title = epaper.title || epaper.publicationName || "LionExpress ई-पेपर";
    const link = window.location.href;

    const previewImg = await generateSharePreviewImage({
      logoUrl: lionLogo,
      cityName,
      date: dateStr,
      imgUrl,
      title,
      link,
    });

    return { previewImg, cityName, date: dateStr, title, link };
  }, [epaper, isPdf, pdfUrl]);

  const generateSharePreviewImage = async ({
    logoUrl,
    cityName,
    date,
    imgUrl,
    title,
    link,
  }) => {
    const load = (src) =>
      new Promise((res, rej) => {
        const i = new Image();
        i.crossOrigin = "anonymous";
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = src;
      });

    const w = 600, h = 800;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);

    try {
      const logo = await load(logoUrl);
      ctx.drawImage(logo, 30, 20, 60, 60);
    } catch {}

    ctx.font = "bold 22px sans-serif";
    ctx.fillStyle = "#222";
    ctx.textAlign = "left";
    ctx.fillText(cityName, 110, 45);
    ctx.font = "16px sans-serif";
    ctx.fillStyle = "#444";
    ctx.fillText(date, 110, 75);

    try {
      const page = await load(imgUrl);
      ctx.drawImage(page, 30, 100, 540, 350);
    } catch {
      ctx.fillStyle = "#eee";
      ctx.fillRect(30, 100, 540, 350);
      ctx.font = "bold 24px sans-serif";
      ctx.fillStyle = "#888";
      ctx.textAlign = "center";
      ctx.fillText("No Image", w / 2,  275);
    }

    ctx.font = "18px sans-serif";
    ctx.fillStyle = "#222";
    ctx.textAlign = "left";
    ctx.fillText(cityName, 30, 470);
    ctx.font = "bold 20px sans-serif";
    ctx.fillStyle = "#d97706";
    ctx.fillText(title, 30, 500);
    ctx.font = "16px sans-serif";
    ctx.fillStyle = "#222";
    ctx.fillText(
      `${cityName} के Lion Express के ${date} एडिशन की यह खबर जरूर पढ़ें।`,
      30,
      530
    );
    ctx.font = "16px monospace";
    ctx.fillStyle = "#2563eb";
    ctx.fillText(link, 30, 560);

    return canvas.toDataURL("image/png");
  };

  const getPdfPageImage = async (pdfUrl) => {
    const pdfjsLib = await import("pdfjs-dist/build/pdf");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    const pdf = await pdfjsLib.getDocument(pdfUrl).promise;
    const page = await pdf.getPage(1);
    const vp = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement("canvas");
    canvas.width = vp.width;
    canvas.height = vp.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
    return canvas.toDataURL("image/png");
  };

  /* ------------------------------------------------------------------ *
   *  SHARE HANDLER
   * ------------------------------------------------------------------ */
  const openShareModal = async () => {
    setGeneratingImage(true);
    const preview = await buildSharePreview();
    setPreviewImageUrl(preview.previewImg);
    setSharePreview(preview);
    setShowShareModal(true);
    setGeneratingImage(false);
  };

  /* ------------------------------------------------------------------ *
   *  SHARE TO PLATFORM (WhatsApp = Text + Clickable Link)
   * ------------------------------------------------------------------ */
  const shareToPlatform = useCallback(
    async (platform) => {
      if (!sharePreview) return;

      const { title, link, cityName, date } = sharePreview;

      // Professional share text with CTA
      const text = `${cityName} – ${date}\n${title}\n\nपूर्ण ई-पेपर पढ़ने के लिए नीचे दिए लिंक पर क्लिक करें\n${link}`;

      if (platform === "whatsapp") {
        const encodedText = encodeURIComponent(text);
        const whatsappUrl = `https://wa.me/?text=${encodedText}`;
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        return;
      }

      const encodedText = encodeURIComponent(`${cityName} – ${date}\n${title}`);
      const encodedUrl = encodeURIComponent(link);

      const map = {
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
        linkedin: `https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodeURIComponent(title)}&summary=${encodedText}`,
        gmail: `mailto:?subject=${encodeURIComponent(title)}&body=${encodedText}%0A${encodedUrl}`,
        outlook: `https://outlook.live.com/mail/0/deeplink/compose?subject=${encodeURIComponent(title)}&body=${encodedText}%0A${encodedUrl}`,
        teams: `https://teams.microsoft.com/share?href=${encodedUrl}&msgText=${encodedText}`,
      };

      const target = map[platform];
      if (target) window.open(target, "_blank", "noopener,noreferrer");
    },
    [sharePreview]
  );

  /* ------------------------------------------------------------------ *
   *  LOGOUT
   * ------------------------------------------------------------------ */
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      dispatch(clearCredentials());
      toast.success("लॉग आउट हो गया");
      navigate("/");
    } catch (e) {
      toast.error("लॉग आउट में त्रुटि");
    } finally {
      setIsLoggingOut(false);
    }
  };

  /* ------------------------------------------------------------------ *
   *  RENDER CALCULATIONS
   * ------------------------------------------------------------------ */
  const targetRenderWidth = Math.max(200, Math.round(pageRenderBaseWidth * zoomLevel));
  const goback = () => navigate(-1);

  if (loading) return <p className="text-center p-4">लोड हो रहा है...</p>;
  if (error) return <p className="text-center text-red-500 p-4">{error}</p>;
  if (!epaper) return <p className="text-center text-gray-500 p-4">e-paper नहीं मिला।</p>;

  /* ------------------------------------------------------------------ *
   *  JSX
   * ------------------------------------------------------------------ */
  return (
    <div className={`min-h-screen relative transition-colors duration-300 ${darkMode ? "bg-zinc-900 text-white" : "bg-gray-50 text-black"}`}>
      {/* <Navbar /> */}
      {/* TOP BAR */}
      <nav className={`sticky top-0 z-[99999] w-full backdrop-blur-sm shadow-sm ${darkMode ? "bg-zinc-900" : "bg-white"}`}>
        <div className="max-w-full mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex gap-1 items-center">
            <div onClick={goback}>
              <ChevronLeft className="h-5 w-5" />
            </div>
            <span className="text-gray-500 hidden sm:flex">वापस जाएँ</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center border h-10 border-black/40 rounded-sm overflow-hidden">
              <button onClick={handleZoomOut} className="px-2 border-r h-full border-black/40 hover:bg-gray-200" title="Zoom out">
                <ZoomOut className="w-6 h-6" />
              </button>
              <div className="px-3 py-1 text-sm font-semibold">Zoom</div>
              <button onClick={handleZoomIn} className="px-2 py-1 hover:bg-gray-200 border-l h-full border-black/40" title="Zoom in">
                <ZoomIn className="w-6 h-6" />
              </button>
            </div>

            <button
              onClick={() => {
                if (isPdf && pdfUrl) {
                  const a = document.createElement("a");
                  a.href = pdfUrl;
                  a.download = pdfUrl.split("/").pop() || "epaper.pdf";
                  a.click();
                } else if (!isPdf && epaper?.pages?.[currentPage]?.fileUrl) {
                  const img = `${IMAGE_URL}/${epaper.pages[currentPage].fileUrl}`;
                  const a = document.createElement("a");
                  a.href = img;
                  a.download = img.split("/").pop() || `page-${currentPage + 1}.jpg`;
                  a.click();
                } else toast.error("डाउनलोड के लिए फ़ाइल उपलब्ध नहीं");
              }}
              className="p-2 rounded-full hover:bg-gray-200"
              title="Download"
            >
              <Download className="w-7 h-7" />
            </button>

            <button
              onClick={openShareModal}
              disabled={generatingImage}
              className="p-2 rounded-full hover:bg-gray-200"
              title="Share"
            >
              <Share2 className="w-7 h-6" />
            </button>

            <div className="relative">
              <button
                className="p-2 rounded-full hover:bg-gray-200 flex items-center gap-1"
                onClick={() => setShowUserModal((v) => !v)}
              >
                <User className="w-6 h-6" />
                {showUserModal ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showUserModal && (
                <div className={`absolute right-0 mt-2 w-64 ${darkMode ? "bg-zinc-800 text-white" : "bg-white text-black"} shadow-lg rounded-md z-50 p-4`}>
                  {isAuthenticated ? (
                    <>
                      <div className="flex flex-col mb-3">
                        <span className="font-semibold">{user?.fullName ?? "अतिथि"}</span>
                        <span className="text-sm">{user?.phone ? `+91 ${user.phone}` : "फ़ोन नहीं"}</span>
                      </div>
                      <hr className={`mb-3 ${darkMode ? "border-zinc-700" : "border-gray-300"}`} />
                      <button onClick={() => { setShowUserModal(false); navigate("/account-settings"); }} className="w-full text-left py-2 flex items-center justify-between hover:bg-gray-200 rounded">
                        खाता सेटिंग्स <Settings className="w-4 h-4" />
                      </button>
                      <button onClick={toggleTheme} className="w-full text-left py-2 flex items-center justify-between hover:bg-gray-200 rounded">
                        {darkMode ? "लाइट मोड" : "डार्क मोड"} {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                      </button>
                      <button onClick={handleLogout} disabled={isLoggingOut} className="w-full text-left py-2 flex items-center justify-between text-red-500 hover:text-red-600 rounded">
                        लॉग आउट <LogOut className="w-4 h-4" />
                      </button>
                      <button onClick={() => { setShowUserModal(false); navigate("/user-posts"); }} className="w-full text-left py-2 flex items-center justify-between hover:bg-gray-200 rounded mt-2">
                        मेरी पोस्ट <BookOpen className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between py-2">
                        <span>मेरी प्रोफ़ाइल</span>
                        <Link to="/signup" onClick={() => setShowUserModal(false)} className="px-2 py-1 bg-[#FF0009] text-white rounded text-xs">
                          Signup
                        </Link>
                      </div>
                      <button onClick={toggleTheme} className="w-full text-left py-2 flex items-center justify-between hover:bg-gray-200 rounded mt-2">
                        {darkMode ? "लाइट मोड" : "डार्क मोड"} {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                      </button>
                      <button onClick={() => { setShowUserModal(false); navigate("/user-posts"); }} className="w-full text-left py-2 flex items-center justify-between hover:bg-gray-200 rounded mt-2">
                        मेरी पोस्ट <BookOpen className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <div className="mt-3 border-t pt-2">
                    <a href="mailto:feedback@example.com?subject=Website Feedback" className="flex items-center justify-between w-full text-sm font-semibold hover:text-[#FF0009]" onClick={() => setShowUserModal(false)}>
                      फीडबैक देंं <Mail className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* TITLE */}
      <div className="max-w-6xl mx-auto px-3 mt-2">
        <h1 className={`text-xl font-bold mb-1 ${darkMode ? "text-white" : "text-black"}`}>
          {epaper.publicationName || epaper.title || "Unknown e-paper"}
        </h1>
        <p className={`text-xs mb-4 ${darkMode ? "text-gray-400" : "text-gray-700"}`}>
          प्रकाशन तिथि: {epaper.publicationDate ? new Date(epaper.publicationDate).toLocaleDateString("hi-IN") : "-"}
        </p>
      </div>

      {/* PAGE VIEWER */}
      <div className="max-w-full mx-auto">
        {isPdf ? (
          <div className={`rounded-lg overflow-hidden shadow-lg mx-auto relative ${darkMode ? "bg-gray-900" : "bg-white"}`}>
            <div
              ref={viewerRef}
              onMouseDown={onDragStart}
              onMouseMove={onDragMove}
              onMouseUp={onDragEnd}
              onMouseLeave={onDragEnd}
              onTouchStart={onDragStart}
              onTouchMove={(e) => { onDragMove(e); onTouchPinch(e); }}
              onTouchEnd={(e) => { onDragEnd(e); onTouchPinchEnd(e); }}
              className="relative w-auto h-[calc(100vh-150px)] overflow-auto hide-scrollbar-element flex items-start justify-center"
              style={{ fontSize: 0, lineHeight: 0 }}
            >
              {pdfUrl && (
                <Document
                  file={pdfUrl}
                  onLoadSuccess={({ numPages }) => { setPdfNumPages(numPages); setPdfLoadError(""); }}
                  onLoadError={(e) => setPdfLoadError(e?.message ?? "PDF लोड त्रुटि")}
                  loading="PDF लोड हो रहा है..."
                  options={pdfOptions}
                >
                  {pdfNumPages ? (
                    <div style={{ padding: 8 }}>
                      <Page pageNumber={currentPage + 1} renderMode="canvas" width={targetRenderWidth} renderTextLayer={false} renderAnnotationLayer={false} />
                    </div>
                  ) : (
                    <div className="p-6 text-sm">{pdfLoadError || "पेज गिनती..."}</div>
                  )}
                </Document>
              )}
            </div>
            <div className={`p-2 text-center text-sm ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
              पेज {pdfNumPages ? currentPage + 1 : 0} / {pdfNumPages || "-"}
            </div>
          </div>
        ) : epaper?.pages?.[currentPage] ? (
          <div
            ref={viewerRef}
            onMouseDown={onDragStart}
            onMouseMove={onDragMove}
            onMouseUp={onDragEnd}
            onMouseLeave={onDragEnd}
            onTouchStart={onDragStart}
            onTouchMove={(e) => { onDragMove(e); onTouchPinch(e); }}
            onTouchEnd={(e) => { onDragEnd(e); onTouchPinchEnd(e); }}
            className={`relative max-w-full min-h-screen 2xl:max-w-[90%] mx-auto overflow-auto hide-scrollbar-element flex items-start ${zoomLevel === 1 ? "justify-center" : "justify-start"}`}
            style={{ cursor: zoomLevel !== 1 ? "grab" : "default" }}
          >
            <div style={{ width: targetRenderWidth, minHeight: "100vh" }}>
              <img
                src={`${IMAGE_URL}/${epaper.pages[currentPage].fileUrl}`}
                alt={`पेज ${currentPage + 1}`}
                className="block w-full h-auto object-contain"
              />
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-500">कोई पेज उपलब्ध नहीं।</p>
        )}
      </div>

      {/* BOTTOM PAGINATION */}
      <div className={`fixed bottom-0 w-full ${darkMode ? "bg-zinc-900 text-white" : "bg-white"} p-3 shadow-lg`}>
        <div className="flex justify-center items-center gap-1">
          <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 0))} disabled={currentPage === 0} className={`px-3 py-1 rounded-full ${currentPage === 0 ? "text-gray-400 cursor-not-allowed" : "text-gray-600 hover:bg-gray-100"}`}>
            ‹
          </button>
          {getVisiblePages(totalPages, currentPage).map((p, i) =>
            p === "..." ? (
              <span key={i} className="px-2 text-gray-400">…</span>
            ) : (
              <button
                key={p}
                onClick={() => setCurrentPage(p - 1)}
                className={`w-8 h-8 rounded-full mx-1 transition-all ${
                  currentPage === p - 1
                    ? "bg-[#FF0009]/20 text-[#FF0009] border border-[#FF0009]/60"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {p}
              </button>
            )
          )}
          <button onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages - 1))} disabled={currentPage >= totalPages - 1} className={`px-3 py-1 rounded-full ${currentPage >= totalPages - 1 ? "text-gray-400 cursor-not-allowed" : "text-gray-600 hover:bg-gray-100"}`}>
            ›
          </button>
        </div>
      </div>

      {/* LEFT / RIGHT ARROWS */}
      <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 0))} disabled={currentPage === 0} className={`fixed left-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center z-20 ${currentPage === 0 ? "bg-gray-500 cursor-not-allowed" : "bg-[#FF0009] hover:bg-[#FF0009] text-white"}`}>
        <GrPrevious size={30} />
      </button>
      <button onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages - 1))} disabled={currentPage === totalPages - 1} className={`fixed right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center z-20 ${currentPage === totalPages - 1 ? "bg-gray-500 cursor-not-allowed" : "bg-[#FF0009] hover:bg-[#FF0009] text-white"}`}>
        <GrNext size={30} />
      </button>

      {/* SHARE MODAL */}
      {showShareModal && sharePreview && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[999999] p-4 animate-in fade-in duration-200">
          <div className={`rounded-2xl shadow-2xl p-8 max-w-md w-full relative transform transition-all ${darkMode ? "bg-zinc-800/90 border border-zinc-700" : "bg-gradient-to-br from-white to-gray-50"}`}>
            <button 
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 transition-all duration-200 hover:rotate-90" 
              onClick={() => { setShowShareModal(false); setPreviewImageUrl(null); }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="relative mb-6 group">
              <img 
                src={previewImageUrl} 
                alt="Preview" 
                className={`w-full h-64 object-contain rounded-xl transition-transform duration-300 group-hover:scale-[1.02] ${darkMode ? "border-2 border-zinc-700 bg-zinc-900 shadow-lg" : "border-2 border-gray-200 bg-white shadow-lg"}`} 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>

            <div className="text-center mb-6 space-y-2">
              <h3 className="font-bold text-2xl text-gray-800 leading-tight">{sharePreview.title}</h3>
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="font-medium">{sharePreview.cityName}</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>{sharePreview.date}</span>
              </div>
            </div>

            <div className={`${darkMode ? "bg-zinc-700/60 rounded-xl p-4 mb-6 border border-zinc-600" : "bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 mb-6 border border-blue-100"}`}>
              <a 
                href={sharePreview.link} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-xs text-blue-600 break-all hover:text-blue-700 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                <span className="truncate">{sharePreview.link}</span>
              </a>
            </div>

            <div className=" flex gap-3">
              <a 
                href={previewImageUrl} 
                download="lionexpress-epaper-preview.png" 
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold hover:shadow-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-[1.02]"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>डाउनलोड करें
              </a>

              <button 
                className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold shadow-lg hover:shadow-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-[1.02]" 
                onClick={() => setShowSocialShareModal(true)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                शेयर करें
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SOCIAL SHARE MODAL */}
      {showSocialShareModal && sharePreview && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[999999] p-4 animate-in fade-in duration-200">
          <div className={`rounded-2xl shadow-2xl p-4 max-w-md w-full relative transform transition-all ${darkMode ? "bg-zinc-800/90 border border-zinc-700" : "bg-gradient-to-br from-white to-gray-50"}`}>
            <button 
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 transition-all duration-200 hover:rotate-90" 
              onClick={() => setShowSocialShareModal(false)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center mb-6">
              {/* <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div> */}
              <h3 className="font-bold text-2xl text-gray-800 mb-2">शेयर करें</h3>
              <p className="text-gray-600 text-sm">अपने दोस्तों और परिवार के साथ साझा करें</p>
            </div>

            <div className={`rounded-xl p-4 mb-6 border ${darkMode ? "border-zinc-600" : "border-blue-100"} ${darkMode ? "bg-zinc-700/60" : "bg-gradient-to-r from-blue-50 to-purple-50"}`}>
              <div className="font-semibold text-gray-800 mb-1 text-sm">{sharePreview.title}</div>
              <div className="text-xs text-gray-600 flex items-center gap-2 mb-1">
                <span>{sharePreview.cityName}</span>
                <span>•</span>
                <span>{sharePreview.date}</span>
              </div>
              <a 
                href={sharePreview.link} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-xs text-blue-600 hover:text-blue-700 transition-colors truncate block"
              >
                {sharePreview.link}
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { p: "whatsapp", icon: "whatsapp.svg", label: "WhatsApp", color: "hover:bg-green-50" },
                { p: "facebook", icon: "facebook.svg", label: "Facebook", color: "hover:bg-blue-50" },
                { p: "twitter", icon: "twitter.svg", label: "Twitter", color: "hover:bg-sky-50" },
                { p: "linkedin", icon: "linkedin.svg", label: "LinkedIn", color: "hover:bg-blue-50" },
                { p: "gmail", icon: "gmail.svg", label: "Gmail", color: "hover:bg-red-50" },
                { p: "outlook", icon: "microsoftoutlook.svg", label: "Outlook", color: "hover:bg-blue-50" },
              ].map(({ p, icon, label, color }) => (
                <button 
                  key={p} 
                  onClick={() => shareToPlatform(p)} 
                  className={`flex flex-col items-center p-4 rounded-xl border border-gray-200 ${color} transition-all duration-200 transform hover:scale-105 hover:shadow-md group`}
                >
                  <div className="w-12 h-12 flex items-center justify-center mb-2 rounded-full bg-white shadow-sm group-hover:shadow-md transition-shadow">
                    <img 
                      src={`https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/${icon}`} 
                      alt={label} 
                      className="w-7 h-7" 
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-700">{label}</span>
                </button>
              ))}
            </div>

            <button 
              className="w-full py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-all duration-200" 
              onClick={() => setShowSocialShareModal(false)}
            >
              बंद करें
            </button>
          </div>
        </div>
      )}
     </div>
   );
 }
 
 export default EPaperDetail;