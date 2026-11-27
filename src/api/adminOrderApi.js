import axiosInstance from "./axiosInstance";

// Get all orders
export const getAdminOrders = () => axiosInstance.get("/admin/orders");

// Get order by ID
export const getAdminOrderById = (id) =>
  axiosInstance.get(`/admin/orders/${id}`);

// Update order status
export const updateAdminOrderStatus = (id, status) =>
  axiosInstance.patch(`/admin/orders/${id}/status`, {
    status,
  });

// Update payment status
export const updateAdminPaymentStatus = (id, paymentStatus) =>
  axiosInstance.patch(`/admin/orders/${id}/payment-status`, {
    paymentStatus,
  });

// Cancel order
export const cancelAdminOrder = (id) =>
  axiosInstance.post(`/admin/orders/${id}/cancel`);
