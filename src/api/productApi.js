import api from './axiosClient';
import ENDPOINTS from './endpoint';
const productApi = {
  list: async (params = {}) => {
    const res = await api.get(ENDPOINTS.PRODUCTS, { params });
    return { items: res.data.data, meta: res.data.meta };
  },
  getBySlug: async (slug) => {
    const res = await api.get(ENDPOINTS.PRODUCT_DETAIL(slug));
    return res.data.data;
  },
  brands: async () => (await api.get(ENDPOINTS.BRANDS)).data.data,
};

export default productApi;