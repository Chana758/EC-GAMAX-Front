import api from './axiosClient';

const couponApi = {
  promo: async () => (await api.get('/coupons/promo')).data.data,
};

export default couponApi;