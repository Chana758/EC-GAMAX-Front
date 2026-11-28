import api from './axiosClient';

// baseURL = .../api/v1  ->  /admin/coupons
// A coupon: { id, code, description, type: 'percent'|'fixed', value, max_discount, min_subtotal,
//   free_shipping, starts_at, ends_at, usage_limit, per_customer_limit, is_active,
//   uses, label, status: 'active'|'scheduled'|'expired'|'used_up'|'off' }
const couponAdminApi = {
  list: async () => (await api.get('/admin/coupons')).data.data, // newest first
  create: async (payload) => (await api.post('/admin/coupons', payload)).data.data,
  update: async (id, payload) => (await api.put(`/admin/coupons/${id}`, payload)).data.data,
  // 409 when orders already used the code: turn it off instead
  remove: async (id) => (await api.delete(`/admin/coupons/${id}`)).data,
};

export default couponAdminApi;
