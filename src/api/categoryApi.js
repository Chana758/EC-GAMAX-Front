import api from "./axiosClient";
import ENDPOINTS from "./endpoint";

const categoryApi = {
  // -> array of categories
  getCategories: async () => {
    const response = await api.get(ENDPOINTS.CATEGORIES);
    return response.data.data;
  },
  // -> one category
  getBySlug: async (slug) => {
    const response = await api.get(ENDPOINTS.CATEGORY_DETAIL(slug));
    return response.data.data;
  },
};

export default categoryApi;