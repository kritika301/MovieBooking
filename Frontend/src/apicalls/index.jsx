import axios from "axios";

export const axiosInstance = axios.create({
      baseURL: "http://localhost:3000", // backend ka port
      headers : {
        'Content-Type' : 'application/json',
        // Authorization header will be set per-request via interceptor below
    },
});

// Attach the latest token from localStorage on every request
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.authorization = `Bearer ${token}`;
  } else {
    delete config.headers.authorization;
  }
  return config;
});

