import React, { useContext, useEffect } from "react";
import { ThemeContext } from "../components/ThemeContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCitiesByState,
  fetchStates,
  selectCities,
  selectLocationError,
  selectLocationPagination,
  selectLocationStatus,
  selectStates,
} from "../store/Slices/stateCity";
import {
  setSelectedStates,
  setSelectedCities,
  setSelectedStatesData,
  setSelectedCitiesData,
} from "../store/Slices/stateCity";
import {
  updateUserStates,
  updateUserCities,
  fetchUserProfile,
} from "../store/Slices/stateCity";
import { Check, PlusIcon } from "lucide-react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";

const Image_BaseUrl = import.meta.env.VITE_IMAGE_URL;

function SelectStateCity() {
  const { darkMode } = useContext(ThemeContext);
  // use selected ids from redux slice (persisted by the slice)
  const selectedStateIds = useSelector(
    (state) => state?.location?.selectedStates || []
  );
  const selectedCityIds = useSelector(
    (state) => state?.location?.selectedCities || []
  );
  const [activepage, setActivePage] = React.useState("states");
  const [searchParams, setSearchParams] = useSearchParams();
  const isAuthenticated = useSelector((state) => state.user.isAuthenticated);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const states = useSelector(selectStates);
  const _cities = useSelector(selectCities);
  const status = useSelector(selectLocationStatus);
  const error = useSelector(selectLocationError);
  const _pagination = useSelector(selectLocationPagination);
  const selectedStatesData = useSelector(
    (state) => state.location.selectedStatesData || []
  );
  const selectedCitiesData = useSelector(
    (state) => state.location.selectedCitiesData || []
  );
  // selection updates are dispatched inline where needed

  useEffect(() => {
    // fetch user profile and initialize selections
    dispatch(fetchUserProfile());
    dispatch(fetchStates({ page: 1, limit: 10 }));

    // Wait for states and cities to be loaded
    // If no selection, select all and send to API, then redirect
    if (isAuthenticated) {
      // Wait for states and cities to be loaded
      if (states && states.length > 0 && _cities && _cities.length > 0) {
        // Check if already selected
        const selectedStateIds = JSON.parse(
          localStorage.getItem("selectedStates") || "[]"
        );
        const selectedCityIds = JSON.parse(
          localStorage.getItem("selectedCities") || "[]"
        );
        if (!selectedStateIds.length && !selectedCityIds.length) {
          const allStateIds = states.map((s) => String(s._id));
          const allCityIds = _cities.map((c) => String(c._id));
          dispatch(setSelectedStates(allStateIds));
          dispatch(setSelectedCities(allCityIds));
          dispatch(setSelectedStatesData(states));
          dispatch(setSelectedCitiesData(_cities));
          dispatch(updateUserStates({ stateIds: allStateIds }));
          dispatch(updateUserCities({ cityIds: allCityIds }));
          // Save to localStorage for persistence
          localStorage.setItem("selectedStates", JSON.stringify(allStateIds));
          localStorage.setItem("selectedCities", JSON.stringify(allCityIds));
          localStorage.setItem("selectedStatesData", JSON.stringify(states));
          localStorage.setItem("selectedCitiesData", JSON.stringify(_cities));
          // Redirect to first available state only (no city) using slug
          if (states.length > 0) {
            const firstStateSlug = states[0].slug;
            navigate(`/local/${firstStateSlug}`);
          }
        } else if (selectedStateIds.length > 0) {
          // Already selected, redirect to state-only view using slug
          const firstSelectedState = states.find(
            (s) => s._id === selectedStateIds[0]
          );
          if (firstSelectedState) {
            navigate(`/local/${firstSelectedState.slug}`);
          }
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, isAuthenticated, states, _cities, navigate]);

  if (!isAuthenticated) {
    return (
      <div
        className={`${
          darkMode ? "bg-zinc-900 text-white" : "bg-white text-black"
        } flex flex-col  h-screen`}
      >
        <Navbar />

        <div className="flex-grow flex items-center justify-center p-6">
          <div
            className={`w-full max-w-md mx-auto rounded-lg shadow-md p-6 ${
              darkMode ? "bg-zinc-800 text-white" : "bg-white text-black"
            }`}
          >
            <h2 className="text-xl font-semibold mb-3 text-center">
              आपको लॉग इन करना होगा
            </h2>
            <p className="text-sm text-gray-500 mb-6 text-center">
              इस पृष्ठ तक पहुँचने के लिए कृपया अपने खाते में लॉग इन करें।
            </p>

            <div className="flex flex-col gap-3">
              <Link
                to="/signup"
                className="w-full inline-flex justify-center items-center gap-2 px-4 py-2 bg-[#FF0009] hover:bg-[#FF0009] text-white rounded-md font-medium"
                aria-label="लॉगिन करें"
              >
                लॉगिन करें
              </Link>

              <Link
                to="/"
                className={`w-full inline-flex justify-center items-center gap-2 px-4 py-2 rounded-md font-medium ${
                  darkMode
                    ? "bg-transparent border border-zinc-700 text-white hover:bg-zinc-800"
                    : "bg-transparent border border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
                aria-label="बाद में जारी रखें"
              >
                बाद में जारी रखें
              </Link>

              <p className="text-xs text-center text-gray-400 mt-2">
                सुरक्षित अनुभव के लिए लॉगिन करने की सलाह दी जाती है।
              </p>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    );
  }

  // If authenticated, nothing to show (auto-redirect handled above)
  return null;
}

export default SelectStateCity;
