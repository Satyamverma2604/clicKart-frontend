import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "https://clickart-backend-lgyv.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the JWT to API requests.
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("clicKart-token");
    const tokenType = localStorage.getItem("clicKart-tokenType") || "Bearer";

    if (token) {
      config.headers.Authorization = `${tokenType} ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default axiosInstance;
