import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/useAuth";
import { useToast } from "../../../components/common/toast/useToast";

import "./AdminSidebar.css";
import logo from "../../../assets/clicKartLogo.svg";

const AdminSidebar = ({ isOpen, closeSidebar }) => {
  const { logout, user } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();

  const navigationItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: "⌂",
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: "▣",
    },
    {
      name: "Categories",
      path: "/admin/categories",
      icon: "▤",
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: "▧",
    },
    {
      name: "Customers",
      path: "/admin/customers",
      icon: "♙",
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: "⚙",
    },
  ];

  const handleLogout = () => {
    logout();
    success("Logged out successfully.");
    navigate("/login", { replace: true });
  };

  return (
    <>
      {isOpen && (
        <div className="admin-sidebar-overlay" onClick={closeSidebar} />
      )}

      <aside className={`admin-sidebar ${isOpen ? "open" : ""}`}>
        <div className="admin-sidebar-brand">
          <img src={logo} alt="clicKart logo" />
          <div>
            <h2>clicKart</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="admin-sidebar-section">
          <p className="admin-sidebar-label">MAIN MENU</p>

          <nav className="admin-sidebar-nav">
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/admin/dashboard"}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "active" : ""}`
                }
                onClick={closeSidebar}
              >
                <span className="admin-nav-icon">{item.icon}</span>
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-user">
            <div className="admin-user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="admin-user-info">
              <strong>{user?.name || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout-button"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
