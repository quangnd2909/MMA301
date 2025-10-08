import axios from 'axios';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getHostIp = () => {
  let host = 'localhost';
  if (__DEV__) {
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
      // hostUri có dạng "192.168.0.119:8081" 
      host = hostUri.split(':')[0];
    }
  }
  console.log('Host IP:', host);
  return host;
};

const axiosInstance = axios.create({
  baseURL: `http://${getHostIp()}:9999/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Add a request interceptor to include the auth token in all requests
axiosInstance.interceptors.request.use(
  async config => {
    // Get the token from AsyncStorage
    const token = await AsyncStorage.getItem('token');
    
    // If token exists, add it to the authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log the request for debugging
    if (__DEV__) {
      console.log('API Request:', {
        url: config.url,
        method: config.method,
        data: config.data,
        headers: config.headers
      });
    }
    
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Add a response interceptor for logging in development
axiosInstance.interceptors.response.use(
  response => {
    if (__DEV__) {
      console.log('API Response:', {
        url: response.config.url,
        status: response.status,
        data: response.data
      });
    }
    return response;
  },
  error => {
    if (__DEV__ && error.response) {
      console.log('API Error Response:', {
        url: error.config.url,
        status: error.response.status,
        data: error.response.data
      });
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
