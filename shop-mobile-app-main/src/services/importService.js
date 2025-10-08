import axiosInstance from '../api/axiosInstance';

// Get all import records
export const getAllImports = async () => {
  try {
    const response = await axiosInstance.get('/imports');
    return response.data;
  } catch (error) {
    console.error('Error fetching imports:', error);
    throw error;
  }
};

// Create a new import record
export const createImport = async (importData) => {
  try {
    const response = await axiosInstance.post('/imports', importData);
    return response.data;
  } catch (error) {
    console.error('Error creating import:', error);
    throw error;
  }
};

// Get import record by ID
export const getImportById = async (id) => {
  try {
    const response = await axiosInstance.get(`/imports/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching import details:', error);
    throw error;
  }
};

// Update import record
export const updateImport = async (id, updateData) => {
  try {
    const response = await axiosInstance.put(`/imports/${id}`, updateData);
    return response.data;
  } catch (error) {
    console.error('Error updating import:', error);
    throw error;
  }
};

// Delete import record
export const deleteImport = async (id) => {
  try {
    const response = await axiosInstance.delete(`/imports/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting import:', error);
    throw error;
  }
};

// Get imports by product ID
export const getImportsByProductId = async (productId) => {
  try {
    const response = await axiosInstance.get(`/imports/product/${productId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching product imports:', error);
    throw error;
  }
};
