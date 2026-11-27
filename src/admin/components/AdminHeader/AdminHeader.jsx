import { useLocation } from "react-router-dom";

import { useAuth } from "../../../context/useAuth";
import { useTheme } from "../../../context/useTheme";

import "./AdminHeader.css";

const AdminHeader = ({ toggleSidebar }) => {
  const location = useLocation();

  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const pageTitles = {
    "/admin/dashboard": "Dashboard",
    "/admin/products": "Product Management",
    "/admin/categories": "Category Management",
    "/admin/orders": "Order Management",
    "/admin/customers": "Customer Management",
    "/admin/settings": "Admin Settings",
  };

  const pageTitle = pageTitles[location.pathname] || "Admin Panel";

  const adminInitial = user?.name?.charAt(0)?.toUpperCase() || "A";

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          type="button"
          className="admin-menu-toggle"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className="admin-header-heading">
          <h1>{pageTitle}</h1>
          <p>Welcome to clicKart administration</p>
        </div>
      </div>

      <div className="admin-header-right">
        <button
          type="button"
          className="admin-theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {theme === "dark" ? "☀" : "☾"}
        </button>

        <div className="admin-header-profile">
          <div className="admin-header-user-info">
            <strong>{user?.name || "Administrator"}</strong>
            <span>Admin</span>
          </div>

          <div className="admin-header-avatar">{adminInitial}</div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
