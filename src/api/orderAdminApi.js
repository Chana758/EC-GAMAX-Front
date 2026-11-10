import api from './axiosClient';

// Staff side of orders (/api/v1/admin/orders). Numbers look like GMX-261110-7KQ2.
const orderAdminApi = {
  // { items, meta: { current_page, last_page, total, status_counts } }
  list: async (params = {}) => {
    const res = await api.get('/admin/orders', { params });
    return { items: res.data.data, meta: res.data.meta };
  },
  // { to_call, payment_to_check, to_refund, to_ship, needs_action }
  summary: async () => (await api.get('/admin/orders/summary')).data.data,
  get: async (number) => (await api.get(`/admin/orders/${number}`)).data.data,
  // { status?, tracking_number?, admin_note?, cancel_reason? }
  update: async (number, body) => (await api.patch(`/admin/orders/${number}`, body)).data.data,
  // USD: { method, amount, ... }  KHR: { method, currency: 'KHR', amount_received, exchange_rate, ... }
  recordPayment: async (number, body) => (await api.post(`/admin/orders/${number}/payments`, body)).data.data,
  refund: async (number, body) => (await api.post(`/admin/orders/${number}/refunds`, body)).data.data,
};

export default orderAdminApi;
