import api from './axiosClient';

// baseURL = .../api/v1  ->  /admin/settings/...
// payments: { khr_per_usd, default_currency: 'USD'|'KHR', currencies: [...], bakong: bool, updated_at, updated_by }
const settingsAdminApi = {
  payments: async () => (await api.get('/admin/settings/payments')).data.data,
  // { khr_per_usd?, default_currency? } -> the saved settings
  savePayments: async (payload) => (await api.put('/admin/settings/payments', payload)).data.data,
};

export default settingsAdminApi;
