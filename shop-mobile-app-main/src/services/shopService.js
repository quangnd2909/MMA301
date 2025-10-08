import axiosInstance from './../api/axiosInstance';

export const registerShop = async (shopData) => {
  try {
    const response = await axiosInstance.post('/shops', shopData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to register shop' };
  }
};

export const getShopDetails = async (shopId) => {
  try {
    const response = await axiosInstance.get(`/shops/${shopId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get shop details' };
  }
};
