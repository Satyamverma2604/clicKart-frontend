import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { loginUser } from "../../api/authApi";
import { useTheme } from "../../context/useTheme";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../components/common/toast/useToast";
import AnimatedBackground from "../../components/common/AnimatedBackground";

import "./Auth.css";
import logo from "../../assets/clicKartLogo.svg";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { theme, toggleTheme } = useTheme();
  const { success, error } = useToast();
  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!username.trim() || !password) {
      error("Please enter your username and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await loginUser({
        username: username.trim(),
        password,
      });

      const { token, tokenType, expiresIn } = response.data;

      if (typeof token !== "string" || !token.trim()) {
        error("Login succeeded, but the authentication token is missing.");
        return;
      }

      // Update AuthContext and save JWT.
      const user = await login(token, tokenType || "Bearer", expiresIn ?? "");

      success("Login successful! Welcome back.");

      const destination =
        location.state?.from ||
        (user.role === "ADMIN" ? "/admin/dashboard" : "/");

      navigate(destination, { replace: true });
    } catch (err) {
      const status = err.response?.status;

      if (status === 400) {
        error(
          err.response?.data?.message ||
            "Invalid login request. Please check your username and password.",
        );
      } else if (status === 401 || status === 403) {
        setUsername("");
        setPassword("");
        error("Invalid username or password.");
      } else if (!err.response) {
        error("Cannot connect to the server. Please try again.");
      } else {
        error(err.response?.data?.message || "Login failed. Please try again.");
      }

      console.error("Login error:", {
        status,
        response: err.response?.data,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`auth-page ${theme === "dark" ? "dark" : ""}`}>
      <AnimatedBackground />

      <section className="auth-card">
        <div className="auth-topbar">
          <Link to="/" className="auth-brand" aria-label="clicKart home">
            <img src={logo} alt="clicKart logo" />
          </Link>

          <button
            type="button"
            className="auth-theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "☀ Light" : "☾ Dark"}
          </button>
        </div>

        <div className="auth-heading">
          <p className="auth-eyebrow">WELCOME BACK</p>
          <h1 className="auth-title">Sign in to clicKart</h1>
          <p className="auth-subtitle">
            Your next favorite thing is just a click away.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              name="username"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              disabled={loading}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>

            <div className="password-input-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                disabled={loading}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                disabled={loading}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-primary-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Create account</Link>
        </p>

        <Link to="/" className="auth-back-home">
          ← Back to home
        </Link>
      </section>
    </main>
  );
}

export default Login;
