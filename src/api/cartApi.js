import axiosInstance from "./axiosInstance";

// Fetch logged-in user's cart
export const getCart = () => {
  return axiosInstance.get("/cart");
};

// Add product to cart
export const addItemToCart = (productId, quantity) => {
  return axiosInstance.post("/cart/items", {
    productId,
    quantity,
  });
};

// Update product quantity
export const updateCartItem = (productId, quantity) => {
  return axiosInstance.put(`/cart/items/${productId}`, null, {
    params: { quantity },
  });
};

// Remove individual product
export const removeCartItem = (productId) => {
  return axiosInstance.delete(`/cart/items/${productId}`);
};

// Clear entire cart
export const clearCart = () => {
  return axiosInstance.delete("/cart");
};
