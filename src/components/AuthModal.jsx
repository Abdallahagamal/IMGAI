import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useAuthModal } from "../context/AuthModalContext";

const AuthModal = () => {
  const { isOpen, mode, switchMode, closeModal } = useAuthModal();
  const { login, register, forgetPassword, loading, error } = useAuth();

  const [signInValues, setSignInValues] = useState({ email: "", password: "" });
  const [signUpValues, setSignUpValues] = useState({
    userName: "",
    email: "",
    password: "",
    confirmPassword: "",
    profileImage: null,
  });
  const [imagePreview, setImagePreview] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) {
      setErrors({});
    }
  }, [isOpen]);

  const title = useMemo(
    () => {
      if (mode === "signup") return "Create account";
      if (mode === "forgot") return "Forgot password";
      return "Sign in";
    },
    [mode],
  );

  const handleSignInChange = (e) => {
    const { name, value } = e.target;
    setSignInValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null, general: null }));
  };

  const handleSignUpChange = (e) => {
    const { name, value } = e.target;
    setSignUpValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null, general: null }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setSignUpValues((prev) => ({ ...prev, profileImage: null }));
      setImagePreview("");
      return;
    }

    setSignUpValues((prev) => ({ ...prev, profileImage: file }));
    setErrors((prev) => ({ ...prev, profileImage: null, general: null }));
    setImagePreview(URL.createObjectURL(file));
  };

  const submitSignIn = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!signInValues.email) {
      setErrors((prev) => ({ ...prev, email: "Email is required" }));
      return;
    }
    if (!signInValues.password) {
      setErrors((prev) => ({ ...prev, password: "Password is required" }));
      return;
    }

    const result = await login(signInValues.email, signInValues.password);
    if (result?.success) {
      toast.success("Signed in successfully", { duration: 2200 });
      closeModal();
      return;
    }

    setErrors({ general: result?.error || error || "Login failed" });
  };

  const submitSignUp = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!signUpValues.userName.trim()) nextErrors.userName = "User name is required";
    if (!signUpValues.email.trim()) nextErrors.email = "Email is required";
    if (!signUpValues.password) nextErrors.password = "Password is required";
    if (signUpValues.password.length < 6) nextErrors.password = "Password must be at least 6 characters";
    if (signUpValues.confirmPassword !== signUpValues.password) nextErrors.confirmPassword = "Passwords do not match";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = new FormData();
    payload.append("UserName", signUpValues.userName.trim());
    payload.append("Email", signUpValues.email.trim());
    payload.append("Password", signUpValues.password);
    payload.append("ConfirmPassword", signUpValues.confirmPassword);
    if (signUpValues.profileImage) {
      payload.append("ProfileImage", signUpValues.profileImage);
    }

    const success = await register(payload);
    if (success) {
      toast.success("Account created successfully", { duration: 2200 });
      switchMode("signin");
      setSignInValues({ email: signUpValues.email.trim(), password: "" });
      return;
    }

    setErrors({ general: error || "Failed to create account" });
  };

  const submitForgotPassword = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!forgotEmail.trim()) {
      setErrors({ forgotEmail: "Email is required" });
      return;
    }

    const result = await forgetPassword(forgotEmail.trim());
    if (result?.success) {
      toast.success("Reset link sent to your email", { duration: 2200 });
      setSignInValues((prev) => ({ ...prev, email: forgotEmail.trim() }));
      switchMode("signin");
      return;
    }

    setErrors({ general: result?.error || error || "Failed to send reset link" });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[95] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/20 bg-[#1f2937]/90 shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <button type="button" onClick={closeModal} className="text-gray-300 hover:text-white text-xl leading-none">
            ×
          </button>
        </div>

        {errors.general && (
          <div className="mb-4 rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {errors.general}
          </div>
        )}

        {mode === "signin" ? (
          <form onSubmit={submitSignIn} className="space-y-4">
            <div>
              <label className="block mb-1 text-sm text-gray-300">Email</label>
              <input
                name="email"
                type="email"
                value={signInValues.email}
                onChange={handleSignInChange}
                className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white"
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-red-300">{errors.email}</p>}
            </div>

            <div>
              <label className="block mb-1 text-sm text-gray-300">Password</label>
              <input
                name="password"
                type="password"
                value={signInValues.password}
                onChange={handleSignInChange}
                className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white"
                placeholder="••••••••"
              />
              {errors.password && <p className="mt-1 text-xs text-red-300">{errors.password}</p>}
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(signInValues.email || "");
                  setErrors({});
                  switchMode("forgot");
                }}
                className="mt-2 text-xs text-indigo-300 hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1A247B] py-2 text-white disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        ) : mode === "signup" ? (
          <form onSubmit={submitSignUp} className="space-y-3">
            <div>
              <label className="block mb-1 text-sm text-gray-300">User name</label>
              <input
                name="userName"
                type="text"
                value={signUpValues.userName}
                onChange={handleSignUpChange}
                className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white"
              />
              {errors.userName && <p className="mt-1 text-xs text-red-300">{errors.userName}</p>}
            </div>

            <div>
              <label className="block mb-1 text-sm text-gray-300">Email</label>
              <input
                name="email"
                type="email"
                value={signUpValues.email}
                onChange={handleSignUpChange}
                className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white"
              />
              {errors.email && <p className="mt-1 text-xs text-red-300">{errors.email}</p>}
            </div>

            <div>
              <label className="block mb-1 text-sm text-gray-300">Password</label>
              <input
                name="password"
                type="password"
                value={signUpValues.password}
                onChange={handleSignUpChange}
                className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white"
              />
              {errors.password && <p className="mt-1 text-xs text-red-300">{errors.password}</p>}
            </div>

            <div>
              <label className="block mb-1 text-sm text-gray-300">Confirm password</label>
              <input
                name="confirmPassword"
                type="password"
                value={signUpValues.confirmPassword}
                onChange={handleSignUpChange}
                className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white"
              />
              {errors.confirmPassword && <p className="mt-1 text-xs text-red-300">{errors.confirmPassword}</p>}
            </div>

            <div>
              <label className="block mb-1 text-sm text-gray-300">Profile image (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white"
              />
              {imagePreview && <img src={imagePreview} alt="preview" className="mt-2 h-14 w-14 rounded-full object-cover" />}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1A247B] py-2 text-white disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Sign up"}
            </button>
          </form>
        ) : (
          <form onSubmit={submitForgotPassword} className="space-y-4">
            <p className="text-sm text-gray-300">
              Enter your account email and we will send a reset link.
            </p>

            <div>
              <label className="block mb-1 text-sm text-gray-300">Email</label>
              <input
                name="forgotEmail"
                type="email"
                value={forgotEmail}
                onChange={(e) => {
                  setForgotEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, forgotEmail: null, general: null }));
                }}
                className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white"
                placeholder="you@example.com"
              />
              {errors.forgotEmail && <p className="mt-1 text-xs text-red-300">{errors.forgotEmail}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1A247B] py-2 text-white disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>
        )}

        <div className="mt-4 text-sm text-gray-300">
          {mode === "signin" ? (
            <button type="button" onClick={() => switchMode("signup")} className="text-indigo-300 hover:underline">
              Don&apos;t have an account? Sign up
            </button>
          ) : mode === "signup" ? (
            <button type="button" onClick={() => switchMode("signin")} className="text-indigo-300 hover:underline">
              Already have an account? Sign in
            </button>
          ) : (
            <button type="button" onClick={() => switchMode("signin")} className="text-indigo-300 hover:underline">
              Back to Sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
