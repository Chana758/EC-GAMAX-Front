import api from "./axiosClient";
import ENDPOINTS from "./endpoint";

const bannerApi = {
  // -> home page slides shown right now (live, in order, at most 5)
  list: async () => (await api.get(ENDPOINTS.BANNERS)).data.data,
};

export default bannerApi;
