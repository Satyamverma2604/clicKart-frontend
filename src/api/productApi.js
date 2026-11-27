import axiosInstance from "./axiosInstance";

export const getProducts = async () => {
  const response = await axiosInstance.get("/products");
  return response.data;
};

export const getProductById = async (id) => {
  const response = await axiosInstance.get(`/products/${id}`);
  return response.data;
};

export const searchProducts = async (name) => {
  const response = await axiosInstance.get("/products/search", {
    params: { name },
  });
  return response.data;
  
};
