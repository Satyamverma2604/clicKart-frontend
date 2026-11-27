import axiosInstance from "./axiosInstance";

// Register a new user
export const registerUser = (userData) => {
  return axiosInstance.post("/users", userData);
};

// Login an existing user
export const loginUser = (credentials) => {
  return axiosInstance.post("/auth/login", credentials);
};
