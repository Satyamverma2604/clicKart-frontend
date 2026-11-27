import axiosInstance from "./axiosInstance";

// Get all customers
export const getAdminUsers = () => {
  return axiosInstance.get("/admin/users");
};

// Get customer by ID
export const getAdminUserById = (id) => {
  return axiosInstance.get(`/admin/users/${id}`);
};

// Update customer details
export const updateAdminUser = (id, userData) => {
  return axiosInstance.put(`/admin/users/${id}`, userData);
};

// Delete customer
export const deleteAdminUser = (id) => {
  return axiosInstance.delete(`/admin/users/${id}`);
};

// Enable / Disable customer
export const updateAdminUserStatus = (id, enabled) => {
  return axiosInstance.patch(`/admin/users/${id}/status`, enabled);
};

// Change customer role
export const updateAdminUserRole = (id, role) =>
  axiosInstance.patch(`/admin/users/${id}/role`, { role });
