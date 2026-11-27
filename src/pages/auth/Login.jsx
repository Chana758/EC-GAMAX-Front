import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../../features/auth/authSlice";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Mail, Lock, X, ArrowRight } from "lucide-react";
import { isValidEmail, isRequired } from "../../../utils/validateForm";
import { isAdminUser } from "../../../utils/roles";
import getErrorMessage from "../../../utils/getErrorMessage";
import authApi from "../../api/authApi";
import Button from "../../components/common/Button";
import IconButton from "../../components/common/IconButton";
import Input from "../../components/common/Input";
import PasswordInput from "../../components/common/PasswordInput";
import { loadFavorites } from "../../features/favorites/favoriteSlice";
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const from = typeof location.state?.from === "string" ? location.state.from : "/";

  const handleChange = (setter) => (e) => {
    setter(e.target.value);
    if (error) setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!isValidEmail(email)) return setError("Please enter a valid email address.");
    if (!isRequired(password)) return setError("Password is required.");

    try {
      setLoading(true);
      const res = await authApi.login({ email, password });
      // res = { success, message, data: { user, token } }
      const user = res.data.user;

      dispatch(loginSuccess({ user, token: res.data.token }));
      dispatch(loadFavorites({ mergeLocal: true }));
      // Admin → dashboard, Customer → previous page or home
      if (isAdminUser(user)) {
        navigate(from.startsWith("/admin") ? from : "/admin", { replace: true });
      } else {
        navigate(from, { replace: true });
      }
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
            type="button"
            onClick={() => navigate("/")}
            icon={X}
            variant="ghost"
            iconSize={18}
            title="Close"
            className="absolute top-4 right-4"
          />

          <h1 className="text-2xl font-black italic tracking-tighter text-white">
            GAM<span className="text-orange-500">MAX</span>
          </h1>
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-500 mt-1">
            Sign in to play
          </p>
        </div>

        <div className="p-7">
          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            <Input
              icon={Mail}
              variant="subtle"
              type="email"
              placeholder="Email"
              value={email}
              onChange={handleChange(setEmail)}
              autoComplete="email"
              required
            />

            <PasswordInput
              icon={Lock}
              variant="subtle"
              placeholder="Password"
              value={password}
              onChange={handleChange(setPassword)}
              autoComplete="current-password"
              required
            />

            <div className="flex justify-end -mt-1">
              <Link
                to="/forgot-password"
                className="text-[11px] font-bold text-gray-400 hover:text-orange-600 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            {error && (
              <p role="alert" className="text-[11px] font-bold text-red-500 -mt-1">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              icon={ArrowRight}
              className="mt-2"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-xs font-bold text-gray-400">
              New here?{" "}
              <Link
                to="/register"
                className="text-orange-600 hover:text-orange-700 underline underline-offset-4"
              >
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;