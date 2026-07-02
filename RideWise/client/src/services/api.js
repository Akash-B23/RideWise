import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const apiError = error.response?.data?.error;

    return Promise.reject(
      apiError || {
        message: error.message || 'Request failed',
        code: 'NETWORK_ERROR',
      }
    );
  }
);

export default api;
