import axiosInstance from "./axiosConfig";

// Fetch page content by type
export async function getPageByType(type) {
  try {
    // backend endpoints use /api prefix
    const res = await axiosInstance.get(`/pages/type/${type}`);
    return res;
  } catch (err) {
    // Let caller handle error
    throw err;
  }
}

export default { getPageByType };
