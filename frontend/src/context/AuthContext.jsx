import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import apiRequest from "../services/api.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore the user's session when the application loads.
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("applyflow_token");

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const data = await apiRequest("/auth/me");
        setUser(data.user);
      } catch {
        localStorage.removeItem("applyflow_token");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    verifySession();
  }, []);

  // Register a new account
  const register = async (fullName, email, password) => {
    try {
      const data = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({ fullName, email, password }),
      });

      localStorage.setItem("applyflow_token", data.token);
      setUser(data.user);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  };

  // Log in an existing user
  const login = async (email, password) => {
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      localStorage.setItem("applyflow_token", data.token);
      setUser(data.user);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  };

  // Update the authenticated user's profile.
  const updateProfile = async (fullName) => {
    try {
      const data = await apiRequest("/auth/me", {
        method: "PUT",
        body: JSON.stringify({ fullName }),
      });

      // Update the shared authenticated user immediately.
      setUser(data.user);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  };

  // Save the user's job search and notification preferences.
  const updatePreferences = async (preferences) => {
    try {
      const data = await apiRequest("/auth/preferences", {
        method: "PUT",
        body: JSON.stringify(preferences),
      });
      setUser((currentUser) => ({
        ...currentUser,
        preferences: data.preferences,
      }));

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  };
  // Log out the current user.
  const logout = () => {
    localStorage.removeItem("applyflow_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        updateProfile,
        updatePreferences,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
