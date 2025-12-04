import React, { useEffect, lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "./components/ThemeContext";
import ScrollToTop from "./components/ScrollToTop";
import PageTransition from "./components/PageTransition";
import { Bounce, ToastContainer } from "react-toastify";
import { useDispatch } from "react-redux";
import { getProfile } from "./store/Slices/authSlice";

// Lazy load all page components
const Home = lazy(() => import("./pages/Home/Home"));
const VideoSection = lazy(() => import("./pages/VideoSection/VideoSection"));
const Searchbar = lazy(() => import("./pages/Searchbar/Searchbar"));
const WebStory = lazy(() => import("./pages/WebStory/WebStory"));
const FAQ = lazy(() => import("./pages/FAQ/FAQ"));
const Signup = lazy(() => import("./pages/Signup/Signup"));
const Local = lazy(() => import("./pages/local/Local"));
const Sports = lazy(() => import("./pages/Sports/Sports"));
const BiharElection = lazy(() => import("./pages/BiharElection/BiharElection"));
const BhaskarKhaas = lazy(() => import("./pages/BhaskarKhaas/BhaskarKhaas"));
const Cricket = lazy(() => import("./pages/Cricket/Cricket"));
const DBOriginal = lazy(() => import("./pages/DBOriginal/DBOriginal"));
const Entertainment = lazy(() => import("./pages/Entertainment/Entertainment"));
const Career = lazy(() => import("./pages/Career/Career"));
const Business = lazy(() => import("./pages/Business/Business"));
const Lifestyle = lazy(() => import("./pages/Lifestyle/Lifestyle"));
const Jeevanmantra = lazy(() => import("./pages/Jeevanmntra/Jeevanmantra"));
const Women = lazy(() => import("./pages/Women/Women"));
const National = lazy(() => import("./pages/National/National"));
const Internationa = lazy(() => import("./pages/International/International"));
const Rashifal = lazy(() => import("./pages/Rashifal/Rashifal"));
const Techauto = lazy(() => import("./pages/TeachAuto/Techauto"));
const Nofakenews = lazy(() => import("./pages/NoFakeNews/Nofakenews"));
const Opinion = lazy(() => import("./pages/Opinion/Opinion"));
const Madhurima = lazy(() => import("./pages/Madhurima/Madhurima"));
const Magazine = lazy(() => import("./pages/Magazine/Magazine"));
const Happylife = lazy(() => import("./pages/Happylife/Happylife"));
const Utility = lazy(() => import("./pages/Utility/Utility"));
const OTPVerify = lazy(() => import("./components/OTPVerify"));
const Account = lazy(() => import("./components/Account"));
const ProfileEditPage = lazy(() => import("./pages/ProfileEdit/ProfileEditPage"));
const EPaper = lazy(() => import("./pages/E-paper/Epaper"));
const Magzinee = lazy(() => import("./pages/Magzinee-paper/Magzinee"));
const ArticalsByCategory = lazy(() => import("./pages/Category"));
const ArticleDetail = lazy(() => import("./pages/ArticalDetails"));
const MagazineDetails = lazy(() => import("./pages/Magzinee-paper/MagazineDetails"));
const TrendingTopicsPage = lazy(() => import("./pages/TrendingTopicsPage"));
const SelectStateCity = lazy(() => import("./pages/SelectStateCity"));
const ArticlesByStateCity = lazy(() => import("./pages/ArticalsByStateCity"));
const UserPosts = lazy(() => import("./pages/UserPosts"));
const Prices = lazy(() => import("./pages/Prices/Prices"));
const EPaperDetail = lazy(() => import("./pages/E-paper/EPaperDetail"));
const CreatePostPage = lazy(() => import("./pages/CreatePost"));
const StaticPage = lazy(() => import("./pages/StaticPage"));
const ShokSandesh = lazy(() => import("./pages/ShokSandesh"));
const TalkShow = lazy(() => import("./pages/TalkShow"));

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-white dark:bg-black">
    <div className="text-center">
      <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-red-600 border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
      <p className="mt-4 text-gray-600 dark:text-gray-400">लोड हो रहा है...</p>
    </div>
  </div>
);

// Animated Routes wrapper - must be inside Router to use useLocation
const AnimatedRoutes = () => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/:category" element={<PageTransition><ArticalsByCategory /></PageTransition>} />
        <Route path="/topics/:topic" element={<PageTransition><TrendingTopicsPage /></PageTransition>} />
        <Route
          path="/local/:state/:city"
          element={<PageTransition><ArticlesByStateCity /></PageTransition>}
        />
        <Route path="//talkshow" element={<PageTransition><TalkShow /></PageTransition>} />
        <Route path="/local/:state" element={<PageTransition><ArticlesByStateCity /></PageTransition>} />
        <Route path="/:category/:id" element={<PageTransition><ArticleDetail /></PageTransition>} />
        <Route path="/select-state-city" element={<PageTransition><SelectStateCity /></PageTransition>} />

        <Route path="/videos" element={<PageTransition><VideoSection /></PageTransition>} />
        <Route path="/e-paper/magzine" element={<PageTransition><Magzinee /></PageTransition>} />
        <Route path="/magazine/:id" element={<PageTransition><MagazineDetails /></PageTransition>} />
        <Route path="/search" element={<PageTransition><Searchbar /></PageTransition>} />
        <Route path="/web-stories" element={<PageTransition><WebStory /></PageTransition>} />
        <Route path="/e-paper" element={<PageTransition><EPaper /></PageTransition>} />
        <Route path="/faq" element={<PageTransition><FAQ /></PageTransition>} />
        <Route path="/page/:type" element={<PageTransition><StaticPage /></PageTransition>} />
        <Route path="/signup" element={<PageTransition><Signup /></PageTransition>} />
        <Route path="/otp-verify" element={<PageTransition><OTPVerify /></PageTransition>} />
        <Route path="/price" element={<PageTransition><Prices /></PageTransition>} />
        <Route path="/epapers/:id" element={<PageTransition><EPaperDetail /></PageTransition>} />

        <Route path="/account-settings" element={<PageTransition><Account /></PageTransition>} />
        <Route path="/profile-edit" element={<PageTransition><ProfileEditPage /></PageTransition>} />
        <Route path="/bhaskar-khaas" element={<PageTransition><BhaskarKhaas /></PageTransition>} />
        <Route path="/sports/cricket" element={<PageTransition><Cricket /></PageTransition>} />
        <Route path="/rashifal" element={<PageTransition><Rashifal /></PageTransition>} />
        <Route path="/create-post" element={<PageTransition><CreatePostPage /></PageTransition>} />
        <Route path="/shok-sandesh" element={<PageTransition><ShokSandesh /></PageTransition>} />
        <Route
          path="/shoksandesh/:id"
          element={<PageTransition><ShokSandesh scrollToIdFromUrl={true} /></PageTransition>}
        />
        <Route
          path="/shoksandesh/:id/view"
          element={<PageTransition><ShokSandesh singleView={true} /></PageTransition>}
        />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getProfile());
  }, [dispatch]);
  return (
    <ThemeProvider>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />
      <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white transition-colors duration-300">
        <Router>
          <ScrollToTop />
          <Suspense fallback={<LoadingFallback />}>
            <AnimatedRoutes />
          </Suspense>
        </Router>
      </div>
    </ThemeProvider>
  );
};

export default App;
