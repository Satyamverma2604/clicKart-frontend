import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Header from "../components/common/Header/Header";
import Footer from "../components/common/Footer/Footer";

import { getAddresses, addAddress } from "../api/addressApi";
import { getCart } from "../api/cartApi";
import { createOrder } from "../api/orderApi";
import { createPayment, verifyPayment } from "../api/paymentApi";

import { useAuth } from "../context/useAuth";
import { useToast } from "../components/common/toast/useToast";

import "./Checkout.css";

const initialAddress = {
  houseNo: "",
  street: "",
  city: "",
  state: "",
  country: "India",
  postalCode: "",
  addressType: "HOME",
};

// Load Razorpay Checkout SDK
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const Checkout = () => {
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();
  const { success, error } = useToast();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [cart, setCart] = useState({
    id: null,
    items: [],
    totalAmount: 0,
  });

  const [addressForm, setAddressForm] = useState(initialAddress);

  const [loading, setLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [pageError, setPageError] = useState("");
  const [createdOrder, setCreatedOrder] = useState(null);

  // Fetch saved addresses and cart details
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", {
        replace: true,
        state: { from: "/checkout" },
      });
      return;
    }

    let cancelled = false;

    const fetchCheckoutData = async () => {
      try {
        setLoading(true);
        setPageError("");

        const [addressResponse, cartResponse] = await Promise.all([
          getAddresses(),
          getCart(),
        ]);

        if (cancelled) return;

        const fetchedAddresses = addressResponse.data || [];
        const fetchedCart = cartResponse.data;

        setAddresses(fetchedAddresses);

        setCart({
          id: fetchedCart.id,
          items: fetchedCart.items || [],
          totalAmount: fetchedCart.totalAmount || 0,
        });

        if (fetchedAddresses.length > 0) {
          setSelectedAddressId(String(fetchedAddresses[0].id));
        }
      } catch (err) {
        if (cancelled) return;

        if (err.response?.status === 401) {
          setPageError("Your session has expired. Please log in again.");
        } else {
          setPageError(
            err.response?.data?.message ||
              "Unable to load checkout details. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCheckoutData();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, navigate]);

  // Handle address form changes
  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add a new delivery address
  const handleAddAddress = async (event) => {
    event.preventDefault();

    try {
      setSavingAddress(true);

      const response = await addAddress(addressForm);
      const newAddress = response.data;

      setAddresses((previous) => [...previous, newAddress]);

      setSelectedAddressId(String(newAddress.id));

      setAddressForm(initialAddress);
      setShowAddressForm(false);

      success("Delivery address added successfully.");
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to add address. Please try again.",
      );
    } finally {
      setSavingAddress(false);
    }
  };

  // Create order and initiate Razorpay payment
  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      error("Please select a delivery address.");
      return;
    }

    if (cart.items.length === 0) {
      error("Your cart is empty.");
      return;
    }

    try {
      setPlacingOrder(true);

      // STEP 1: Create order in Spring Boot
      // Send OrderRequest as an object, not a number.
      const orderResponse = await createOrder({
        shippingAddressId: Number(selectedAddressId),
      });

      const order = orderResponse.data;

      // STEP 2: Create Razorpay order through backend
      const paymentResponse = await createPayment(order.id);

      const payment = paymentResponse.data;

      // STEP 3: Load Razorpay Checkout SDK
      const isScriptLoaded = await loadRazorpayScript();

      if (!isScriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      // STEP 4: Configure Razorpay Checkout
      const options = {
        key: payment.razorpayKeyId,

        // Razorpay expects the amount in paise.
        amount: Math.round(Number(payment.amount) * 100),

        currency: payment.currency,

        name: "clicKart",

        description: `Payment for Order #${order.id}`,

        order_id: payment.razorpayOrderId,

        theme: {
          color: "#678CD1",
        },

        handler: async function (razorpayResponse) {
          try {
            // STEP 5: Verify payment on backend
            const verificationResponse = await verifyPayment({
              orderId: order.id,
              razorpayOrderId: razorpayResponse.razorpay_order_id,
              razorpayPaymentId: razorpayResponse.razorpay_payment_id,
              razorpaySignature: razorpayResponse.razorpay_signature,
            });

            if (verificationResponse.data.status === "PAID") {
              setCreatedOrder({
                ...order,
                status: "CONFIRMED",
                paymentStatus: "PAID",
              });

              success("Payment successful! Your order is confirmed.");
            } else {
              error("Payment verification was unsuccessful.");
            }
          } catch (err) {
            error(
              err.response?.data?.message ||
                "Payment verification failed. Please contact support.",
            );
          }
        },

        modal: {
          ondismiss: function () {
            error("Payment window closed. Your order is still pending.");
          },
        },
      };

      // STEP 6: Open Razorpay Checkout
      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        error(
          response.error?.description || "Payment failed. Please try again.",
        );
      });

      razorpay.open();
    } catch (err) {
      error(
        err.response?.data?.message ||
          err.message ||
          "Unable to initiate payment. Please try again.",
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // Format currency
  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // Loading state
  if (loading) {
    return (
      <div className="ck-checkout-page">
        <Header />

        <main className="ck-checkout-main">
          <div className="ck-checkout-state">
            <div className="ck-checkout-spinner"></div>
            <p>Loading checkout details...</p>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // Error state
  if (pageError) {
    return (
      <div className="ck-checkout-page">
        <Header />

        <main className="ck-checkout-main">
          <div className="ck-checkout-state ck-checkout-error">
            <h2>Unable to load checkout</h2>
            <p>{pageError}</p>

            <Link to="/cart" className="ck-checkout-button">
              Back to Cart
            </Link>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // Successful payment confirmation
  if (createdOrder) {
    return (
      <div className="ck-checkout-page">
        <Header />

        <main className="ck-checkout-main">
          <section className="ck-order-success">
            <div className="ck-order-success-icon">✓</div>

            <h1>Payment Successful!</h1>

            <p>
              Your payment has been verified successfully. Thank you for
              shopping with clicKart!
            </p>

            <div className="ck-order-success-details">
              <div>
                <span>Order ID</span>
                <strong>#{createdOrder.id}</strong>
              </div>

              <div>
                <span>Order Status</span>
                <strong>{createdOrder.status}</strong>
              </div>

              <div>
                <span>Payment Status</span>
                <strong>{createdOrder.paymentStatus}</strong>
              </div>

              <div>
                <span>Total Amount</span>
                <strong>{formatPrice(createdOrder.totalAmount)}</strong>
              </div>
            </div>

            <Link to="/products" className="ck-checkout-button">
              Continue Shopping
            </Link>

            <Link to="/cart" className="ck-checkout-back-link">
              Back to Cart
            </Link>
          </section>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="ck-checkout-page">
      <Header />

      <main className="ck-checkout-main">
        <div className="ck-checkout-heading">
          <span className="ck-checkout-eyebrow">Almost there</span>

          <h1>Checkout</h1>

          <p>Confirm your delivery address and review your order.</p>
        </div>

        {cart.items.length === 0 ? (
          <section className="ck-checkout-empty">
            <h2>Your cart is empty</h2>

            <p>Add some products before proceeding to checkout.</p>

            <Link to="/products" className="ck-checkout-button">
              Explore Products
            </Link>
          </section>
        ) : (
          <div className="ck-checkout-layout">
            {/* DELIVERY ADDRESS */}
            <section className="ck-checkout-address-section">
              <div className="ck-checkout-section-heading">
                <div>
                  <span>01</span>
                  <h2>Delivery Address</h2>
                </div>

                <button
                  type="button"
                  className="ck-checkout-add-button"
                  onClick={() => setShowAddressForm(!showAddressForm)}
                >
                  {showAddressForm ? "Cancel" : "+ Add Address"}
                </button>
              </div>

              {addresses.length === 0 && !showAddressForm && (
                <div className="ck-checkout-no-address">
                  <p>You haven't added any delivery addresses yet.</p>

                  <button
                    type="button"
                    className="ck-checkout-button"
                    onClick={() => setShowAddressForm(true)}
                  >
                    Add Delivery Address
                  </button>
                </div>
              )}

              {/* SAVED ADDRESSES */}
              {addresses.map((address) => (
                <label
                  key={address.id}
                  className={`ck-address-card ${
                    selectedAddressId === String(address.id) ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="selectedAddress"
                    value={address.id}
                    checked={selectedAddressId === String(address.id)}
                    onChange={() => setSelectedAddressId(String(address.id))}
                  />

                  <div className="ck-address-card-content">
                    <div className="ck-address-card-header">
                      <strong>{address.addressType}</strong>

                      {selectedAddressId === String(address.id) && (
                        <span className="ck-address-selected">Selected</span>
                      )}
                    </div>

                    <p>
                      {address.houseNo}, {address.street}
                    </p>

                    <p>
                      {address.city}, {address.state} - {address.postalCode}
                    </p>

                    <p>{address.country}</p>
                  </div>
                </label>
              ))}

              {/* ADD NEW ADDRESS FORM */}
              {showAddressForm && (
                <form
                  className="ck-checkout-address-form"
                  onSubmit={handleAddAddress}
                >
                  <h3>Add New Address</h3>

                  <div className="ck-checkout-form-grid">
                    <div className="ck-checkout-field">
                      <label htmlFor="houseNo">House / Flat Number</label>

                      <input
                        id="houseNo"
                        name="houseNo"
                        value={addressForm.houseNo}
                        onChange={handleAddressChange}
                        placeholder="e.g. Flat 101"
                        maxLength={50}
                        required
                      />
                    </div>

                    <div className="ck-checkout-field">
                      <label htmlFor="street">Street / Locality</label>

                      <input
                        id="street"
                        name="street"
                        value={addressForm.street}
                        onChange={handleAddressChange}
                        placeholder="Enter street or locality"
                        maxLength={150}
                        required
                      />
                    </div>

                    <div className="ck-checkout-field">
                      <label htmlFor="city">City</label>

                      <input
                        id="city"
                        name="city"
                        value={addressForm.city}
                        onChange={handleAddressChange}
                        placeholder="Enter city"
                        maxLength={100}
                        required
                      />
                    </div>

                    <div className="ck-checkout-field">
                      <label htmlFor="state">State</label>

                      <input
                        id="state"
                        name="state"
                        value={addressForm.state}
                        onChange={handleAddressChange}
                        placeholder="Enter state"
                        maxLength={100}
                        required
                      />
                    </div>

                    <div className="ck-checkout-field">
                      <label htmlFor="postalCode">PIN Code</label>

                      <input
                        id="postalCode"
                        name="postalCode"
                        value={addressForm.postalCode}
                        onChange={handleAddressChange}
                        placeholder="6-digit PIN code"
                        inputMode="numeric"
                        pattern="[1-9][0-9]{5}"
                        maxLength={6}
                        required
                      />
                    </div>

                    <div className="ck-checkout-field">
                      <label htmlFor="country">Country</label>

                      <input
                        id="country"
                        name="country"
                        value={addressForm.country}
                        onChange={handleAddressChange}
                        maxLength={100}
                        required
                      />
                    </div>

                    <div className="ck-checkout-field">
                      <label htmlFor="addressType">Address Type</label>

                      <select
                        id="addressType"
                        name="addressType"
                        value={addressForm.addressType}
                        onChange={handleAddressChange}
                        required
                      >
                        <option value="HOME">Home</option>
                        <option value="WORK">Work</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="ck-checkout-button"
                    disabled={savingAddress}
                  >
                    {savingAddress ? "Saving Address..." : "Save Address"}
                  </button>
                </form>
              )}
            </section>

            {/* ORDER SUMMARY */}
            <aside className="ck-checkout-summary">
              <h2>Order Summary</h2>

              <div className="ck-checkout-products">
                {cart.items.map((item) => (
                  <div className="ck-checkout-product" key={item.id}>
                    <div className="ck-checkout-product-info">
                      <strong>{item.productName}</strong>

                      <span>Quantity: {item.quantity}</span>
                    </div>

                    <strong>{formatPrice(item.totalPrice)}</strong>
                  </div>
                ))}
              </div>

              <div className="ck-checkout-summary-divider"></div>

              <div className="ck-checkout-summary-row">
                <span>Subtotal</span>
                <strong>{formatPrice(cart.totalAmount)}</strong>
              </div>

              <div className="ck-checkout-summary-row">
                <span>Delivery</span>
                <strong className="ck-checkout-free">Free</strong>
              </div>

              <div className="ck-checkout-summary-divider"></div>

              <div className="ck-checkout-summary-total">
                <span>Total</span>

                <strong>{formatPrice(cart.totalAmount)}</strong>
              </div>

              <button
                type="button"
                className="ck-checkout-button ck-place-order-button"
                onClick={handlePlaceOrder}
                disabled={
                  placingOrder || !selectedAddressId || addresses.length === 0
                }
              >
                {placingOrder ? "Processing..." : "Place Order & Pay"}
              </button>

              <p className="ck-checkout-secure-note">
                Secure payment powered by Razorpay.
              </p>

              <Link to="/cart" className="ck-checkout-back-link">
                ← Back to Cart
              </Link>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;
