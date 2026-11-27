import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import Header from "../components/common/Header/Header";
import Footer from "../components/common/Footer/Footer";

import { getMyProfile, updateMyProfile } from "../api/userApi";
import { useToast } from "../components/common/toast/useToast";

import "./Profile.css";

const Profile = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { success, error } = useToast();

  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  // Fetch profile details
  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await getMyProfile();
      const data = response.data;

      setProfile(data);

      setFormData({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
      });
    } catch (err) {
      console.error("Profile fetching error:", err);
      error(err.response?.data?.message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  // Initial profile loading
  useEffect(() => {
    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update profile
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await updateMyProfile(formData);
      const updatedProfile = response.data;

      setProfile(updatedProfile);

      setFormData({
        name: updatedProfile.name || "",
        email: updatedProfile.email || "",
        phone: updatedProfile.phone || "",
      });

      setEditing(false);
      success("Profile updated successfully!");
    } catch (err) {
      console.error("Profile update error:", err);
      error(err.response?.data?.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      name: profile.name || "",
      email: profile.email || "",
      phone: profile.phone || "",
    });

    setEditing(false);
  };

  // Loading state
  if (loading) {
    return (
      <>
        <Header />
        <main className="ck-profile-main">
          <div className="ck-profile-loading">Loading your profile...</div>
        </main>
        <Footer />
      </>
    );
  }

  // Error state
  if (!profile) {
    return (
      <>
        <Header />
        <main className="ck-profile-main">
          <div className="ck-profile-error">
            <p>Unable to load your profile.</p>
            <button type="button" onClick={fetchProfile}>
              Try Again
            </button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <main className="ck-profile-main">
        <div className="ck-profile-container">
          {/* Page Heading */}
          <div className="ck-profile-heading">
            <h1>My Account</h1>
            <p>Manage your personal information and account settings.</p>
          </div>

          <div className="ck-profile-layout">
            {/* Sidebar */}
            <aside className="ck-profile-sidebar">
              <div className="ck-profile-user">
                <div className="ck-profile-avatar">
                  {profile.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div>
                  <h3>{profile.name}</h3>
                  <p>{profile.email}</p>
                </div>
              </div>

              <nav className="ck-profile-navigation">
                <button
                  type="button"
                  className={location.pathname === "/profile" ? "active" : ""}
                  onClick={() => navigate("/profile")}
                >
                  <span>👤</span>
                  My Profile
                </button>

                <button
                  type="button"
                  className={
                    location.pathname === "/my-addresses" ? "active" : ""
                  }
                  onClick={() => navigate("/my-addresses")}
                >
                  <span>📍</span>
                  My Addresses
                </button>

                <button
                  type="button"
                  className={location.pathname === "/my-orders" ? "active" : ""}
                  onClick={() => navigate("/my-orders")}
                >
                  <span>📦</span>
                  My Orders
                </button>

                <button
                  type="button"
                  className={
                    location.pathname === "/change-password" ? "active" : ""
                  }
                  onClick={() => navigate("/change-password")}
                >
                  <span>🔒</span>
                  Change Password
                </button>
              </nav>
            </aside>

            {/* Main Profile Content */}
            <section className="ck-profile-content">
              <div className="ck-profile-content-header">
                <div>
                  <h2>Personal Information</h2>
                  <p>View and update your account information.</p>
                </div>

                {!editing && (
                  <button
                    type="button"
                    className="ck-profile-edit-btn"
                    onClick={() => setEditing(true)}
                  >
                    Edit Profile
                  </button>
                )}
              </div>

              <form onSubmit={handleUpdate}>
                <div className="ck-profile-form-grid">
                  {/* Full Name */}
                  <div className="ck-profile-field">
                    <label htmlFor="name">Full Name</label>

                    <input
                      id="name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={!editing}
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="ck-profile-field">
                    <label htmlFor="email">Email Address</label>

                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={!editing}
                      required
                    />
                  </div>

                  {/* Phone */}
                  <div className="ck-profile-field">
                    <label htmlFor="phone">Phone Number</label>

                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!editing}
                      required
                    />
                  </div>

                  {/* Role */}
                  <div className="ck-profile-field">
                    <label htmlFor="role">Account Role</label>

                    <input
                      id="role"
                      type="text"
                      value={profile.role || "USER"}
                      disabled
                    />
                  </div>
                </div>

                {/* Form Actions */}
                {editing && (
                  <div className="ck-profile-form-actions">
                    <button
                      type="button"
                      className="ck-profile-cancel-btn"
                      onClick={handleCancel}
                      disabled={saving}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="ck-profile-save-btn"
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </form>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default Profile;
