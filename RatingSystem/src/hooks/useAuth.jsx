import { useState, useEffect, createContext, useContext } from "react";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    user: null,
    isAuthenticated: false,
    loading: true,
  });

  // 🔹 Check localStorage (persisted login)
  useEffect(() => {
    const storedUser = localStorage.getItem("rating-pro-user");
    if (storedUser) {
      setAuthState({
        user: JSON.parse(storedUser),
        isAuthenticated: true,
        loading: false,
      });
    } else {
      setAuthState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  // 🔹 Login from backend
  const login = async (email, password) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) return false;

      const data = await res.json();
      setAuthState({
        user: data.user,
        isAuthenticated: true,
        loading: false,
      });
      localStorage.setItem("rating-pro-user", JSON.stringify(data.user));
      return true;
    } catch (err) {
      console.error("Login failed:", err);
      return false;
    }
  };

  // 🔹 Logout
  const logout = () => {
    setAuthState({
      user: null,
      isAuthenticated: false,
      loading: false,
    });
    localStorage.removeItem("rating-pro-user");
  };

  // 🔹 Signup (register new user in backend)
  const signup = async (userData) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      if (!res.ok) return false;

      const data = await res.json();
      setAuthState({
        user: data.user,
        isAuthenticated: true,
        loading: false,
      });
      localStorage.setItem("rating-pro-user", JSON.stringify(data.user));
      return true;
    } catch (err) {
      console.error("Signup failed:", err);
      return false;
    }
  };

  // 🔹 Update password
  const updatePassword = async (newPassword) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/update-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: authState.user?.id,
          newPassword,
        }),
      });

      return res.ok;
    } catch (err) {
      console.error("Password update failed:", err);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{ authState, login, logout, signup, updatePassword }}
    >
      {children}
    </AuthContext.Provider>
  );
};
