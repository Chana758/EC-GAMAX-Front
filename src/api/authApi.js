import api from "./axiosClient";
import ENDPOINTS from "./endpoint";

const authApi = {
  register: async (data) => {
    const response = await api.post(ENDPOINTS.AUTH.REGISTER, data);
    return response.data;
  },
  login: async (data) => {
    const response = await api.post(ENDPOINTS.AUTH.LOGIN, data);
    return response.data;
  },
  me: async () => {
    const response = await api.get(ENDPOINTS.AUTH.ME);
    return response.data;
  },
  logout: async () => {
    const response = await api.post(ENDPOINTS.AUTH.LOGOUT);
    return response.data;
  },
  // Emails a reset link. The answer is the same whether or not the email has an account.
  forgotPassword: async (email) => {
    const response = await api.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
    return response.data;
  },
  // { token, email, password, password_confirmation }: token and email come from the emailed link
  resetPassword: async (data) => {
    const response = await api.post(ENDPOINTS.AUTH.RESET_PASSWORD, data);
    return response.data;
  },
  // Settings > General Profile: { name, email, phone, current_password? } -> the saved user
  updateProfile: async (data) => (await api.put(ENDPOINTS.PROFILE, data)).data.data,
  // Settings > Security: { current_password, password, password_confirmation }
  changePassword: async (data) => (await api.put(ENDPOINTS.CHANGE_PASSWORD, data)).data,
  // The emailed "confirm your email" link: id, hash and the "?expires=..&signature=.." part
  verifyEmail: async (id, hash, query) => (await api.get(`${ENDPOINTS.AUTH.VERIFY_EMAIL(id, hash)}${query}`)).data,
  resendVerification: async () => (await api.post(ENDPOINTS.AUTH.RESEND_VERIFICATION)).data,
};

export default authApi;