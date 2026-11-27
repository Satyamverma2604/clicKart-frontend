import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { getMyProfile } from "../api/userApi";

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const clearAuthData = () => {
    localStorage.removeItem("clicKart-token");
    localStorage.removeItem("clicKart-tokenType");
    localStorage.removeItem("clicKart-expiresIn");

    setIsAuthenticated(false);
    setUser(null);
  };

  useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      const token = localStorage.getItem("clicKart-token");

      if (!token) {
        setIsAuthLoading(false);
        return;
      }

      try {
        const response = await getMyProfile();

        if (isMounted) {
          setUser(response.data);
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.error("Session validation failed:", err);

        if (isMounted && err.response?.status === 401) {
          clearAuthData();
        }
      } finally {
        if (isMounted) {
          setIsAuthLoading(false);
        }
      }
    };

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  // Login
  const login = async (token, tokenType = "Bearer", expiresIn = "") => {
    localStorage.setItem("clicKart-token", token);
    localStorage.setItem("clicKart-tokenType", tokenType);
    localStorage.setItem("clicKart-expiresIn", String(expiresIn));

    setIsAuthLoading(true);

    try {
      const response = await getMyProfile();

      setUser(response.data);
      setIsAuthenticated(true);

      return response.data;
    } catch (err) {
      clearAuthData();
      throw err;
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Update logged-in user's details in context
  const updateUser = (updatedUser) => {
    setUser((prevUser) => ({
      ...prevUser,
      ...updatedUser,
    }));
  };

  // Logout
  const logout = () => {
    clearAuthData();
    setIsAuthLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        role: user?.role,
        isAuthLoading,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
