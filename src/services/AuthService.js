import api from "./api";

const AuthService = {
  login: (data) =>
    api.post("/Auth/login", data),

  register: (data) =>
    api.post("/Auth/register", data),

  logout: () =>
    api.post("/Auth/logout"),

  me: () =>
    api.get("/Auth/me"),

  forgetPassword: (email) =>
    api.post("/Auth/forget-password", { email }),

  resetPassword: (data) =>
    api.post("/Auth/reset-password", data),
};

export default AuthService;