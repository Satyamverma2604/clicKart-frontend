import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import Header from "../components/common/Header/Header";
import Footer from "../components/common/Footer/Footer";

import { getProductById } from "../api/productApi";
import { addItemToCart } from "../api/cartApi";

import { useAuth } from "../context/useAuth";
import { useToast } from "../components/common/toast/useToast";

import "./ProductDetails.css";

const formatPrice = (price) =>
  Number(price).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const ProductDetails = () => {
  const { id } = useParams();

  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, logout } = useAuth();
  const { success, error: showError } = useToast();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    let ignore = false;

    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setQuantity(1);

        const data = await getProductById(id);

        if (!ignore) {
          setProduct(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load this product. It may not exist.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadProduct();

    return () => {
      ignore = true;
    };
  }, [id]);

  const available =
    product?.active !== false && Number(product?.stockQuantity) > 0;

  const handleQuantityChange = (change) => {
    setQuantity((current) => {
      const next = current + change;
      return Math.max(1, Math.min(next, Number(product?.stockQuantity) || 1));
    });
  };

  const handleAddToCart = async () => {
    if (addingToCart || !available) return;

    if (!isAuthenticated) {
      showError("Please sign in to add products to your cart.");

      navigate("/login", {
        state: { from: location },
      });

      return;
    }

    try {
      setAddingToCart(true);

      await addItemToCart(product.id, quantity);

      success(`${product.name} added to your cart!`);
    } catch (err) {
      const status = err.response?.status;

      if (status === 401) {
        logout();

        showError("Your session has expired. Please sign in again.");

        navigate("/login", {
          state: { from: location },
        });

        return;
      }

      showError(
        err.response?.data?.message ||
          "Unable to add this product to your cart.",
      );
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <div className="ck-details-page">
      <Header />

      <main className="ck-details-main">
        <nav className="ck-details-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/products">Products</Link>
          <span>/</span>
          <span>{product?.name || "Product details"}</span>
        </nav>

        {loading ? (
          <div className="ck-details-state" role="status">
            <div className="ck-details-spinner" />
            <p>Loading product details...</p>
          </div>
        ) : error ? (
          <div className="ck-details-state ck-details-error" role="alert">
            <h2>Product unavailable</h2>
            <p>{error}</p>
            <Link className="ck-details-primary-link" to="/products">
              Browse products
            </Link>
          </div>
        ) : product ? (
          <section className="ck-details-layout">
            <div className="ck-details-image-panel">
              {product.imageUrl ? (
                <img
                  className="ck-details-image"
                  src={product.imageUrl}
                  alt={product.name}
                />
              ) : (
                <div className="ck-details-image-placeholder">
                  <span>{product.name?.charAt(0)?.toUpperCase() || "P"}</span>
                  <p>Product image unavailable</p>
                </div>
              )}
            </div>

            <div className="ck-details-info">
              <Link className="ck-details-back" to="/products">
                ← Back to products
              </Link>

              <p className="ck-details-brand">{product.brand || "clicKart"}</p>

              <h1>{product.name}</h1>

              <div className="ck-details-price">
                {formatPrice(product.price)}
              </div>

              <div
                className={
                  available
                    ? "ck-details-stock available"
                    : "ck-details-stock unavailable"
                }
              >
                <span className="ck-details-stock-dot" />
                {available
                  ? `${product.stockQuantity} available`
                  : "Currently unavailable"}
              </div>

              <div className="ck-details-divider" />

              <h2 className="ck-details-section-title">Product description</h2>

              <p className="ck-details-description">
                {product.description ||
                  "No description is available for this product yet."}
              </p>

              <div className="ck-details-divider" />

              <div className="ck-details-quantity-row">
                <span>Quantity</span>

                <div className="ck-details-quantity">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={!available || quantity <= 1 || addingToCart}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span aria-live="polite">{quantity}</span>

                  <button
                    type="button"
                    onClick={() => handleQuantityChange(1)}
                    disabled={
                      !available ||
                      quantity >= Number(product.stockQuantity) ||
                      addingToCart
                    }
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="ck-details-cart-actions">
                <button
                  type="button"
                  className="ck-details-add-button"
                  disabled={!available || addingToCart}
                  onClick={handleAddToCart}
                >
                  {!available
                    ? "Out of stock"
                    : addingToCart
                      ? "Adding..."
                      : "Add to cart"}
                </button>

                <button
                  type="button"
                  className="ck-details-go-cart-button"
                  onClick={() => navigate("/cart")}
                >
                  Go to Cart
                </button>
              </div>

              <div className="ck-details-trust">
                <div>
                  <span>✓</span>
                  <p>Secure checkout</p>
                </div>
                <div>
                  <span>✓</span>
                  <p>Reliable order processing</p>
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetails;
