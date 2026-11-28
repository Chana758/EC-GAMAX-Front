import api from "./axiosClient";

// Product page extras: reviews, questions & answers, "notify me when back in stock".
// The token is sent when logged in, so the answers also say what this visitor may do.
const productExtrasApi = {
  // -> { data: [review], meta, summary: { average, count, stars: {5..1} }, me: { can_review, review } | null }
  reviews: async (slug, page = 1) => (await api.get(`/products/${slug}/reviews`, { params: { page } })).data,
  // { rating, title?, comment } -> { message, data: review }
  saveReview: async (slug, body) => (await api.post(`/products/${slug}/reviews`, body)).data,

  // -> { data: [answered question], meta, waiting: [my questions without an answer yet] }
  questions: async (slug, page = 1) => (await api.get(`/products/${slug}/questions`, { params: { page } })).data,
  ask: async (slug, question) => (await api.post(`/products/${slug}/questions`, { question })).data,

  // { email, variant_id? } -> { message, data: { waiting } }
  notifyMe: async (slug, body) => (await api.post(`/products/${slug}/stock-alerts`, body)).data,
};

export default productExtrasApi;
