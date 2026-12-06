import api from './axiosClient';

const settingsAdminApi = {
  payments: async () =>
    (await api.get('/admin/settings/payments')).data.data,

  savePayments: async (payload) =>
    (await api.put('/admin/settings/payments', payload)).data.data,

  shop: async () =>
    (await api.get('/admin/settings/shop')).data.data,

  saveShop: async (payload) =>
    (await api.put('/admin/settings/shop', payload)).data.data,

  // Telegram connection
  telegram: async () =>
    (await api.get('/telegram')).data.data,

  connectTelegram: async () =>
    (await api.post('/telegram/link')).data.data,

  disconnectTelegram: async () =>
    (await api.delete('/telegram/link')).data.data,
};

export default settingsAdminApi;