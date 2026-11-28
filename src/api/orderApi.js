import api from "./axiosClient";
import ENDPOINTS from "./endpoint";

// Shop settings, saved addresses and orders (login required except settings).
// Every call returns the "data" part of the API response.
const orderApi = {
  // Delivery fees per province, payment methods (public)
  settings: async () => (await api.get(ENDPOINTS.SETTINGS)).data.data,

  addresses: async () => (await api.get(ENDPOINTS.ADDRESSES)).data.data,
  createAddress: async (body) => (await api.post(ENDPOINTS.ADDRESSES, body)).data.data,
  updateAddress: async (id, body) => (await api.put(ENDPOINTS.ADDRESS(id), body)).data.data,
  deleteAddress: async (id) => (await api.delete(ENDPOINTS.ADDRESS(id))).data,

  // { address_id, payment_method, items: [{ variant_id, quantity }] } -> totals from the server
  quote: async (body) => (await api.post(ENDPOINTS.ORDER_QUOTE, body)).data.data,
  // Same body + expected_total, note. 409 = total changed (new quote in error.response.data.data)
  place: async (body) => (await api.post(ENDPOINTS.ORDERS, body)).data.data,

  // { data: [...], meta: { current_page, last_page, total } }
  list: async (page = 1) => (await api.get(ENDPOINTS.ORDERS, { params: { page } })).data,
  get: async (number) => (await api.get(ENDPOINTS.ORDER_DETAIL(number))).data.data,
  cancel: async (number, reason) =>
    (await api.post(ENDPOINTS.ORDER_CANCEL(number), { reason: reason || null })).data.data,
  // KHQR: customer paid in their bank app; staff check and confirm
  reportPayment: async (number, reference) =>
    (await api.post(ENDPOINTS.ORDER_PAYMENT(number), { reference: reference || null })).data.data,

  // Bakong KHQR (when settings.khqr.dynamic): a QR for this order in "USD" or "KHR"
  // -> { qr, currency, amount, exchange_rate, merchant_name, bill_number, expires_at, paid }
  khqr: async (number, currency) => (await api.post(ENDPOINTS.ORDER_KHQR(number), { currency })).data.data,
  // -> { status: "paid" | "unpaid" | "problem" | "unknown", order }
  checkKhqr: async (number) => (await api.post(ENDPOINTS.ORDER_KHQR_CHECK(number))).data.data,
};

export default orderApi;
