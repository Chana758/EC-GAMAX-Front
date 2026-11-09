import api from './axiosClient';

// baseURL = .../api/v1  ->  /admin/categories
const categoryAdminApi = {
  list: async (params = {}) => {
    const res = await api.get('/admin/categories', { params });
    return { items: res.data.data, meta: res.data.meta };
  },
  create: async (payload) => (await api.post('/admin/categories', payload)).data.data,
  update: async (id, payload) => (await api.put(`/admin/categories/${id}`, payload)).data.data,
  remove: async (id) => (await api.delete(`/admin/categories/${id}`)).data,
};

export default categoryAdminApi;