import { useEffect, useState } from "react";
import Header from "../components/common/Header/Header";
import Footer from "../components/common/Footer/Footer";

import { getMyOrders, cancelOrder } from "../api/orderApi";

import { useToast } from "../components/common/toast/useToast";
import "./MyOrders.css";

const MyOrders = () => {
  const { success, error } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  // Format amount in Indian currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  // Format order date
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Fetch user orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await getMyOrders();

      setOrders(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Orders fetching error:", err);

      setLoadError(
        err.response?.data?.message || "Unable to load your orders.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial loading
  useEffect(() => {
    fetchOrders();
  }, []);

  // Toggle order details
  const handleToggleDetails = (orderId) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  // Cancel order
  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);

      await cancelOrder(orderId);

      success("Order cancelled successfully!");

      await fetchOrders();
      setExpandedOrderId(orderId);
    } catch (err) {
      console.error("Order cancellation error:", err);

      error(err.response?.data?.message || "Unable to cancel this order.");
    } finally {
      setCancellingId(null);
    }
  };

  // Get status CSS class
  const getStatusClass = (status) => {
    return status?.toLowerCase() || "unknown";
  };

  return (
    <>
      <Header />

      <main className="ck-orders-main">
        <div className="ck-orders-container">
          {/* Page Heading */}
          <div className="ck-orders-heading">
            <div>
              <h1>My Orders</h1>
              <p>Track your orders and view your purchase history.</p>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="ck-orders-message">Loading your orders...</div>
          ) : loadError ? (
            <div className="ck-orders-message">
              <p>{loadError}</p>

              <button
                type="button"
                className="ck-orders-retry-btn"
                onClick={fetchOrders}
              >
                Try Again
              </button>
            </div>
          ) : orders.length === 0 ? (
            /* Empty State */
            <div className="ck-orders-empty">
              <div className="ck-orders-empty-icon">📦</div>

              <h2>No orders yet</h2>

              <p>
                You haven't placed any orders yet. Your orders will appear here
                once you make a purchase.
              </p>
            </div>
          ) : (
            /* Orders List */
            <section className="ck-orders-list">
              {orders.map((order) => (
                <article className="ck-order-card" key={order.id}>
                  {/* Order Header */}
                  <div className="ck-order-header">
                    <div>
                      <span className="ck-order-label">Order ID</span>

                      <h3>#{order.id}</h3>
                    </div>

                    <div className="ck-order-date">
                      <span className="ck-order-label">Order Date</span>

                      <p>{formatDate(order.orderDate)}</p>
                    </div>
                  </div>

                  {/* Order Summary */}
                  <div className="ck-order-summary">
                    <div className="ck-order-summary-item">
                      <span className="ck-order-label">Total Amount</span>

                      <strong>{formatCurrency(order.totalAmount)}</strong>
                    </div>

                    <div className="ck-order-summary-item">
                      <span className="ck-order-label">Order Status</span>

                      <span
                        className={`ck-order-status ${getStatusClass(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <div className="ck-order-summary-item">
                      <span className="ck-order-label">Payment Status</span>

                      <span
                        className={`ck-payment-status ${getStatusClass(order.paymentStatus)}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </div>

                    <div className="ck-order-summary-item">
                      <span className="ck-order-label">Items</span>

                      <strong>{order.items?.length || 0} Product(s)</strong>
                    </div>
                  </div>

                  {/* Order Actions */}
                  <div className="ck-order-actions">
                    <button
                      type="button"
                      className="ck-order-details-btn"
                      onClick={() => handleToggleDetails(order.id)}
                    >
                      {expandedOrderId === order.id
                        ? "Hide Details"
                        : "View Details"}
                    </button>

                    {(order.status === "PENDING" ||
                      order.status === "CONFIRMED") && (
                      <button
                        type="button"
                        className="ck-order-cancel-btn"
                        onClick={() => handleCancelOrder(order.id)}
                        disabled={cancellingId === order.id}
                      >
                        {cancellingId === order.id
                          ? "Cancelling..."
                          : "Cancel Order"}
                      </button>
                    )}
                  </div>

                  {/* Expanded Order Details */}
                  {expandedOrderId === order.id && (
                    <div className="ck-order-details">
                      <h3>Order Items</h3>

                      {order.items?.length > 0 ? (
                        <div className="ck-order-items">
                          {order.items.map((item) => (
                            <div className="ck-order-item" key={item.id}>
                              <div className="ck-order-item-info">
                                <h4>{item.productName}</h4>

                                <p>Quantity: {item.quantity}</p>

                                <p>Price: {formatCurrency(item.price)}</p>
                              </div>

                              <strong>{formatCurrency(item.subtotal)}</strong>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p>No order items available.</p>
                      )}

                      <div className="ck-order-details-total">
                        <span>Order Total</span>

                        <strong>{formatCurrency(order.totalAmount)}</strong>
                      </div>

                      <div className="ck-order-shipping">
                        <span>Shipping Address ID:</span>
                        <strong>{order.shippingAddressId}</strong>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default MyOrders;
