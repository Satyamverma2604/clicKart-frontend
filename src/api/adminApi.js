import axiosInstance from "./axiosInstance";

// Fetch admin dashboard statistics
export const getAdminDashboard = () => {
  return axiosInstance.get("/admin/dashboard");
};
