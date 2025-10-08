import axiosInstance from '../api/axiosInstance';

// Get all products
export const getAllProducts = async () => {
  try {
    const response = await axiosInstance.get('/products');
    return response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

// Get product by ID
export const getProductById = async (id) => {
  try {
    const response = await axiosInstance.get(`/products/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching product details:', error);
    throw error;
  }
};

// Get products by shop (requires authentication)
export const getProductsByShop = async () => {
  try {
    const response = await axiosInstance.get('/products/shop');
    return response.data;
  } catch (error) {
    console.error('Error fetching products for shop:', error);
    throw error;
  }
};
