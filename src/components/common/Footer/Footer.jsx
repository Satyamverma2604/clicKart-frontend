import { Link } from "react-router-dom";
import logo from "../../../assets/clicKartLogo.svg";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="ck-footer">
      <div className="ck-footer-main">
        <div className="ck-footer-brand-block">
          <Link to="/" className="ck-footer-brand" aria-label="clicKart home">
            <img src={logo} alt="" />
            <span>clicKart</span>
          </Link>

          <p>
            Discover the things you love. Everyday essentials and great finds,
            all in one place.
          </p>
        </div>

        <div className="ck-footer-column">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/products">All Products</Link>
          <Link to="/cart">Shopping Cart</Link>
        </div>

        <div className="ck-footer-column">
          <h3>Your Account</h3>
          <Link to="/login">Login</Link>
          <Link to="/register">Create Account</Link>
          <Link to="/profile">My Account</Link>
        </div>

        <div className="ck-footer-column">
          <h3>Shopping with us</h3>
          <p>Simple shopping</p>
          <p>Secure payments</p>
          <p>Convenient ordering</p>
        </div>
      </div>

      <div className="ck-footer-bottom">
        <span>© {new Date().getFullYear()} clicKart. All rights reserved.</span>
        <span className="ck-footer-tagline">Your world. Your finds.</span>
      </div>
    </footer>
  );
};

export default Footer;
