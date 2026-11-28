import api from './axiosClient';

// baseURL = .../api/v1  ->  /admin/banners
const bannerAdminApi = {
  // every banner, in home page order (no pagination: a shop has a handful)
  list: async () => (await api.get('/admin/banners')).data.data,
  create: async (payload) => (await api.post('/admin/banners', payload)).data.data,
  update: async (id, payload) => (await api.put(`/admin/banners/${id}`, payload)).data.data,
  remove: async (id) => (await api.delete(`/admin/banners/${id}`)).data,
  // ids in the new order (first = shown first) -> the reordered list
  reorder: async (ids) => (await api.post('/admin/banners/reorder', { ids })).data.data,
  // upload a picture (folder "banners") -> { path: '/storage/banners/x.jpg', url }
  uploadImage: async (file) => {
    const form = new FormData();
    form.append('image', file);
    form.append('folder', 'banners');
    return (await api.post('/admin/uploads/image', form)).data.data;
  },
  // remove an uploaded picture nobody uses (the API refuses if a banner still uses it)
  deleteImage: async (path) => (await api.delete('/admin/uploads/image', { data: { path } })).data,
};

export default bannerAdminApi;
