import { useState, useEffect, createContext, useContext } from "react";
import { apiPost } from "../api"; // path adjust if needed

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
    token: null,
    isAuthenticated: false,
    loading: true,
  });

  // Load token/user from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem("rating-pro-token");
    const storedUser = localStorage.getItem("rating-pro-user");
    if (storedToken && storedUser) {
      setAuthState({
        user: JSON.parse(storedUser),
        token: storedToken,
        isAuthenticated: true,
        loading: false,
      });
    } else {
      setAuthState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  // Login with backend
  const login = async (email, password) => {
    try {
      const data = await apiPost("/auth/login", { email, password });
      if (data.token) {
        setAuthState({
          user: { email }, // you can expand this by fetching full user from backend if needed
          token: data.token,
          isAuthenticated: true,
          loading: false,
        });
        localStorage.setItem("rating-pro-token", data.token);
        localStorage.setItem("rating-pro-user", JSON.stringify({ email }));
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Register with backend
  const signup = async ({ name, email, password }) => {
    try {
      const data = await apiPost("/auth/register", { name, email, password });
      if (data.id) {
        setAuthState({
          user: { name, email, id: data.id },
          token: null, // need to login to get token
          isAuthenticated: false,
          loading: false,
        });
        localStorage.setItem("rating-pro-user", JSON.stringify({ name, email, id: data.id }));
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const logout = () => {
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
    });
    localStorage.removeItem("rating-pro-token");
    localStorage.removeItem("rating-pro-user");
  };

  const updatePassword = async (newPassword) => {
    // you can add backend call here later
    return true;
  };

  return (
    <AuthContext.Provider
      value={{ authState, login, logout, signup, updatePassword }}
    >
      {children}
    </AuthContext.Provider>
  );
};
