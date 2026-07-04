import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

function safeParse(value) {
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("crm_token"));
  const [user, setUser] = useState(() => safeParse(localStorage.getItem("crm_user")));
  const [checking, setChecking] = useState(Boolean(localStorage.getItem("crm_token")));

  useEffect(() => {
    let ignore = false;

    async function loadMe() {
      if (!token) {
        setChecking(false);
        return;
      }

      try {
        const res = await api.get("/auth/me");
        const currentUser = res.data?.data || res.data?.user || res.data;

        if (!ignore && currentUser) {
          setUser(currentUser);
          localStorage.setItem("crm_user", JSON.stringify(currentUser));
        }
      } catch {
        if (!ignore) {
          localStorage.removeItem("crm_token");
          localStorage.removeItem("crm_user");
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!ignore) setChecking(false);
      }
    }

    loadMe();

    return () => {
      ignore = true;
    };
  }, [token]);

  async function login(email, password) {
    const res = await api.post("/auth/login", { email, password });
    const newToken = res.data?.token;
    const currentUser = res.data?.data || res.data?.user;

    if (!newToken) {
      throw new Error("Login token not received from backend.");
    }

    localStorage.setItem("crm_token", newToken);
    localStorage.setItem("crm_user", JSON.stringify(currentUser || {}));
    setToken(newToken);
    setUser(currentUser || {});

    return res.data;
  }

  function logout() {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_user");
    setToken(null);
    setUser(null);
    window.location.href = "/login";
  }

  const value = useMemo(
    () => ({
      token,
      user,
      checking,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, user, checking]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
