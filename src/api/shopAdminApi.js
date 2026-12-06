import api from './axiosClient';

// Admin pages that look after customers: reviews, questions, contact messages, users, sales report,
// back-in-stock waiting list and the activity log.
// List calls take { page, status, search, ... } and return { data, meta }.
const list = (url) => async (params = {}) => {
  const res = (await api.get(url, { params })).data;
  return { data: res.data ?? [], meta: res.meta ?? null };
};

const shopAdminApi = {
  reviews: list('/admin/reviews'),
  updateReview: async (id, body) => (await api.patch(`/admin/reviews/${id}`, body)).data,
  deleteReview: async (id) => (await api.delete(`/admin/reviews/${id}`)).data,

  questions: list('/admin/questions'),
  updateQuestion: async (id, body) => (await api.patch(`/admin/questions/${id}`, body)).data,
  deleteQuestion: async (id) => (await api.delete(`/admin/questions/${id}`)).data,

  messages: list('/admin/contact-messages'),
  updateMessage: async (id, body) => (await api.patch(`/admin/contact-messages/${id}`, body)).data,

  users: list('/admin/users'),
  updateUser: async (id, body) => (await api.patch(`/admin/users/${id}`, body)).data,

  // One row per sold-out option people are waiting for; emails for one option; remove one request
  stockAlerts: list('/admin/stock-alerts'),
  stockAlertEmails: async (variantId) => (await api.get(`/admin/stock-alerts/variants/${variantId}`)).data.data ?? [],
  deleteStockAlert: async (id) => (await api.delete(`/admin/stock-alerts/${id}`)).data,

  // Who changed what: { group, user_id, search, from, to, page }
  activity: list('/admin/activity'),

  // { from, to, group: 'day'|'month' } -> { totals, series, top_products, by_payment }
  salesReport: async (params) => (await api.get('/admin/reports/sales', { params })).data.data,
};

export default shopAdminApi;
