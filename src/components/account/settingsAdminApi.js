import api from './axiosClient';

// baseURL = .../api/v1 -> /admin/settings/...
const settingsAdminApi = {
  payments: async () =>
    (await api.get('/admin/settings/payments')).data.data,

  savePayments: async (payload) =>
    (await api.put('/admin/settings/payments', payload)).data.data,

  shop: async () =>
    (await api.get('/admin/settings/shop')).data.data,

  saveShop: async (payload) =>
    (await api.put('/admin/settings/shop', payload)).data.data,
};

export default settingsAdminApi;