import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Lock, X, ArrowRight, CheckCircle2 } from "lucide-react";
import { isValidPassword } from "../../../utils/validateForm";
import getErrorMessage from "../../../utils/getErrorMessage";
import authApi from "../../api/authApi";
import { logout } from "../../features/auth/authSlice";
import Button from "../../components/common/Button";
import IconButton from "../../components/common/IconButton";
import Input from "../../components/common/Input";

// Opened from the email link: /reset-password?token=...&email=...
const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Same rule as the API (RegisterRequest / ResetPasswordRequest)
    if (!isValidPassword(password)) {
      setError("Password must be at least 8 characters, with letters and numbers.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      await authApi.resetPassword({ token, email, password, password_confirmation: confirmPassword });
      // The API logged this account out everywhere: forget any token saved in this browser too
      dispatch(logout());
      setDone(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      // e.g. "This password reset token is invalid." (used or older than 60 minutes)
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafafa] font-sans p-4">
      <div className="w-full max-w-[350px] bg-white rounded-[32px] shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden relative">

        <div className="bg-[#111] py-8 px-6 text-center relative">
          <IconButton
            onClick={() => navigate("/login")}
            icon={X}
            variant="ghost"
            iconSize={18}
            title="Back to login"
            className="absolute top-4 right-4"
          />

          {/* CHANGED: font-[1000] -> font-black */}
          <h1 className="text-2xl font-black italic tracking-tighter text-white">
            GAM<span className="text-orange-500">MAX</span>
          </h1>
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-500 mt-1">
            Create a new password
          </p>
        </div>

        <div className="p-7">
          {!token || !email ? (
            <div className="text-center py-4">
              <h2 className="font-black text-gray-900 mb-2">This link is incomplete</h2>
              <p className="text-sm text-gray-500 mb-6">
                Open the link from the email again, or ask for a new one.
              </p>
              <Link to="/forgot-password" className="text-orange-600 hover:text-orange-700 font-bold text-sm underline underline-offset-4">
                Get a new link
              </Link>
            </div>
          ) : done ? (
            <div className="text-center py-4">
              <div className="flex justify-center mb-4">
                <CheckCircle2 size={40} className="text-green-500" />
              </div>
              <h2 className="font-black text-gray-900 mb-2">Password updated!</h2>
              <p className="text-sm text-gray-500">Redirecting you to login...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-gray-500 mb-2">
                New password for <span className="font-bold text-gray-700">{email}</span>
              </p>

              <Input
                icon={Lock}
                variant="subtle"
                type="password"
                placeholder="New Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <Input
                icon={Lock}
                variant="subtle"
                type="password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              {error && <p className="text-[11px] font-bold text-red-500 -mt-1">{error}</p>}

              <Button type="submit" variant="primary" fullWidth icon={ArrowRight} className="mt-2" disabled={loading}>
                {loading ? "Saving..." : "Reset Password"}
              </Button>

              <p className="text-center text-xs font-bold text-gray-400">
                Link expired?{" "}
                <Link to="/forgot-password" className="text-orange-600 hover:text-orange-700 underline underline-offset-4">
                  Get a new one
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;