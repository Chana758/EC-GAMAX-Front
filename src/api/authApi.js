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
};

export default authApi;