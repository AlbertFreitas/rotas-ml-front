import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3333';

export const http = axios.create({
  baseURL,
  timeout: 15000,
});

export const setAuthToken = (token: string | null): void => {
  if (!token) {
    delete http.defaults.headers.common.Authorization;
    return;
  }

  http.defaults.headers.common.Authorization = `Bearer ${token}`;
};

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      window.dispatchEvent(new CustomEvent('sobrarota:session-expired'));
    }

    return Promise.reject(error);
  }
);
