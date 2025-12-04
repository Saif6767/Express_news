import axiosInstance from "./axiosConfig";

const fetchFaqs = async (page = 1, limit = 20) => {
  const res = await axiosInstance.get(`/faqs?page=${page}&limit=${limit}`);
  // normalize shape: return array of faqs or empty array
  if (res?.data?.success && res?.data?.data?.faqs) {
    return res.data.data.faqs;
  }
  if (res?.data?.faqs) return res.data.faqs;
  return [];
};

export default { fetchFaqs };
