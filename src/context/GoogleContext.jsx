import { createContext, useContext, useEffect, useState } from "react";
import GoogleService from "../services/GoogleService";

const GoogleContext = createContext();

export const GoogleProvider = ({ children }) => {
  const [spreadsheets, setSpreadsheets]     = useState([]);
  const [sheets, setSheets]                 = useState([]);
  const [headers, setHeaders]               = useState([]);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [selectedSpreadsheet, setSelectedSpreadsheet] = useState(null);
  const [selectedSheet, setSelectedSheet]   = useState(null);
  const [loading, setLoading]               = useState(false);
  const [error, setError]                   = useState(null);
  const [exportSuccess, setExportSuccess]   = useState(false);
  const [isConnected, setIsConnected]       = useState(
    () => !!localStorage.getItem("googleAccessToken"),
  );

  useEffect(() => {
    const syncConnection = () => {
      setIsConnected(!!localStorage.getItem("googleAccessToken"));
    };

    window.addEventListener("storage", syncConnection);
    window.addEventListener("google-auth-updated", syncConnection);

    return () => {
      window.removeEventListener("storage", syncConnection);
      window.removeEventListener("google-auth-updated", syncConnection);
    };
  }, []);

  const pickToken = (payload, keys) => {
    for (const key of keys) {
      const value = payload?.[key];
      if (typeof value === "string" && value.trim()) return value;
    }
    return "";
  };

  const loginWithGoogle = async (options = {}) => {
    const { popup = false, redirectUri = "" } = options;

    const res = await GoogleService.getAuthUrl(redirectUri);
    let authUrl = res?.data?.url || res?.data;

    if (!authUrl) {
      throw new Error("Google authorization URL not returned");
    }

    if (redirectUri) {
      try {
        const parsed = new URL(authUrl);
        if (parsed.searchParams.has("redirect_uri")) {
          parsed.searchParams.set("redirect_uri", redirectUri);
          authUrl = parsed.toString();
        }
      } catch {
      }
    }

    if (popup) {
      const popupWindow = window.open(
        authUrl,
        "google-drive-connect",
        "width=560,height=700,menubar=no,toolbar=no,status=no",
      );

      if (!popupWindow) {
        window.location.href = authUrl;
        return null;
      }

      return popupWindow;
    }

    window.location.href = authUrl;
    return null;
  };

  const handleCallback = async (code) => {
    setLoading(true);
    setError(null);
    try {
      const res = await GoogleService.callback(code);

      const payload = res?.data?.data || res?.data || {};
      const accessToken = pickToken(payload, ["accessToken", "AccessToken", "token"]);
      const refreshToken = pickToken(payload, ["refreshToken", "RefreshToken"]);

      if (!accessToken) {
        throw new Error("Google token was not returned from server");
      }

      localStorage.setItem("googleAccessToken", accessToken);
      if (refreshToken) {
        localStorage.setItem("googleRefreshToken", refreshToken);
      }
      setIsConnected(true);
      window.dispatchEvent(new Event("google-auth-updated"));

      return true;
    } catch (err) {
      setError(err?.message || "Google login failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const loadSpreadsheets = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await GoogleService.getSpreadsheets();
      setSpreadsheets(res.data);
    } catch (err) {
      setError("Failed to load spreadsheets");
    } finally {
      setLoading(false);
    }
  };

  const loadSheets = async (spreadsheetId) => {
    setLoading(true);
    setError(null);
    try {
      setSelectedSpreadsheet(spreadsheetId);
      const res = await GoogleService.getSheets(spreadsheetId);
      setSheets(res.data);
      setHeaders([]);
      setSelectedColumns([]);
    } catch (err) {
      setError("Failed to load sheets");
    } finally {
      setLoading(false);
    }
  };

  const loadHeaders = async (sheetName) => {
    setLoading(true);
    setError(null);
    try {
      setSelectedSheet(sheetName);
      const res = await GoogleService.getHeaders(selectedSpreadsheet, sheetName);
      setHeaders(res.data.headers || []);
      setSelectedColumns(res.data.headers || []); // select all by default
    } catch (err) {
      setError("Failed to load headers");
    } finally {
      setLoading(false);
    }
  };

  const toggleColumn = (col) => {
    setSelectedColumns((prev) =>
      prev.includes(col)
        ? prev.filter((c) => c !== col)
        : [...prev, col]
    );
  };

  const exportData = async (data) => {
    setLoading(true);
    setError(null);
    setExportSuccess(false);
    try {
      await GoogleService.export(
        selectedSpreadsheet,
        selectedSheet,
        selectedColumns,
        data
      );
      setExportSuccess(true);
      return { success: true, error: "" };
    } catch (err) {
      const details =
        err.response?.data?.message ||
        err.response?.data?.inner ||
        err.response?.data?.stackTrace ||
        err.response?.data?.error ||
        "Export failed";
      setError(details);
      return { success: false, error: details };
    } finally {
      setLoading(false);
    }
  };

  const disconnectGoogle = () => {
    localStorage.removeItem("googleAccessToken");
    localStorage.removeItem("googleRefreshToken");
    setIsConnected(false);
    window.dispatchEvent(new Event("google-auth-updated"));
    setSpreadsheets([]);
    setSheets([]);
    setHeaders([]);
    setSelectedColumns([]);
    setSelectedSpreadsheet(null);
    setSelectedSheet(null);
  };

  return (
    <GoogleContext.Provider value={{
      spreadsheets, sheets, headers,
      selectedColumns, selectedSpreadsheet, selectedSheet,
      loading, error, exportSuccess, isConnected,
      loginWithGoogle, handleCallback,
      loadSpreadsheets, loadSheets, loadHeaders,
      toggleColumn, exportData, disconnectGoogle
    }}>
      {children}
    </GoogleContext.Provider>
  );
};

export const useGoogle = () => useContext(GoogleContext);