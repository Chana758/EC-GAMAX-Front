import api from './axiosClient';

const productAdminApi = {
  // Products
  list: async (params = {}) => {
    const res = await api.get('/admin/products', { params });
    return { items: res.data.data, meta: res.data.meta };
  },
  create: async (payload) => (await api.post('/admin/products', payload)).data.data,
  update: async (id, payload) => (await api.put(`/admin/products/${id}`, payload)).data.data,
  remove: async (id) => (await api.delete(`/admin/products/${id}`)).data,

  // Variants
  variants: async (productId) =>
    (await api.get(`/admin/products/${productId}/variants`)).data.data,
  createVariant: async (productId, payload) =>
    (await api.post(`/admin/products/${productId}/variants`, payload)).data.data,
  updateVariant: async (variantId, payload) =>
    (await api.put(`/admin/variants/${variantId}`, payload)).data.data,
  removeVariant: async (variantId) =>
    (await api.delete(`/admin/variants/${variantId}`)).data,

  // Image upload
  // returns { path: '/storage/products/x.png', url: 'http://.../storage/products/x.png' }
  uploadImage: async (file, folder = 'products') => {
    const form = new FormData();
    form.append('image', file);
    form.append('folder', folder);
    return (await api.post('/admin/uploads/image', form)).data.data;
  },
};

export default productAdminApi;