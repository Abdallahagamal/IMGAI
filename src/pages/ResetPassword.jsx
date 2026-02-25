import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { resetPassword, loading } = useAuth();

  const [values, setValues] = useState({
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");

  const query = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const token = query.get("token") || query.get("Token") || "";
  const email = query.get("email") || query.get("Email") || "";

  const hasRequiredQuery = Boolean(token && email);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!hasRequiredQuery) {
      setError("Invalid reset link. Please request a new one.");
      return;
    }

    if (!values.password) {
      setError("Password is required.");
      return;
    }

    if (values.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (values.confirmPassword !== values.password) {
      setError("Passwords do not match.");
      return;
    }

    const payload = {
      email,
      token,
      newPassword: values.password,
      confirmPassword: values.confirmPassword,
      confirmNewPassword: values.confirmPassword,
      Email: email,
      Token: token,
      NewPassword: values.password,
      ConfirmPassword: values.confirmPassword,
      ConfirmNewPassword: values.confirmPassword,
    };

    const result = await resetPassword(payload);
    if (result?.success) {
      toast.success("Password changed successfully", { duration: 2200 });
      navigate("/", { replace: true });
      return;
    }

    setError(result?.error || "Unable to reset password.");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/20 bg-[#1f2937]/90 p-6 shadow-xl">
        <h1 className="text-2xl font-bold text-white mb-2">Set New Password</h1>
        <p className="text-sm text-gray-300 mb-6">Enter your new password to complete reset.</p>

        {!hasRequiredQuery && (
          <div className="mb-4 rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            Invalid or expired link. Please request a new reset email.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 text-sm text-gray-300">New password</label>
            <input
              name="password"
              type="password"
              value={values.password}
              onChange={handleChange}
              className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm text-gray-300">Confirm password</label>
            <input
              name="confirmPassword"
              type="password"
              value={values.confirmPassword}
              onChange={handleChange}
              className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !hasRequiredQuery}
            className="w-full rounded-lg bg-[#1A247B] py-2 text-white disabled:opacity-50"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
