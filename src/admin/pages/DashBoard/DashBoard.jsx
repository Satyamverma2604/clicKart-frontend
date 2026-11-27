import { useCallback, useEffect, useState } from "react";

import { getAdminDashboard } from "../../../api/adminApi";
import { useToast } from "../../../components/common/toast/useToast";

import "./Dashboard.css";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount ?? 0);
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return status
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const { error } = useToast();

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError(false);

    try {
      const response = await getAdminDashboard();
      setDashboardData(response.data);
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setLoadError(true);
      error(
        err.response?.data?.message || "Unable to load dashboard statistics.",
      );
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const statistics = [
    {
      title: "Total Revenue",
      value: formatCurrency(dashboardData?.totalRevenue),
      icon: "₹",
      className: "revenue",
    },
    {
      title: "Total Orders",
      value: dashboardData?.totalOrders ?? 0,
      icon: "▤",
      className: "orders",
    },
    {
      title: "Total Products",
      value: dashboardData?.totalProducts ?? 0,
      icon: "▣",
      className: "products",
    },
    {
      title: "Total Customers",
      value: dashboardData?.totalCustomers ?? 0,
      icon: "♙",
      className: "customers",
    },
  ];

  const orderStatuses = [
    {
      label: "Pending",
      value: dashboardData?.pendingOrders ?? 0,
      className: "pending",
    },
    {
      label: "Confirmed",
      value: dashboardData?.confirmedOrders ?? 0,
      className: "confirmed",
    },
    {
      label: "Shipped",
      value: dashboardData?.shippedOrders ?? 0,
      className: "shipped",
    },
    {
      label: "Delivered",
      value: dashboardData?.deliveredOrders ?? 0,
      className: "delivered",
    },
  ];

  const totalStatusOrders = orderStatuses.reduce(
    (total, status) => total + status.value,
    0,
  );

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="dashboard-error">
        <h2>Dashboard unavailable</h2>
        <p>We couldn't retrieve your dashboard information.</p>

        <button type="button" onClick={fetchDashboard}>
          Try Again
        </button>
      </div>
    );
  }

  const recentOrders = dashboardData?.recentOrders ?? [];

  return (
    <div className="admin-dashboard">
      {/* PAGE INTRODUCTION */}

      <div className="dashboard-welcome">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Here's what's happening with your clicKart store.</p>
        </div>

        <button
          type="button"
          className="dashboard-refresh-button"
          onClick={fetchDashboard}
        >
          ↻ Refresh
        </button>
      </div>

      {/* STATISTICS CARDS */}

      <section className="dashboard-stat-grid">
        {statistics.map((item) => (
          <div className="dashboard-stat-card" key={item.title}>
            <div className="dashboard-stat-info">
              <p>{item.title}</p>
              <h3>{item.value}</h3>
            </div>

            <div className={`dashboard-stat-icon ${item.className}`}>
              {item.icon}
            </div>
          </div>
        ))}
      </section>

      {/* ORDER STATUS */}

      <section className="dashboard-status-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Order Overview</h2>
            <p>Current order status distribution</p>
          </div>

          <span className="dashboard-total-orders">
            {dashboardData?.totalOrders ?? 0} Total Orders
          </span>
        </div>

        <div className="dashboard-status-grid">
          {orderStatuses.map((status) => {
            const percentage =
              totalStatusOrders > 0
                ? (status.value / totalStatusOrders) * 100
                : 0;

            return (
              <div className="dashboard-status-card" key={status.label}>
                <div className="dashboard-status-top">
                  <span>{status.label}</span>
                  <strong>{status.value}</strong>
                </div>

                <div className="dashboard-progress-track">
                  <div
                    className={`dashboard-progress-fill ${status.className}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="dashboard-status-percentage">
                  {percentage.toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* RECENT ORDERS */}

      <section className="dashboard-recent-orders">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Orders</h2>
            <p>Latest customer orders</p>
          </div>
        </div>

        {recentOrders.length === 0 ? (
          <div className="dashboard-empty-state">
            <span>▤</span>
            <h3>No orders yet</h3>
            <p>New customer orders will appear here.</p>
          </div>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Order Date</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.orderId}>
                    <td>#{order.orderId}</td>
                    <td>{order.customerName || "—"}</td>
                    <td>{formatCurrency(order.totalAmount)}</td>
                    <td>
                      <span
                        className={`dashboard-order-status ${
                          order.status?.toLowerCase() || "unknown"
                        }`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
