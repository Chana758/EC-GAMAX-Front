import api from "./axiosClient";
import ENDPOINTS from "./endpoint";

// The customer's notifications (order updates), the Telegram bot link and the Contact form.
// A notification: { id, event, title, message, url: "/orders/GMX-...", order_number, read_at, created_at }
const notificationApi = {
  // { data: [...], meta: { current_page, last_page, total, unread } }
  list: async (page = 1) => (await api.get(ENDPOINTS.NOTIFICATIONS, { params: { page } })).data,
  unreadCount: async () => (await api.get(ENDPOINTS.NOTIFICATIONS_UNREAD)).data.data.unread,
  markRead: async (id) => (await api.post(ENDPOINTS.NOTIFICATION_READ(id))).data.data,
  markAllRead: async () => (await api.post(ENDPOINTS.NOTIFICATIONS_READ_ALL)).data.data,

  // { enabled, connected, username, connected_at, bot_username }
  telegram: async () => (await api.get(ENDPOINTS.TELEGRAM)).data.data,
  // { url: "https://t.me/<bot>?start=<code>" } -> open it and press Start
  telegramLink: async () => (await api.post(ENDPOINTS.TELEGRAM_LINK)).data.data,
  telegramUnlink: async () => (await api.delete(ENDPOINTS.TELEGRAM_LINK)).data.data,

  // { name, email, phone?, message, website: "" (left empty: robots fill it) }
  contact: async (body) => (await api.post(ENDPOINTS.CONTACT, body)).data,
};

export default notificationApi;
