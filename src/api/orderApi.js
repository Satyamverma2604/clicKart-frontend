import axiosInstance from "./axiosInstance";

// Get all orders of the logged-in user
export const getMyOrders = () => {
  return axiosInstance.get("/orders");
};

// Get a specific order by ID
export const getOrderById = (orderId) => {
  return axiosInstance.get(`/orders/${orderId}`);
};

// Cancel an order
export const cancelOrder = (orderId) => {
  return axiosInstance.post(`/orders/${orderId}/cancel`);
};

// Create a new order
export const createOrder = (orderData) => {
  return axiosInstance.post("/orders", orderData);
};
