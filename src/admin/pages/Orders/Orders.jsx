import { useCallback, useEffect, useMemo, useState } from "react";

import {
  getAdminOrders,
  getAdminOrderById,
  updateAdminOrderStatus,
  updateAdminPaymentStatus,
  cancelAdminOrder,
} from "../../../api/adminOrderApi";

import { useToast } from "../../../components/common/toast/useToast";

import "./Orders.css";

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return status.charAt(0) + status.slice(1).toLowerCase();
};

const Orders = () => {
  const { success, error } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);

  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [updatingPaymentId, setUpdatingPaymentId] = useState(null);

  const [cancelOrder, setCancelOrder] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // Fetch all orders
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const response = await getAdminOrders();

      setOrders(response.data || []);
    } catch (err) {
      console.error("Error fetching orders:", err);

      const message = err.response?.data?.message || "Unable to load orders.";

      setPageError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Search and filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        String(order.id).includes(search) ||
        String(order.userId).includes(search);

      const matchesOrderStatus =
        orderStatusFilter === "ALL" || order.status === orderStatusFilter;

      const matchesPaymentStatus =
        paymentStatusFilter === "ALL" ||
        order.paymentStatus === paymentStatusFilter;

      return matchesSearch && matchesOrderStatus && matchesPaymentStatus;
    });
  }, [orders, searchTerm, orderStatusFilter, paymentStatusFilter]);

  // Statistics
  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "PENDING",
  ).length;

  const confirmedOrders = orders.filter(
    (order) => order.status === "CONFIRMED",
  ).length;

  const shippedOrders = orders.filter(
    (order) => order.status === "SHIPPED",
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "DELIVERED",
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "CANCELLED",
  ).length;

  const paidRevenue = orders
    .filter((order) => order.paymentStatus === "PAID")
    .reduce((total, order) => total + Number(order.totalAmount || 0), 0);

  // Open order details
  const handleViewDetails = async (orderId) => {
    try {
      setIsDetailsLoading(true);
      setSelectedOrder(null);

      const response = await getAdminOrderById(orderId);

      setSelectedOrder(response.data);
    } catch (err) {
      console.error("Error fetching order details:", err);

      error(err.response?.data?.message || "Unable to load order details.");
    } finally {
      setIsDetailsLoading(false);
    }
  };

  // Update order status
  const handleOrderStatusChange = async (order, status) => {
    if (order.status === status) return;

    try {
      setUpdatingOrderId(order.id);

      const response = await updateAdminOrderStatus(order.id, status);

      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id ? { ...item, ...response.data } : item,
        ),
      );

      setSelectedOrder((previous) =>
        previous?.id === order.id
          ? { ...previous, ...response.data }
          : previous,
      );

      success("Order status updated successfully.");
    } catch (err) {
      console.error("Error updating order status:", err);

      error(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Update payment status
  const handlePaymentStatusChange = async (order, paymentStatus) => {
    if (order.paymentStatus === paymentStatus) return;

    try {
      setUpdatingPaymentId(order.id);

      const response = await updateAdminPaymentStatus(order.id, paymentStatus);

      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id ? { ...item, ...response.data } : item,
        ),
      );

      setSelectedOrder((previous) =>
        previous?.id === order.id
          ? { ...previous, ...response.data }
          : previous,
      );

      success("Payment status updated successfully.");
    } catch (err) {
      console.error("Error updating payment status:", err);

      error(err.response?.data?.message || "Unable to update payment status.");
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  // Cancel order
  const handleCancelOrder = async () => {
    if (!cancelOrder) return;

    try {
      setIsCancelling(true);

      const response = await cancelAdminOrder(cancelOrder.id);

      setOrders((previous) =>
        previous.map((item) =>
          item.id === cancelOrder.id ? { ...item, ...response.data } : item,
        ),
      );

      setSelectedOrder((previous) =>
        previous?.id === cancelOrder.id
          ? { ...previous, ...response.data }
          : previous,
      );

      success("Order cancelled successfully.");
    } catch (err) {
      console.error("Error cancelling order:", err);

      error(err.response?.data?.message || "Unable to cancel order.");
    } finally {
      setIsCancelling(false);
      setCancelOrder(null);
    }
  };

  const closeDetailsModal = () => {
    setSelectedOrder(null);
  };

  return (
    <div className="admin-orders">
      {/* Header */}
      <div className="admin-orders-header">
        <div>
          <h1>Order Management</h1>
          <p>Track, manage and process customer orders.</p>
        </div>

        <button
          className="admin-order-refresh-btn"
          onClick={fetchOrders}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="admin-order-stats">
        <div className="admin-order-stat-card">
          <span className="admin-order-stat-icon blue">O</span>
          <div>
            <p>Total Orders</p>
            <h3>{totalOrders}</h3>
          </div>
        </div>

        <div className="admin-order-stat-card">
          <span className="admin-order-stat-icon orange">P</span>
          <div>
            <p>Pending</p>
            <h3>{pendingOrders}</h3>
          </div>
        </div>

        <div className="admin-order-stat-card">
          <span className="admin-order-stat-icon purple">S</span>
          <div>
            <p>Shipped</p>
            <h3>{shippedOrders}</h3>
          </div>
        </div>

        <div className="admin-order-stat-card">
          <span className="admin-order-stat-icon green">D</span>
          <div>
            <p>Delivered</p>
            <h3>{deliveredOrders}</h3>
          </div>
        </div>

        <div className="admin-order-stat-card">
          <span className="admin-order-stat-icon red">C</span>
          <div>
            <p>Cancelled</p>
            <h3>{cancelledOrders}</h3>
          </div>
        </div>
      </div>

      {/* Revenue */}
      <div className="admin-order-revenue">
        <div>
          <p>Total Paid Revenue</p>
          <h2>{formatCurrency(paidRevenue)}</h2>
        </div>
        <span>Based on PAID orders</span>
      </div>

      {/* Orders Container */}
      <div className="admin-orders-container">
        {/* Toolbar */}
        <div className="admin-orders-toolbar">
          <div className="admin-orders-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search by order ID or customer ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="admin-orders-filters">
            <select
              value={orderStatusFilter}
              onChange={(event) => setOrderStatusFilter(event.target.value)}
            >
              <option value="ALL">All Order Status</option>

              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>

            <select
              value={paymentStatusFilter}
              onChange={(event) => setPaymentStatusFilter(event.target.value)}
            >
              <option value="ALL">All Payment Status</option>

              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table Heading */}
        <div className="admin-orders-table-heading">
          <div>
            <h2>All Orders</h2>
            <p>
              Showing {filteredOrders.length} of {totalOrders} orders
            </p>
          </div>
        </div>

        {loading ? (
          <div className="admin-orders-loading">
            <div className="admin-orders-spinner"></div>
            <p>Loading orders...</p>
          </div>
        ) : pageError ? (
          <div className="admin-orders-empty">
            <h3>Unable to load orders</h3>
            <p>{pageError}</p>

            <button className="admin-order-primary-btn" onClick={fetchOrders}>
              Try Again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-orders-empty">
            <h3>No orders found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="admin-orders-table-wrapper">
            <table className="admin-orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer ID</th>
                  <th>Order Date</th>
                  <th>Amount</th>
                  <th>Order Status</th>
                  <th>Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>#{order.id}</strong>
                    </td>

                    <td>Customer #{order.userId}</td>

                    <td>{formatDate(order.orderDate || order.createdAt)}</td>

                    <td>
                      <strong>{formatCurrency(order.totalAmount)}</strong>
                    </td>

                    <td>
                      <span
                        className={`admin-order-status ${order.status?.toLowerCase()}`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-payment-status ${order.paymentStatus?.toLowerCase()}`}
                      >
                        {formatStatus(order.paymentStatus)}
                      </span>
                    </td>

                    <td>
                      <button
                        className="admin-order-action-btn"
                        onClick={() => handleViewDetails(order.id)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {(selectedOrder || isDetailsLoading) && (
        <div
          className="admin-order-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetailsModal();
            }
          }}
        >
          <div className="admin-order-modal">
            <div className="admin-order-modal-header">
              <div>
                <h2>
                  {selectedOrder
                    ? `Order #${selectedOrder.id}`
                    : "Loading Order..."}
                </h2>
                <p>Order details and management</p>
              </div>

              <button
                className="admin-order-modal-close"
                onClick={closeDetailsModal}
              >
                ×
              </button>
            </div>

            {isDetailsLoading ? (
              <div className="admin-orders-loading">
                <div className="admin-orders-spinner"></div>
                <p>Loading order details...</p>
              </div>
            ) : (
              selectedOrder && (
                <div className="admin-order-modal-body">
                  {/* Basic Information */}
                  <div className="admin-order-detail-grid">
                    <div>
                      <label>Customer ID</label>
                      <strong>#{selectedOrder.userId}</strong>
                    </div>

                    <div>
                      <label>Shipping Address ID</label>
                      <strong>#{selectedOrder.shippingAddressId ?? "—"}</strong>
                    </div>

                    <div>
                      <label>Order Date</label>
                      <strong>{formatDate(selectedOrder.orderDate)}</strong>
                    </div>

                    <div>
                      <label>Total Amount</label>
                      <strong>
                        {formatCurrency(selectedOrder.totalAmount)}
                      </strong>
                    </div>
                  </div>

                  {/* Order Status */}
                  <div className="admin-order-management-section">
                    <label>Order Status</label>

                    <select
                      value={selectedOrder.status}
                      disabled={
                        updatingOrderId === selectedOrder.id ||
                        selectedOrder.status === "CANCELLED"
                      }
                      onChange={(event) =>
                        handleOrderStatusChange(
                          selectedOrder,
                          event.target.value,
                        )
                      }
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Payment Status */}
                  <div className="admin-order-management-section">
                    <label>Payment Status</label>

                    <select
                      value={selectedOrder.paymentStatus}
                      disabled={updatingPaymentId === selectedOrder.id}
                      onChange={(event) =>
                        handlePaymentStatusChange(
                          selectedOrder,
                          event.target.value,
                        )
                      }
                    >
                      {PAYMENT_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Ordered Products */}
                  <div className="admin-order-items-section">
                    <h3>Ordered Products</h3>

                    <div className="admin-order-items-table-wrapper">
                      <table className="admin-order-items-table">
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th>Price</th>
                            <th>Quantity</th>
                            <th>Subtotal</th>
                          </tr>
                        </thead>

                        <tbody>
                          {(selectedOrder.items || []).map((item) => (
                            <tr key={item.id}>
                              <td>
                                <strong>{item.productName}</strong>
                                <small>Product #{item.productId}</small>
                              </td>

                              <td>{formatCurrency(item.price)}</td>

                              <td>{item.quantity}</td>

                              <td>
                                <strong>{formatCurrency(item.subtotal)}</strong>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="admin-order-total">
                    <span>Order Total</span>
                    <strong>{formatCurrency(selectedOrder.totalAmount)}</strong>
                  </div>

                  {/* Cancel Order */}
                  {selectedOrder.status !== "CANCELLED" &&
                    selectedOrder.status !== "DELIVERED" && (
                      <div className="admin-order-cancel-section">
                        <button
                          className="admin-order-cancel-btn"
                          onClick={() => setCancelOrder(selectedOrder)}
                        >
                          Cancel This Order
                        </button>
                      </div>
                    )}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelOrder && (
        <div className="admin-order-modal-overlay">
          <div className="admin-order-confirm-modal">
            <div className="admin-order-confirm-icon">!</div>

            <h2>Cancel Order?</h2>

            <p>
              Are you sure you want to cancel order
              <strong> #{cancelOrder.id}</strong>? This action may restore
              product stock.
            </p>

            <div className="admin-order-modal-footer">
              <button
                className="admin-order-secondary-btn"
                onClick={() => setCancelOrder(null)}
                disabled={isCancelling}
              >
                Keep Order
              </button>

              <button
                className="admin-order-danger-btn"
                onClick={handleCancelOrder}
                disabled={isCancelling}
              >
                {isCancelling ? "Cancelling..." : "Cancel Order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
