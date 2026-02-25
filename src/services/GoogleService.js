import api from "./api";

const googleToken = () => localStorage.getItem("googleAccessToken");
let cachedGoogleProviderName = "";

const buildExportPayload = (
  providerName,
  spreadsheetId,
  sheetName,
  selectedColumns,
  data,
) => ({
  providerName,
  data: {
    accessToken: googleToken(),
    spreadsheetId,
    sheetName,
    includeHeaders: true,
    selectedColumns,
    data,
  },
});

const resolveGoogleProviderName = async () => {
  if (cachedGoogleProviderName) return cachedGoogleProviderName;

  try {
    const providersRes = await api.get("/google/export/providers");
    const providers = Array.isArray(providersRes?.data) ? providersRes.data : [];
    const googleProvider = providers.find((name) =>
      typeof name === "string" && name.toLowerCase().includes("google"),
    );

    cachedGoogleProviderName = googleProvider || "GoogleSheets";
    return cachedGoogleProviderName;
  } catch {
    cachedGoogleProviderName = "GoogleSheets";
    return cachedGoogleProviderName;
  }
};

const GoogleService = {
  // Auth
  getAuthUrl: (redirectUri) =>
    api.get("/google/auth-url", {
      params: redirectUri ? { redirectUri } : undefined,
    }),

  callback: (code) =>
    api.get(`/google/callback?code=${code}`),

  refreshToken: (refreshToken) =>
    api.post("/google/refresh-token", { refreshToken }),

  // Drive
  getSpreadsheets: () =>
    api.get("/google/spreadsheets", {
      headers: { AccessToken: googleToken() },
    }),

  getSheets: (spreadsheetId) =>
    api.get(`/google/spreadsheets/${spreadsheetId}/sheets`, {
      headers: { AccessToken: googleToken() },
    }),

  getHeaders: (spreadsheetId, sheetName) =>
    api.get(`/google/spreadsheets/${spreadsheetId}/sheets/${sheetName}/headers`, {
      headers: { AccessToken: googleToken() },
    }),

  // Export
  getProviders: () =>
    api.get("/google/export/providers"),

  export: async (spreadsheetId, sheetName, selectedColumns, data) => {
    const providerName = await resolveGoogleProviderName();
    const payload = buildExportPayload(
      providerName,
      spreadsheetId,
      sheetName,
      selectedColumns,
      data,
    );

    return api.post("/google/export", payload);
  },
};

export default GoogleService;