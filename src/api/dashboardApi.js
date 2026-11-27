import api from "./axiosClient";

// Numbers for the admin home page (GET /api/v1/admin/dashboard)
const dashboardApi = {
  // { totals, sales, order_status, recent_orders, low_stock, top_categories, payment_methods }
  get: async () => (await api.get("/admin/dashboard")).data.data,
};

export default dashboardApi;