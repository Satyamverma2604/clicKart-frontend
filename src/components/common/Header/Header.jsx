import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/useAuth";
import logo from "../../../assets/clicKartLogo.svg";
import "./Header.css";

const Header = () => {
  const { isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login", { replace: true });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();

    navigate(
      query ? `/products?search=${encodeURIComponent(query)}` : "/products",
    );
    closeMenu();
  };

  return (
    <header className="ck-header">
      <div className="ck-announcement">
        Your next favourite find is just a click away.
      </div>

      <div className="ck-navbar">
        <Link
          to="/"
          className="ck-brand"
          onClick={closeMenu}
          aria-label="clicKart home"
        >
          <img src={logo} alt="" className="ck-brand-logo" />
          <span className="ck-brand-name">clicKart</span>
        </Link>

        <button
          type="button"
          className={`ck-menu-toggle ${menuOpen ? "is-open" : ""}`}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`ck-nav ${menuOpen ? "ck-nav-open" : ""}`}>
          <div className="ck-nav-links">
            <Link to="/" onClick={closeMenu}>
              Home
            </Link>
            <Link to="/products" onClick={closeMenu}>
              Shop
            </Link>
          </div>

          <form className="ck-search" onSubmit={handleSearch} role="search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search products..."
              aria-label="Search products"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="submit" aria-label="Submit search">
              Search
            </button>
          </form>

          <div className="ck-nav-actions">
            {isAuthenticated ? (
              <>
                <Link to="/cart" className="ck-cart-link" onClick={closeMenu}>
                  Cart
                </Link>
                <Link
                  to="/profile"
                  className="ck-account-link"
                  onClick={closeMenu}
                >
                  My Account
                </Link>
                <button
                  type="button"
                  className="ck-logout-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="ck-login-link" onClick={closeMenu}>
                  Login
                </Link>
                <Link
                  to="/register"
                  className="ck-register-button"
                  onClick={closeMenu}
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
