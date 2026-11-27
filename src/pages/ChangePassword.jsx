import { useState } from "react";
import Header from "../components/common/Header/Header";
import Footer from "../components/common/Footer/Footer";
import axiosInstance from "../api/axiosInstance";
import { useToast } from "../components/common/toast/useToast";
import "./ChangePassword.css";

import { useLocation, useNavigate } from "react-router-dom";

const ChangePassword = () => {
  const { success, error } = useToast();

  const location = useLocation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const validatePassword = (password) => {
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,100}$/;

    return passwordRegex.test(password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { currentPassword, newPassword, confirmPassword } = formData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      error("Please fill in all fields.");
      return;
    }

    if (!validatePassword(newPassword)) {
      error(
        "Password must contain at least 8 characters, uppercase, lowercase, number and special character.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      error("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      error("New password must be different from your current password.");
      return;
    }

    try {
      setLoading(true);

      await axiosInstance.put("/users/me/change-password", {
        currentPassword,
        newPassword,
      });

      success("Password changed successfully!");

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        navigate(location.state?.from || "/profile", {
          replace: true,
        });
      }, 1500);
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to change password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />

      <div className="ck-change-password-page">
        <div className="ck-change-password-container">
          <div className="ck-change-password-header">
            <h2>Change Password</h2>

            <p>Keep your account secure by updating your password regularly.</p>
          </div>

          <form className="ck-change-password-form" onSubmit={handleSubmit}>
            <div className="ck-password-field">
              <label htmlFor="currentPassword">Current Password</label>

              <div className="ck-password-input-wrapper">
                <input
                  type={showPasswords.current ? "text" : "password"}
                  id="currentPassword"
                  name="currentPassword"
                  placeholder="Enter current password"
                  value={formData.currentPassword}
                  onChange={handleChange}
                />

                <button
                  type="button"
                  className="ck-password-toggle"
                  onClick={() => togglePasswordVisibility("current")}
                  aria-label="Toggle current password visibility"
                >
                  <i
                    className={
                      showPasswords.current ? "fas fa-eye-slash" : "fas fa-eye"
                    }
                  ></i>
                </button>
              </div>
            </div>

            <div className="ck-password-field">
              <label htmlFor="newPassword">New Password</label>

              <div className="ck-password-input-wrapper">
                <input
                  type={showPasswords.new ? "text" : "password"}
                  id="newPassword"
                  name="newPassword"
                  placeholder="Enter new password"
                  value={formData.newPassword}
                  onChange={handleChange}
                />

                <button
                  type="button"
                  className="ck-password-toggle"
                  onClick={() => togglePasswordVisibility("new")}
                  aria-label="Toggle new password visibility"
                >
                  <i
                    className={
                      showPasswords.new ? "fas fa-eye-slash" : "fas fa-eye"
                    }
                  ></i>
                </button>
              </div>

              <small>
                Minimum 8 characters with uppercase, lowercase, number and
                special character.
              </small>
            </div>

            <div className="ck-password-field">
              <label htmlFor="confirmPassword">Confirm New Password</label>

              <div className="ck-password-input-wrapper">
                <input
                  type={showPasswords.confirm ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Confirm new password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />

                <button
                  type="button"
                  className="ck-password-toggle"
                  onClick={() => togglePasswordVisibility("confirm")}
                  aria-label="Toggle confirm password visibility"
                >
                  <i
                    className={
                      showPasswords.confirm ? "fas fa-eye-slash" : "fas fa-eye"
                    }
                  ></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="ck-change-password-btn"
              disabled={loading}
            >
              {loading ? "Updating Password..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default ChangePassword;
