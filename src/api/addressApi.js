
import axiosInstance from "./axiosInstance";

export const getAddresses = () =>
  axiosInstance.get("/users/me/addresses");

export const addAddress = (addressData) =>
  axiosInstance.post("/users/me/addresses", addressData);

export const updateAddress = (addressId, addressData) =>
  axiosInstance.put(`/users/me/addresses/${addressId}`, addressData);

export const deleteAddress = (addressId) =>
  axiosInstance.delete(`/users/me/addresses/${addressId}`);
