import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, X, ArrowRight, CheckCircle2 } from "lucide-react";
import { isValidEmail } from "../../../utils/validateForm";
import getErrorMessage from "../../../utils/getErrorMessage";
import authApi from "../../api/authApi";
import Button from "../../components/common/Button";
import IconButton from "../../components/common/IconButton";
import Input from "../../components/common/Input";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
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
            Reset your password
          </p>
        </div>

        <div className="p-7">
          {sent ? (
            <div className="text-center py-4">
              <div className="flex justify-center mb-4">
                <CheckCircle2 size={40} className="text-green-500" />
              </div>
              <h2 className="font-black text-gray-900 mb-2">Check your email</h2>
              {/* Same text whether or not the email has an account (the API does not say) */}
              <p className="text-sm text-gray-500 mb-6">
                If an account exists for <span className="font-bold text-gray-700">{email}</span>, we've sent
                a link to reset your password. The link works for 60 minutes.
              </p>
              <Link to="/login" className="text-orange-600 hover:text-orange-700 font-bold text-sm underline underline-offset-4">
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-gray-500 mb-2">
                Enter the email linked to your account and we'll send you a link to reset your password.
              </p>

              <Input
                icon={Mail}
                variant="subtle"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              {error && <p className="text-[11px] font-bold text-red-500 -mt-1">{error}</p>}

              <Button type="submit" variant="primary" fullWidth icon={ArrowRight} className="mt-2" disabled={loading}>
                {loading ? "Sending..." : "Send Reset Link"}
              </Button>

              <div className="mt-6 text-center">
                <p className="text-xs font-bold text-gray-400">
                  Remembered your password?{" "}
                  <Link to="/login" className="text-orange-600 hover:text-orange-700 underline underline-offset-4">
                    Login
                  </Link>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;