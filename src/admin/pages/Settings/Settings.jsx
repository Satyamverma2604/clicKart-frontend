import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../../context/useAuth";
import { useToast } from "../../../components/common/toast/useToast";
import { useTheme } from "../../../context/useTheme";

import { updateMyProfile } from "../../../api/userApi";

import "./Settings.css";

const defaultSettings = {
  storeName: "clicKart",
  supportEmail: "support@clicKart.com",
  supportPhone: "",
  currency: "INR",
  lowStockAlert: 5,
  emailNotifications: true,
  orderNotifications: true,
};

const Settings = () => {
  const navigate = useNavigate();

  const { user, updateUser, logout } = useAuth();
  const { success, error } = useToast();
  const { theme, toggleTheme } = useTheme();

  const [settings, setSettings] = useState(defaultSettings);
  const [activeTab, setActiveTab] = useState("general");

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    const savedSettings = localStorage.getItem("clicKart-admin-settings");

    if (savedSettings) {
      try {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(savedSettings),
        });
      } catch {
        localStorage.removeItem("clicKart-admin-settings");
      }
    }
  }, []);

  // Load current admin details
  useEffect(() => {
    setProfileData({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
    });
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Profile input handler
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save general settings
  const handleSave = () => {
    try {
      localStorage.setItem("clicKart-admin-settings", JSON.stringify(settings));

      success("Settings saved successfully.");
    } catch {
      error("Unable to save settings.");
    }
  };

  // Save admin profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    const name = profileData.name.trim();
    const email = profileData.email.trim().toLowerCase();
    const phone = profileData.phone.trim();

    if (!name || !email) {
      error("Name and email are required.");
      return;
    }

    if (name.length < 2 || name.length > 100) {
      error("Name must be between 2 and 100 characters.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      error("Please enter a valid email address.");
      return;
    }

    try {
      setSavingProfile(true);

      const response = await updateMyProfile({
        name,
        email,
        phone: phone || null,
      });

      const updatedUser = response.data;

      const emailChanged = email.toLowerCase() !== user?.email?.toLowerCase();

      updateUser(updatedUser);

      if (emailChanged) {
        success("Profile updated. Please sign in again using your new email.");

        logout();

        navigate("/login", { replace: true });
        return;
      }

      success("Admin profile updated successfully.");
    } catch (err) {
      error(err.response?.data?.message || "Unable to update admin profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleReset = () => {
    setSettings(defaultSettings);

    localStorage.removeItem("clicKart-admin-settings");

    success("Settings restored to default.");
  };

  const handleChangePassword = () => {
    navigate("/change-password", {
      state: { from: "/admin/settings" },
    });
  };

  const tabs = [
    { id: "general", label: "General", icon: "⚙" },
    { id: "profile", label: "Admin Profile", icon: "👤" },
    { id: "notifications", label: "Notifications", icon: "🔔" },
    { id: "appearance", label: "Appearance", icon: "🎨" },
  ];

  return (
    <div className="admin-settings">
      <div className="settings-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your store and admin preferences.</p>
        </div>

        <button className="settings-reset-btn" onClick={handleReset}>
          Reset Settings
        </button>
      </div>

      <div className="settings-container">
        <aside className="settings-sidebar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`settings-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </aside>

        <div className="settings-content">
          {/* GENERAL SETTINGS */}

          {activeTab === "general" && (
            <section className="settings-section">
              <h2>General Settings</h2>
              <p>Manage your basic store information.</p>

              <div className="settings-form-grid">
                <div className="settings-field">
                  <label>Store Name</label>
                  <input
                    name="storeName"
                    value={settings.storeName}
                    onChange={handleChange}
                  />
                </div>

                <div className="settings-field">
                  <label>Support Email</label>
                  <input
                    type="email"
                    name="supportEmail"
                    value={settings.supportEmail}
                    onChange={handleChange}
                  />
                </div>

                <div className="settings-field">
                  <label>Support Phone</label>
                  <input
                    name="supportPhone"
                    value={settings.supportPhone}
                    onChange={handleChange}
                  />
                </div>

                <div className="settings-field">
                  <label>Currency</label>
                  <select
                    name="currency"
                    value={settings.currency}
                    onChange={handleChange}
                  >
                    <option value="INR">INR - Indian Rupee</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label>Low Stock Alert Quantity</label>
                  <input
                    type="number"
                    min="0"
                    name="lowStockAlert"
                    value={settings.lowStockAlert}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </section>
          )}

          {/* ADMIN PROFILE */}

          {activeTab === "profile" && (
            <section className="settings-section">
              <h2>Admin Profile</h2>
              <p>Manage your administrator account information.</p>

              <div className="settings-profile">
                <div className="settings-avatar">
                  {profileData.name?.charAt(0)?.toUpperCase() || "A"}
                </div>

                <div>
                  <h3>{profileData.name || "Administrator"}</h3>
                  <span>{user?.role || "ADMIN"}</span>
                </div>
              </div>

              <form onSubmit={handleSaveProfile}>
                <div className="settings-form-grid">
                  <div className="settings-field">
                    <label htmlFor="adminName">Full Name</label>
                    <input
                      type="text"
                      id="adminName"
                      name="name"
                      value={profileData.name}
                      onChange={handleProfileChange}
                      placeholder="Enter your name"
                      minLength={2}
                      maxLength={100}
                      required
                    />
                  </div>

                  <div className="settings-field">
                    <label htmlFor="adminEmail">Email Address</label>
                    <input
                      type="email"
                      id="adminEmail"
                      name="email"
                      value={profileData.email}
                      onChange={handleProfileChange}
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <div className="settings-field">
                    <label htmlFor="adminPhone">Phone Number</label>
                    <input
                      type="tel"
                      id="adminPhone"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleProfileChange}
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>

                <div className="settings-profile-actions">
                  <button
                    type="submit"
                    className="settings-save-btn"
                    disabled={savingProfile}
                  >
                    {savingProfile ? "Saving Profile..." : "Save Profile"}
                  </button>
                </div>
              </form>

              <div className="settings-password-card">
                <div>
                  <h3>Password & Security</h3>
                  <p>
                    Change your administrator account password to keep your
                    account secure.
                  </p>
                </div>

                <button
                  type="button"
                  className="settings-password-btn"
                  onClick={handleChangePassword}
                >
                  Change Password
                </button>
              </div>
            </section>
          )}

          {/* NOTIFICATIONS */}

          {activeTab === "notifications" && (
            <section className="settings-section">
              <h2>Notification Preferences</h2>
              <p>Choose which store notifications you want to enable.</p>

              <label className="settings-toggle-row">
                <div>
                  <strong>Email Notifications</strong>
                  <p>Receive store updates through email.</p>
                </div>

                <input
                  type="checkbox"
                  name="emailNotifications"
                  checked={settings.emailNotifications}
                  onChange={handleChange}
                />
              </label>

              <label className="settings-toggle-row">
                <div>
                  <strong>Order Notifications</strong>
                  <p>Receive notifications for new orders.</p>
                </div>

                <input
                  type="checkbox"
                  name="orderNotifications"
                  checked={settings.orderNotifications}
                  onChange={handleChange}
                />
              </label>
            </section>
          )}

          {/* APPEARANCE */}

          {activeTab === "appearance" && (
            <section className="settings-section">
              <h2>Appearance</h2>
              <p>Customize your admin dashboard appearance.</p>

              <div className="settings-theme-row">
                <div>
                  <strong>Dark Mode</strong>
                  <p>Switch between light and dark themes.</p>
                </div>

                <button
                  type="button"
                  className={`settings-theme-btn ${
                    theme === "dark" ? "enabled" : ""
                  }`}
                  onClick={toggleTheme}
                >
                  {theme === "dark" ? "Dark Mode" : "Light Mode"}
                </button>
              </div>
            </section>
          )}

          {/* SAVE SETTINGS */}

          {activeTab !== "profile" && activeTab !== "appearance" && (
            <div className="settings-footer">
              <button
                type="button"
                className="settings-save-btn"
                onClick={handleSave}
              >
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
