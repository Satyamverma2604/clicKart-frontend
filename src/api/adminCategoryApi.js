import axiosInstance from "./axiosInstance";

export const getAdminCategories = () => axiosInstance.get("/admin/categories");

export const getAdminCategoryById = (id) =>
  axiosInstance.get(`/admin/categories/${id}`);

export const createAdminCategory = (categoryData) =>
  axiosInstance.post("/admin/categories", categoryData);

export const updateAdminCategory = (id, categoryData) =>
  axiosInstance.put(`/admin/categories/${id}`, categoryData);

export const deleteAdminCategory = (id) =>
  axiosInstance.delete(`/admin/categories/${id}`);
