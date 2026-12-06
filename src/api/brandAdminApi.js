import api from './axiosClient';

// Admin > Brands. The list is short, so it comes back whole (no pages).
const brandAdminApi = {
  list: async (params = {}) => (await api.get('/admin/brands', { params })).data.data ?? [],
  create: async (payload) => (await api.post('/admin/brands', payload)).data.data,
  update: async (id, payload) => (await api.put(`/admin/brands/${id}`, payload)).data.data,
  remove: async (id) => (await api.delete(`/admin/brands/${id}`)).data,

  // logo picture (folder "brands") -> { path: '/storage/brands/x.png', url }
  uploadLogo: async (file) => {
    const form = new FormData();
    form.append('image', file);
    form.append('folder', 'brands');
    return (await api.post('/admin/uploads/image', form)).data.data;
  },
  // remove an uploaded logo nobody uses (the API refuses if a brand still uses it)
  deleteImage: async (path) => (await api.delete('/admin/uploads/image', { data: { path } })).data,
};

export default brandAdminApi;
