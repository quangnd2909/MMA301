import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../api/axiosInstance';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Helper functions for persistent storage
const saveAuthData = async (userData) => {
  try {
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    await AsyncStorage.setItem('token', userData.token);
  } catch (error) {
    console.log('Error saving auth data:', error);
  }
};

const removeAuthData = async () => {
  try {
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('token');
  } catch (error) {
    console.log('Error removing auth data:', error);
  }
};

// Load stored authentication data
export const loadStoredAuth = createAsyncThunk(
  'auth/loadStoredAuth',
  async (_, { rejectWithValue }) => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      const storedToken = await AsyncStorage.getItem('token');
      
      if (storedUser && storedToken) {
        const userData = JSON.parse(storedUser);
        return userData;
      }
      return null;
    } catch (error) {
      return rejectWithValue({
        error: error.message || 'Failed to load stored authentication'
      });
    }
  }
);

// Async thunk cho đăng kí
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/users/register', userData);
      const authData = response.data.data;
      
      // Save auth data to storage
      await saveAuthData(authData);
      
      return authData;
    } catch (error) {
      console.log('Register error full object:', error);
      console.log('Response data:', error.response?.data);
      
      // Handle the case where error.response might be undefined
      if (!error.response) {
        return rejectWithValue({
          error: error.message || 'Network error occurred'
        });
      }
      
      // Make sure we return something even if error.response.data is empty
      return rejectWithValue(
        error.response.data || { error: 'An unknown error occurred' }
      );
    }
  }
);

// Async thunk cho đăng nhập
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/users/login', { email, password });
      const authData = response.data.data;
      
      // Save auth data to storage
      await saveAuthData(authData);
      
      return authData;
    } catch (error) {
      // Handle the case where error.response might be undefined
      if (!error.response) {
        return rejectWithValue({
          error: error.message || 'Network error occurred'
        });
      }
      
      // Make sure we return something even if error.response.data is empty
      return rejectWithValue(
        error.response.data || { error: 'An unknown error occurred' }
      );
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      // Clear stored data when user logs out
      removeAuthData();
      state.user = null;
      state.token = null;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Handle loading stored auth data
      .addCase(loadStoredAuth.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload;
          state.token = action.payload.token;
        }
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.token = action.payload.token;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        // Ensure we always have some error data
        state.error = action.payload.error.replace(":",":\n")
        .replaceAll(",","\n") || { error: 'Registration failed with unknown error' };
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.token = action.payload.token;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        // Ensure we always have some error data
        state.error = action.payload.error|| { error: 'Login failed with unknown error' };
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
