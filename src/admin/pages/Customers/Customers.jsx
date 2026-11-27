import { useCallback, useEffect, useMemo, useState } from "react";

import {
  getAdminUsers,
  updateAdminUserStatus,
  updateAdminUserRole,
  deleteAdminUser,
} from "../../../api/adminUserApi";

import { useToast } from "../../../components/common/toast/useToast";

import "./Customers.css";

const Customers = () => {
  const { success, error } = useToast();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [deleteCustomer, setDeleteCustomer] = useState(null);

  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const response = await getAdminUsers();
      setCustomers(response.data || []);
    } catch (err) {
      console.error("Error fetching customers:", err);

      const message =
        err.response?.data?.message || "Unable to load customers.";

      setPageError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Customer statistics
  const stats = useMemo(() => {
    return {
      total: customers.filter((customer) => customer.role === "USER").length,
      active: customers.filter((customer) => customer.enabled).length,
      inactive: customers.filter((customer) => !customer.enabled).length,
      admins: customers.filter((customer) => customer.role === "ADMIN").length,
    };
  }, [customers]);

  // Search and filters
  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        !search ||
        customer.name?.toLowerCase().includes(search) ||
        customer.email?.toLowerCase().includes(search) ||
        customer.phone?.toLowerCase().includes(search) ||
        String(customer.id).includes(search);

      const matchesRole = roleFilter === "ALL" || customer.role === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && customer.enabled) ||
        (statusFilter === "INACTIVE" && !customer.enabled);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [customers, searchTerm, roleFilter, statusFilter]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getInitials = (name) => {
    if (!name) return "C";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  // Enable / disable customer
  const handleStatusChange = async (customer) => {
    try {
      setIsUpdating(true);

      const newStatus = !customer.enabled;

      const response = await updateAdminUserStatus(customer.id, newStatus);

      setCustomers((prev) =>
        prev.map((item) => (item.id === customer.id ? response.data : item)),
      );

      setSelectedCustomer((prev) =>
        prev?.id === customer.id ? response.data : prev,
      );

      success(
        newStatus
          ? "Customer account enabled successfully."
          : "Customer account disabled successfully.",
      );
    } catch (err) {
      console.error("Error updating customer status:", err);

      error(err.response?.data?.message || "Unable to update customer status.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Change customer role
  const handleRoleChange = async (customer, newRole) => {
    if (!newRole || newRole === customer.role) return;

    try {
      setIsUpdating(true);

      const response = await updateAdminUserRole(customer.id, newRole);

      setCustomers((prev) =>
        prev.map((item) => (item.id === customer.id ? response.data : item)),
      );

      setSelectedCustomer(response.data);

      success("Customer role updated successfully.");
    } catch (err) {
      console.error("Error updating customer role:", err);

      error(err.response?.data?.message || "Unable to update customer role.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Delete customer
  const handleDeleteCustomer = async () => {
    if (!deleteCustomer) return;

    try {
      setIsDeleting(true);

      await deleteAdminUser(deleteCustomer.id);

      setCustomers((prev) =>
        prev.filter((customer) => customer.id !== deleteCustomer.id),
      );

      if (selectedCustomer?.id === deleteCustomer.id) {
        setSelectedCustomer(null);
      }

      success("Customer deleted successfully.");
    } catch (err) {
      console.error("Error deleting customer:", err);

      error(err.response?.data?.message || "Unable to delete customer.");
    } finally {
      setIsDeleting(false);
      setDeleteCustomer(null);
    }
  };

  return (
    <div className="admin-customers">
      {/* Page Header */}
      <div className="admin-customers-header">
        <div>
          <h1>Customers</h1>
          <p>Manage customer accounts and permissions.</p>
        </div>

        <button
          className="admin-customer-refresh-btn"
          onClick={fetchCustomers}
          disabled={loading}
        >
          <span className={loading ? "admin-customer-spinning" : ""}>↻</span>
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="admin-customer-stats">
        <div className="admin-customer-stat-card">
          <div className="admin-customer-stat-icon blue">U</div>
          <div>
            <p>Total Customers</p>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="admin-customer-stat-card">
          <div className="admin-customer-stat-icon green">A</div>
          <div>
            <p>Active Accounts</p>
            <h2>{stats.active}</h2>
          </div>
        </div>

        <div className="admin-customer-stat-card">
          <div className="admin-customer-stat-icon orange">I</div>
          <div>
            <p>Inactive Accounts</p>
            <h2>{stats.inactive}</h2>
          </div>
        </div>

        <div className="admin-customer-stat-card">
          <div className="admin-customer-stat-icon purple">A</div>
          <div>
            <p>Admin Accounts</p>
            <h2>{stats.admins}</h2>
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="admin-customers-container">
        <div className="admin-customers-toolbar">
          <div className="admin-customers-toolbar-title">
            <h2>All Customers</h2>
            <span>{filteredCustomers.length} records</span>
          </div>

          <div className="admin-customers-filters">
            <div className="admin-customer-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search name, email, phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="admin-customer-loading">
            <div className="admin-customer-spinner"></div>
            <p>Loading customers...</p>
          </div>
        ) : pageError ? (
          <div className="admin-customer-empty">
            <h3>Unable to load customers</h3>
            <p>{pageError}</p>
            <button onClick={fetchCustomers}>Try Again</button>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="admin-customer-empty">
            <div className="admin-customer-empty-icon">U</div>
            <h3>No customers found</h3>
            <p>
              {searchTerm || roleFilter !== "ALL" || statusFilter !== "ALL"
                ? "Try changing your search or filters."
                : "There are no customer accounts yet."}
            </p>
          </div>
        ) : (
          <div className="admin-customers-table-wrapper">
            <table className="admin-customers-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="admin-customer-info">
                        <div className="admin-customer-avatar">
                          {getInitials(customer.name)}
                        </div>

                        <div>
                          <strong>{customer.name}</strong>
                          <span>{customer.email}</span>
                          <small>ID: #{customer.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>{customer.phone || "N/A"}</td>

                    <td>
                      <span
                        className={`admin-customer-role ${
                          customer.role === "ADMIN" ? "admin" : "user"
                        }`}
                      >
                        {customer.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-customer-status ${
                          customer.enabled ? "active" : "inactive"
                        }`}
                      >
                        <span></span>
                        {customer.enabled ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>{formatDate(customer.createdAt)}</td>

                    <td>
                      <div className="admin-customer-actions">
                        <button
                          className="admin-customer-action-btn view"
                          onClick={() => setSelectedCustomer(customer)}
                          title="View details"
                        >
                          View
                        </button>

                        <button
                          className={`admin-customer-action-btn ${
                            customer.enabled ? "disable" : "enable"
                          }`}
                          onClick={() => handleStatusChange(customer)}
                          disabled={isUpdating}
                          title={
                            customer.enabled
                              ? "Disable account"
                              : "Enable account"
                          }
                        >
                          {customer.enabled ? "Disable" : "Enable"}
                        </button>

                        <button
                          className="admin-customer-action-btn delete"
                          onClick={() => setDeleteCustomer(customer)}
                          title="Delete customer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div
          className="admin-customer-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="admin-customer-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-customer-modal-header">
              <div>
                <h2>Customer Details</h2>
                <p>View and manage customer information.</p>
              </div>

              <button
                className="admin-customer-modal-close"
                onClick={() => setSelectedCustomer(null)}
              >
                ×
              </button>
            </div>

            <div className="admin-customer-modal-body">
              <div className="admin-customer-profile">
                <div className="admin-customer-profile-avatar">
                  {getInitials(selectedCustomer.name)}
                </div>

                <div>
                  <h3>{selectedCustomer.name}</h3>
                  <p>Customer ID: #{selectedCustomer.id}</p>
                </div>
              </div>

              <div className="admin-customer-detail-grid">
                <div>
                  <span>Email Address</span>
                  <strong>{selectedCustomer.email}</strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{selectedCustomer.phone || "N/A"}</strong>
                </div>

                <div>
                  <span>Account Status</span>
                  <strong>
                    {selectedCustomer.enabled ? "Active" : "Inactive"}
                  </strong>
                </div>

                <div>
                  <span>Joined On</span>
                  <strong>{formatDate(selectedCustomer.createdAt)}</strong>
                </div>

                <div>
                  <span>Last Updated</span>
                  <strong>{formatDate(selectedCustomer.updatedAt)}</strong>
                </div>
              </div>

              <div className="admin-customer-management">
                <h3>Account Management</h3>

                <label htmlFor="customer-role">Customer Role</label>

                <select
                  id="customer-role"
                  value={selectedCustomer.role}
                  onChange={(e) =>
                    handleRoleChange(selectedCustomer, e.target.value)
                  }
                  disabled={isUpdating}
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>

                <button
                  className={`admin-customer-modal-status-btn ${
                    selectedCustomer.enabled ? "disable" : "enable"
                  }`}
                  onClick={() => handleStatusChange(selectedCustomer)}
                  disabled={isUpdating}
                >
                  {selectedCustomer.enabled
                    ? "Disable Account"
                    : "Enable Account"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteCustomer && (
        <div
          className="admin-customer-modal-overlay"
          onClick={() => !isDeleting && setDeleteCustomer(null)}
        >
          <div
            className="admin-customer-confirm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-customer-confirm-icon">!</div>

            <h2>Delete Customer?</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{deleteCustomer.name}</strong>? This action cannot be
              undone.
            </p>

            <div className="admin-customer-confirm-actions">
              <button
                className="admin-customer-cancel-btn"
                onClick={() => setDeleteCustomer(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                className="admin-customer-delete-btn"
                onClick={handleDeleteCustomer}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete Customer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
