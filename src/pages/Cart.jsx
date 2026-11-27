import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Header from "../components/common/Header/Header";
import Footer from "../components/common/Footer/Footer";

import { getCart, updateCartItem, removeCartItem } from "../api/cartApi";

import { useAuth } from "../context/useAuth";
import { useToast } from "../components/common/toast/useToast";


import "./Cart.css";

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function Cart() {
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();
  const { success, error } = useToast();

  const [cart, setCart] = useState({
    id: null,
    items: [],
    totalAmount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [updatingProductId, setUpdatingProductId] = useState(null);
  const [removingProductId, setRemovingProductId] = useState(null);

  // Fetch cart data
  const loadCart = useCallback(async () => {
    try {
      setPageError("");

      const response = await getCart();
      setCart(response.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setCart({ id: null, items: [], totalAmount: 0 });
      } else if (err.response?.status === 401) {
        setPageError("Your session has expired. Please sign in again.");
      } else {
        setPageError(
          err.response?.data?.message || "Unable to load your cart.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, []); 

  // Authentication check and initial cart loading
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", {
        replace: true,
        state: { from: "/cart" },
      });
      return;
    }

    let cancelled = false;

    const fetchCart = async () => {
      try {
        setPageError("");

        const response = await getCart();

        if (!cancelled) {
          setCart(response.data);
        }
      } catch (err) {
        if (cancelled) return;

        if (err.response?.status === 404) {
          setCart({ id: null, items: [], totalAmount: 0 });
        } else if (err.response?.status === 401) {
          setPageError("Your session has expired. Please sign in again.");
        } else {
          setPageError(
            err.response?.data?.message || "Unable to load your cart.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCart();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, navigate]);

  // Update product quantity
  const handleQuantityChange = async (productId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;

    if (newQuantity < 1 || updatingProductId !== null) return;

    try {
      setUpdatingProductId(productId);

      const response = await updateCartItem(productId, newQuantity);

      setCart(response.data);
      success("Cart quantity updated.");
    } catch (err) {
      error(
        err.response?.data?.message || "Unable to update product quantity.",
      );
    } finally {
      setUpdatingProductId(null);
    }
  };

  // Remove product from cart
  const handleRemoveItem = async (productId) => {
    if (removingProductId !== null || updatingProductId !== null) return;

    try {
      setRemovingProductId(productId);

      await removeCartItem(productId);

      setCart((previous) => {
        const updatedItems = previous.items.filter(
          (item) => item.productId !== productId,
        );

        const totalAmount = updatedItems.reduce(
          (total, item) => total + Number(item.totalPrice || 0),
          0,
        );

        return {
          ...previous,
          items: updatedItems,
          totalAmount,
        };
      });

      success("Product removed from your cart.");
    } catch (err) {
      error(
        err.response?.data?.message || "Unable to remove product from cart.",
      );
    } finally {
      setRemovingProductId(null);
    }
  };

  // Navigate to checkout
  const handleCheckout = () => {
    navigate("/checkout");
  };

  const items = cart?.items || [];
  const isEmpty = items.length === 0;
  const subtotal = Number(cart?.totalAmount || 0);

  return (
    <div className="ck-cart-page">
      <Header />

      <main className="ck-cart-main">
        <div className="ck-cart-heading">
          <div>
            <p className="ck-cart-eyebrow">YOUR SHOPPING BAG</p>
            <h1>My Cart</h1>
            <p className="ck-cart-subtitle">
              Review your selected products before checkout.
            </p>
          </div>

          <Link to="/products" className="ck-cart-continue">
            ← Continue Shopping
          </Link>
        </div>

        {loading ? (
          <div className="ck-cart-state" role="status">
            <div className="ck-cart-spinner" />
            <p>Loading your cart...</p>
          </div>
        ) : pageError ? (
          <div className="ck-cart-state ck-cart-error" role="alert">
            <h2>Unable to load cart</h2>
            <p>{pageError}</p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                loadCart();
              }}
            >
              Try Again
            </button>
          </div>
        ) : isEmpty ? (
          <section className="ck-cart-empty">
            <div className="ck-cart-empty-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>
              Looks like you haven't added anything to your cart yet. Explore
              our products and find something you love.
            </p>

            <Link to="/products" className="ck-cart-shop-button">
              Start Shopping
            </Link>
          </section>
        ) : (
          <section className="ck-cart-layout">
            <div className="ck-cart-items-section">
              <div className="ck-cart-items-header">
                <h2>Cart Items</h2>
                <span>{items.length} products</span>
              </div>

              <div className="ck-cart-items">
                {items.map((item) => (
                  <article className="ck-cart-item" key={item.productId}>
                    <div className="ck-cart-item-image">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.productName} />
                      ) : (
                        <div className="ck-cart-image-placeholder">
                          {item.productName?.charAt(0)?.toUpperCase() || "P"}
                        </div>
                      )}
                    </div>

                    <div className="ck-cart-item-info">
                      <Link
                        to={`/products/${item.productId}`}
                        className="ck-cart-product-name"
                      >
                        {item.productName}
                      </Link>

                      <p className="ck-cart-unit-price">
                        {formatPrice(item.price)} / unit
                      </p>

                      <div className="ck-cart-item-actions">
                        <div className="ck-cart-quantity">
                          <button
                            type="button"
                            disabled={
                              item.quantity <= 1 ||
                              updatingProductId !== null ||
                              removingProductId !== null
                            }
                            onClick={() =>
                              handleQuantityChange(
                                item.productId,
                                item.quantity,
                                -1,
                              )
                            }
                            aria-label={`Decrease ${item.productName} quantity`}
                          >
                            −
                          </button>

                          <span>
                            {updatingProductId === item.productId
                              ? "..."
                              : item.quantity}
                          </span>

                          <button
                            type="button"
                            disabled={
                              updatingProductId !== null ||
                              removingProductId !== null
                            }
                            onClick={() =>
                              handleQuantityChange(
                                item.productId,
                                item.quantity,
                                1,
                              )
                            }
                            aria-label={`Increase ${item.productName} quantity`}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="ck-cart-remove"
                          disabled={
                            removingProductId !== null ||
                            updatingProductId !== null
                          }
                          onClick={() => handleRemoveItem(item.productId)}
                        >
                          {removingProductId === item.productId
                            ? "Removing..."
                            : "Remove"}
                        </button>
                      </div>
                    </div>

                    <div className="ck-cart-item-total">
                      {formatPrice(item.totalPrice)}
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <aside className="ck-cart-summary">
              <h2>Order Summary</h2>

              <div className="ck-cart-summary-row">
                <span>Products ({items.length})</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="ck-cart-summary-row">
                <span>Shipping</span>
                <span className="ck-cart-free">Calculated at checkout</span>
              </div>

              <div className="ck-cart-summary-divider" />

              <div className="ck-cart-summary-total">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <p className="ck-cart-summary-note">
                Final shipping charges and order total will be calculated during
                checkout.
              </p>

              <button
                type="button"
                className="ck-cart-checkout-button"
                disabled={
                  updatingProductId !== null || removingProductId !== null
                }
                onClick={handleCheckout}
              >
                Proceed to Checkout →
              </button>

              <Link to="/products" className="ck-cart-back-link">
                Continue Shopping
              </Link>
            </aside>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Cart;
