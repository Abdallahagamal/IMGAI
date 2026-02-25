import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:7029/api",
});

// 👇 Auto attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("jwtToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 👇 Auto refresh Google token if 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem("googleRefreshToken");
      if (refreshToken) {
        try {
          const res = await axios.post(
            "https://localhost:7029/api/google/refresh-token",
            { refreshToken }
          );
          localStorage.setItem("googleAccessToken", res.data.accessToken);
          // Retry original request
          return api(error.config);
        } catch {
          localStorage.clear();
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;