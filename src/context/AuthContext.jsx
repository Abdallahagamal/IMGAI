import { createContext, useContext, useEffect, useState } from "react";
import AuthService from "../services/AuthService";

const API_ORIGIN = (import.meta.env.VITE_API_ORIGIN || "https://imgai.runasp.net").replace(/\/$/, "");

const AuthContext = createContext();

const getTokenPayload = (token) => {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((char) => `%${(`00${char.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
};

const isTokenExpired = (token) => {
  const payload = getTokenPayload(token);
  const exp = Number(payload?.exp);
  if (!exp) return false;
  return Date.now() >= exp * 1000;
};

const pickClaim = (payload, keys) => {
  if (!payload) return null;
  for (const key of keys) {
    const value = payload[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return null;
};

const getUserFromToken = (token, fallbackEmail = "") => {
  const payload = getTokenPayload(token);

  const email =
    pickClaim(payload, [
      "email",
      "Email",
      "upn",
      "unique_name",
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",
    ]) || fallbackEmail;

  const name =
    pickClaim(payload, [
      "name",
      "Name",
      "given_name",
      "preferred_username",
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name",
    ]) || (email ? email.split("@")[0] : "User");

  const profileImage = pickClaim(payload, [
    "picture",
    "avatar",
    "profileImage",
    "ProfileImage",
    "profileImageUrl",
    "ProfileImageUrl",
  ]);

  return { name, email, profileImage };
};

const resolveProfileImage = (value) => {
  if (typeof value !== "string") return null;
  const image = value.trim();
  if (!image || image.toLowerCase() === "null" || image.toLowerCase() === "undefined") {
    return null;
  }
  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:") ||
    image.startsWith("blob:")
  ) {
    return image;
  }
  return image.startsWith("/") ? `${API_ORIGIN}${image}` : `${API_ORIGIN}/${image}`;
};

const normalizeUserFromApi = (payload, fallbackUser = {}) => {
  if (!payload || typeof payload !== "object") return fallbackUser;

  const email =
    payload.email ||
    payload.Email ||
    payload.userEmail ||
    payload.UserEmail ||
    fallbackUser.email ||
    "";

  const name =
    payload.name ||
    payload.Name ||
    payload.userName ||
    payload.UserName ||
    payload.username ||
    payload.Username ||
    fallbackUser.name ||
    (email ? email.split("@")[0] : "User");

  const profileImageRaw =
    payload.profileImage ||
    payload.ProfileImage ||
    payload.profileImageUrl ||
    payload.ProfileImageUrl ||
    payload.avatar ||
    payload.Avatar ||
    fallbackUser.profileImage ||
    null;

  return {
    name,
    email,
    profileImage: resolveProfileImage(profileImageRaw),
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const clearSession = () => {
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("googleAccessToken");
    localStorage.removeItem("googleRefreshToken");
    window.dispatchEvent(new Event("google-auth-updated"));
    setUser(null);
    setIsAuthenticated(false);
  };

  const hydrateUserProfile = async (fallbackUser = {}) => {
    try {
      const res = await AuthService.me();
      const payload =
        res?.data?.data ||
        res?.data?.user ||
        res?.data ||
        null;
      if (payload) {
        setUser(normalizeUserFromApi(payload, fallbackUser));
      }
    } catch {
      if (fallbackUser && Object.keys(fallbackUser).length > 0) {
        setUser((prev) => prev || fallbackUser);
      }
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("jwtToken");
    if (!token) return;

    if (isTokenExpired(token)) {
      clearSession();
      setError("Session expired. Please sign in again.");
      return;
    }

    const tokenUser = getUserFromToken(token);
    setUser(tokenUser);
    setIsAuthenticated(true);
    hydrateUserProfile(tokenUser);
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      const token = localStorage.getItem("jwtToken");
      if (!token) {
        setIsAuthenticated(false);
        return;
      }

      if (isTokenExpired(token)) {
        clearSession();
        setError("Session expired. Please sign in again.");
      }
    }, 30000);

    return () => clearInterval(intervalId);
  }, []);

  const login = async (email, password) => {
    setLoading(true)
    setError(null)
    try {
      const res = await AuthService.login({ email, password })

      const token = res?.data?.data || res?.data?.token || res?.data

      if (!token) {
        const message = 'No token returned from server'
        setError(message)
        return { success: false, error: message }
      }

      localStorage.setItem('jwtToken', token)

      if (isTokenExpired(token)) {
        clearSession()
        const message = 'Session expired. Please sign in again.'
        setError(message)
        return { success: false, error: message }
      }

      const tokenUser = getUserFromToken(token, email)
      setUser(tokenUser)
      setIsAuthenticated(true)
      await hydrateUserProfile(tokenUser)
      return { success: true, error: '' }
    } catch (err) {
      const responseData = err?.response?.data

      if (responseData?.errors && typeof responseData.errors === 'object') {
        const combined = Object.values(responseData.errors)
          .flat()
          .filter(Boolean)
          .join(' | ')
        const message = combined || 'Login failed'
        setError(message)
        return { success: false, error: message }
      }

      if (Array.isArray(responseData)) {
        const combined = responseData
          .map((item) => item?.description || item?.message)
          .filter(Boolean)
          .join(' | ')
        const message = combined || 'Login failed'
        setError(message)
        return { success: false, error: message }
      }

      const message =
        responseData?.message ||
        responseData?.title ||
        (typeof responseData === 'string' ? responseData : null) ||
        'Login failed'

      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }

  const register = async (data) => {
    setLoading(true);
    setError(null);
    try {
      await AuthService.register(data);
      return true;
    } catch (err) {
      const responseData = err?.response?.data;

      if (responseData?.errors && typeof responseData.errors === "object") {
        const combined = Object.values(responseData.errors)
          .flat()
          .filter(Boolean)
          .join(" | ");
        setError(combined || "Register failed");
        return false;
      }

      if (Array.isArray(responseData)) {
        const combined = responseData
          .map((item) => item?.description || item?.message)
          .filter(Boolean)
          .join(" | ");
        setError(combined || "Register failed");
        return false;
      }

      setError(
        responseData?.message ||
        responseData?.title ||
        (typeof responseData === "string" ? responseData : null) ||
        "Register failed",
      );
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    clearSession();
    try {
      await AuthService.logout();
    } catch {
    }
  };

  const forgetPassword = async (email) => {
    setLoading(true);
    setError(null);
    try {
      await AuthService.forgetPassword(email);
      return { success: true, error: "" };
    } catch (err) {
      const responseData = err?.response?.data;

      if (responseData?.errors && typeof responseData.errors === "object") {
        const combined = Object.values(responseData.errors)
          .flat()
          .filter(Boolean)
          .join(" | ");
        const message = combined || "Failed";
        setError(message);
        return { success: false, error: message };
      }

      if (Array.isArray(responseData)) {
        const combined = responseData
          .map((item) => item?.description || item?.message)
          .filter(Boolean)
          .join(" | ");
        const message = combined || "Failed";
        setError(message);
        return { success: false, error: message };
      }

      const message =
        responseData?.message ||
        responseData?.title ||
        (typeof responseData === "string" ? responseData : null) ||
        "Failed";

      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (data) => {
    setLoading(true);
    setError(null);
    try {
      await AuthService.resetPassword(data);
      return { success: true, error: "" };
    } catch (err) {
      const responseData = err?.response?.data;

      if (responseData?.errors && typeof responseData.errors === "object") {
        const combined = Object.values(responseData.errors)
          .flat()
          .filter(Boolean)
          .join(" | ");
        const message = combined || "Failed";
        setError(message);
        return { success: false, error: message };
      }

      if (Array.isArray(responseData)) {
        const combined = responseData
          .map((item) => item?.description || item?.message)
          .filter(Boolean)
          .join(" | ");
        const message = combined || "Failed";
        setError(message);
        return { success: false, error: message };
      }

      const message =
        responseData?.message ||
        responseData?.title ||
        (typeof responseData === "string" ? responseData : null) ||
        "Failed";

      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated, loading, error,
      login, register, logout,
      forgetPassword, resetPassword
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);