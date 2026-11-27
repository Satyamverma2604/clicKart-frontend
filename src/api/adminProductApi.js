import axiosInstance from "./axiosInstance";

export const getAdminProducts = () => axiosInstance.get("/admin/products");

export const getAdminProductById = (id) =>
  axiosInstance.get(`/admin/products/${id}`);

export const createAdminProduct = (productData) =>
  axiosInstance.post("/admin/products", productData);

export const updateAdminProduct = (id, productData) =>
  axiosInstance.put(`/admin/products/${id}`, productData);

export const deleteAdminProduct = (id) =>
  axiosInstance.delete(`/admin/products/${id}`);

export const updateAdminProductStatus = (id, active) =>
  axiosInstance.patch(`/admin/products/${id}/status`, null, {
    params: { active },
  });

export const getAdminCategories = () => axiosInstance.get("/admin/categories");
