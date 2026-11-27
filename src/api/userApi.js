import axiosInstance from "./axiosInstance";

// Fetch logged-in user's profile
export const getMyProfile = () => {
  return axiosInstance.get("/users/me");
};

// Update logged-in user's profile
export const updateMyProfile = (profileData) => {
  return axiosInstance.put("/users/me", profileData);
};
