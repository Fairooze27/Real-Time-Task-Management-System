import React, { createContext, useState, useContext, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("access_token"));

  const logout = () => {
    localStorage.removeItem("access_token");
    setToken(null);
    setUser(null);
    delete axiosInstance.defaults.headers.common["Authorization"];
  };

  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${token}`;
      // Fetch profile to verify
      axiosInstance
        .get("/profile/")
        .then((res) => setUser(res.data))
        .catch((err) => {
          console.error("Token invalid:", err);
          logout();
        });
    }
  }, [token]);

  const login = async (credentials) => {
    try {
      const res = await axiosInstance.post("/login/", credentials);
      const { access, user: u } = res.data;
      localStorage.setItem("access_token", access);
      setToken(access);
      setUser(u);
      axiosInstance.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${access}`;
    } catch (err) {
      throw new Error("Login failed");
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
