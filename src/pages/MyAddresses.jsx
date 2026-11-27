import { useEffect, useState } from "react";
import Header from "../components/common/Header/Header";
import Footer from "../components/common/Footer/Footer";

import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
} from "../api/addressApi";

import { useToast } from "../components/common/toast/useToast";
import "./MyAddresses.css";

const initialFormData = {
  houseNo: "",
  street: "",
  city: "",
  state: "",
  country: "India",
  postalCode: "",
  addressType: "HOME",
};

const MyAddresses = () => {
  const { success, error } = useToast();

  const [addresses, setAddresses] = useState([]);
  const [formData, setFormData] = useState(initialFormData);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteAddressId, setDeleteAddressId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loadError, setLoadError] = useState("");

  // Fetch addresses
  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await getAddresses();

      setAddresses(Array.isArray(response.data) ? response.data : []);

      return true;
    } catch (err) {
      console.error("Address fetching error:", err);

      setLoadError(
        err.response?.data?.message || "Unable to load your addresses.",
      );

      return false;
    } finally {
      setLoading(false);
    }
  };

  // Initial loading
  useEffect(() => {
    let isMounted = true;

    const loadAddresses = async () => {
      try {
        const response = await getAddresses();

        if (isMounted) {
          setAddresses(Array.isArray(response.data) ? response.data : []);
          setLoadError("");
        }
      } catch (err) {
        console.error("Address fetching error:", err);

        if (isMounted) {
          setLoadError(
            err.response?.data?.message || "Unable to load your addresses.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadAddresses();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open add form
  const handleAddClick = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setShowForm(true);
  };

  // Open edit form
  const handleEditClick = (address) => {
    setFormData({
      houseNo: address.houseNo || "",
      street: address.street || "",
      city: address.city || "",
      state: address.state || "",
      country: address.country || "India",
      postalCode: address.postalCode || "",
      addressType: address.addressType || "HOME",
    });

    setEditingId(address.id);
    setShowForm(true);
  };

  // Cancel form
  const handleCancel = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setShowForm(false);
  };

  // Add or update address
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      houseNo: formData.houseNo.trim(),
      street: formData.street.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      country: formData.country.trim(),
      postalCode: formData.postalCode.trim(),
      addressType: formData.addressType,
    };

    if (!/^\d{6}$/.test(payload.postalCode)) {
      error("Please enter a valid 6-digit PIN code.");
      return;
    }

    try {
      setSaving(true);

      if (editingId !== null) {
        await updateAddress(editingId, payload);
        success("Address updated successfully!");
      } else {
        await addAddress(payload);
        success("Address added successfully!");
      }

      handleCancel();

      const refreshed = await fetchAddresses();

      if (!refreshed) {
        error("Address saved, but the list could not be refreshed.");
      }
    } catch (err) {
      console.error("Address save error:", err);

      error(err.response?.data?.message || "Unable to save address.");
    } finally {
      setSaving(false);
    }
  };

  // Delete address
  const handleDelete = async (addressId) => {
    try {
      setDeletingId(addressId);

      await deleteAddress(addressId);

      setAddresses((prev) =>
        prev.filter((address) => address.id !== addressId),
      );

      setDeleteAddressId(null);

      success("Address deleted successfully!");
    } catch (err) {
      console.error("Address deletion error:", err);

      error(err.response?.data?.message || "Unable to delete address.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <Header />

      <main className="ck-address-main">
        <div className="ck-address-container">
          {/* Page Heading */}
          <div className="ck-address-heading">
            <div>
              <h1>My Addresses</h1>
              <p>Manage your saved addresses for faster and easier checkout.</p>
            </div>

            {!showForm && (
              <button
                type="button"
                className="ck-address-add-btn"
                onClick={handleAddClick}
              >
                <span>+</span> Add New Address
              </button>
            )}
          </div>

          {/* Address Form */}
          {showForm && (
            <section className="ck-address-form-card">
              <div className="ck-address-form-header">
                <div>
                  <h2>
                    {editingId !== null ? "Edit Address" : "Add New Address"}
                  </h2>
                  <p>Enter your complete delivery address.</p>
                </div>

                <button
                  type="button"
                  className="ck-address-close-btn"
                  onClick={handleCancel}
                  aria-label="Close address form"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="ck-address-form-grid">
                  <div className="ck-address-field">
                    <label htmlFor="houseNo">House / Flat / Building No.</label>
                    <input
                      id="houseNo"
                      name="houseNo"
                      type="text"
                      value={formData.houseNo}
                      onChange={handleChange}
                      placeholder="Flat 302, ABC Apartments"
                      required
                    />
                  </div>

                  <div className="ck-address-field">
                    <label htmlFor="street">Street / Area</label>
                    <input
                      id="street"
                      name="street"
                      type="text"
                      value={formData.street}
                      onChange={handleChange}
                      placeholder="Enter street or locality"
                      required
                    />
                  </div>

                  <div className="ck-address-field">
                    <label htmlFor="city">City</label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      required
                    />
                  </div>

                  <div className="ck-address-field">
                    <label htmlFor="state">State</label>
                    <input
                      id="state"
                      name="state"
                      type="text"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="Enter state"
                      required
                    />
                  </div>

                  <div className="ck-address-field">
                    <label htmlFor="country">Country</label>
                    <input
                      id="country"
                      name="country"
                      type="text"
                      value={formData.country}
                      onChange={handleChange}
                      placeholder="Enter country"
                      required
                    />
                  </div>

                  <div className="ck-address-field">
                    <label htmlFor="postalCode">PIN Code</label>
                    <input
                      id="postalCode"
                      name="postalCode"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      pattern="[0-9]{6}"
                      value={formData.postalCode}
                      onChange={handleChange}
                      placeholder="6-digit PIN code"
                      required
                    />
                  </div>

                  <div className="ck-address-field">
                    <label htmlFor="addressType">Address Type</label>
                    <select
                      id="addressType"
                      name="addressType"
                      value={formData.addressType}
                      onChange={handleChange}
                      required
                    >
                      <option value="HOME">Home</option>
                      <option value="WORK">Work</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>

                <div className="ck-address-form-actions">
                  <button
                    type="button"
                    className="ck-address-cancel-btn"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="ck-address-save-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId !== null
                        ? "Update Address"
                        : "Save Address"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Saved Addresses */}
          <section className="ck-address-list-section">
            <div className="ck-address-list-heading">
              <h2>Saved Addresses</h2>
              <span>{addresses.length} Address(es)</span>
            </div>

            {loading ? (
              <div className="ck-address-message">
                Loading your addresses...
              </div>
            ) : loadError ? (
              <div className="ck-address-message">
                <p>{loadError}</p>
                <button
                  type="button"
                  className="ck-address-add-btn"
                  onClick={fetchAddresses}
                >
                  Try Again
                </button>
              </div>
            ) : addresses.length === 0 ? (
              <div className="ck-address-empty">
                <div className="ck-address-empty-icon">📍</div>

                <h3>No addresses found</h3>

                <p>
                  You haven't saved any delivery addresses yet. Add an address
                  to make checkout easier.
                </p>

                {!showForm && (
                  <button
                    type="button"
                    className="ck-address-add-btn"
                    onClick={handleAddClick}
                  >
                    + Add Your First Address
                  </button>
                )}
              </div>
            ) : (
              <div className="ck-address-grid">
                {addresses.map((address) => (
                  <article className="ck-address-card" key={address.id}>
                    <div className="ck-address-card-header">
                      <div className="ck-address-type">
                        <span>📍</span>
                        {address.addressType}
                      </div>

                      <span className="ck-address-id">#{address.id}</span>
                    </div>

                    <div className="ck-address-details">
                      <h3>{address.houseNo}</h3>

                      <p>{address.street}</p>

                      <p>
                        {address.city}, {address.state}
                      </p>

                      <p>
                        {address.country} - {address.postalCode}
                      </p>
                    </div>

                    <div className="ck-address-card-actions">
                      <button
                        type="button"
                        className="ck-address-edit-btn"
                        onClick={() => handleEditClick(address)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="ck-address-delete-btn"
                        onClick={() => setDeleteAddressId(address.id)}
                        disabled={deletingId !== null}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />

      {/* Custom Delete Confirmation Modal */}
      {deleteAddressId !== null && (
        <div
          className="ck-delete-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && deletingId === null) {
              setDeleteAddressId(null);
            }
          }}
        >
          <div
            className="ck-delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ck-delete-title"
          >
            <div className="ck-delete-icon">!</div>

            <h2 id="ck-delete-title">Delete Address?</h2>

            <p>
              Are you sure you want to delete this address? It will no longer
              appear in your saved addresses.
            </p>

            <div className="ck-delete-actions">
              <button
                type="button"
                className="ck-delete-cancel"
                onClick={() => setDeleteAddressId(null)}
                disabled={deletingId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                className="ck-delete-confirm"
                onClick={() => handleDelete(deleteAddressId)}
                disabled={deletingId !== null}
              >
                {deletingId === deleteAddressId ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MyAddresses;
