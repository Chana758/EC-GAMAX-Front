import api from './axiosClient';

// One order + how often this customer buys ({ orders, spent, search })
const withSummary = (res) => ({ ...res.data.data, customer_summary: res.data.customer_summary ?? null });

// Staff side of orders (/api/v1/admin/orders). Numbers look like GMX-261110-7KQ2.
const orderAdminApi = {
  // { items, meta: { current_page, last_page, total, status_counts } }
  // params: status, payment_status, channel, payment_method, needs_refund, from, to, search, sort, page, per_page
  list: async (params = {}) => {
    const res = await api.get('/admin/orders', { params });
    return { items: res.data.data, meta: res.data.meta };
  },
  // Owner numbers: { received, orders, average, to_collect, period }
  stats: async () => (await api.get('/admin/orders/stats')).data.data,
  // { to_call, payment_to_check, to_refund, to_ship, needs_action }
  summary: async () => (await api.get('/admin/orders/summary')).data.data,
  get: async (number) => withSummary(await api.get(`/admin/orders/${number}`)),
  // { status?, tracking_number?, admin_note?, cancel_reason?, ship_name?, ship_phone?, ship_email?, ship_address? }
  update: async (number, body) => withSummary(await api.patch(`/admin/orders/${number}`, body)),
  // USD: { method, amount, ... }  KHR: { method, currency: 'KHR', amount_received, exchange_rate, ... }
  recordPayment: async (number, body) => withSummary(await api.post(`/admin/orders/${number}/payments`, body)),
  refund: async (number, body) => withSummary(await api.post(`/admin/orders/${number}/refunds`, body)),
};

export default orderAdminApi;
