import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 detik, biar nggak gantung kalau server Go mati
});

// Otomatis selipkan JWT token di setiap request kalau user sudah login
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Tangkap response error secara terpusat (misal token expired / 401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      // Nanti bisa aktifin redirect ke halaman login:
      // window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);