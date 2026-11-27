import api from "./axiosClient";
import ENDPOINTS from "./endpoint";

//   The logged-in customer's Products 
const favoriteApi = {
   list: async() => (await api.get(ENDPOINTS.FAVORITES)).data.data,
    add: async(productId) => (await api.post(ENDPOINTS.FAVORITE(productId))).data,
    remove: async(productId) => (await api.delete(ENDPOINTS.FAVORITE(productId))).data,
};

export default favoriteApi;