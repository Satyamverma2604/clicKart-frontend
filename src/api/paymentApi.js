import axiosInstance from "./axiosInstance";

export const createPayment = (orderId) =>
  axiosInstance.post("/payments/create", { orderId });

export const verifyPayment = (paymentData) =>
  axiosInstance.post("/payments/verify", paymentData);
