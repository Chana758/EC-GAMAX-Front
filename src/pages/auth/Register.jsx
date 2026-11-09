import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { registerSuccess } from "../../features/auth/authSlice";
import { useNavigate, Link } from "react-router-dom";
import { User, Mail, Lock, X, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import {
  isValidEmail,
  isRequired,
  passwordRules,
} from "../../../utils/validateForm";
import authApi from "../../api/authApi";
import getErrorMessage from "../../../utils/getErrorMessage";
import Button from "../../components/common/Button";
import IconButton from "../../components/common/IconButton";
import Input from "../../components/common/Input";
import PasswordInput from "../../components/common/PasswordInput";

// "a, b and c"
const joinList = (items) =>
  items.length > 1
    ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
    : items[0];

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const fail = (msg) => {
    setIsError(true);
    setMessage(msg);
  };

  // Clear the old message as soon as the user edits a field
  const handleChange = (setter) => (e) => {
    setter(e.target.value);
    if (message) setMessage("");
  };

  // Returns an error message, or "" when everything is valid
  const validate = () => {
    if (!isRequired(name)) return "Please enter your name.";
    if (!isValidEmail(email)) return "Please enter a valid email address.";

    const rules = passwordRules(password);
    const missing = [];
    if (!rules.length) missing.push("at least 8 characters");
    if (!rules.letter) missing.push("a letter");
    if (!rules.number) missing.push("a number");
    if (missing.length) return `Password must include ${joinList(missing)}.`;

    if (password !== confirmPassword) return "Passwords do not match.";
    return "";
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const problem = validate();
    if (problem) return fail(problem);

    try {
      setLoading(true);
      const res = await authApi.register({
        name,
        email,
        password,
        password_confirmation: confirmPassword,
      });
      dispatch(registerSuccess({ user: res.data.user, token: res.data.token }));
      setIsError(false);
      setMessage("Account created successfully!");
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      fail(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafafa] font-sans p-4">
      <div className="w-full max-w-[340px] bg-white rounded-[32px] shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden relative">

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
            Create Elite Account
          </p>
        </div>

        <div className="p-7">
          <form onSubmit={handleRegister} className="space-y-3.5" noValidate>
            <Input
              icon={User}
              variant="bold"
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={handleChange(setName)}
              autoComplete="name"
              required
            />

            <Input
              icon={Mail}
              variant="bold"
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={handleChange(setEmail)}
              autoComplete="email"
              required
            />

            <PasswordInput
              icon={Lock}
              variant="bold"
              placeholder="Password"
              value={password}
              onChange={handleChange(setPassword)}
              autoComplete="new-password"
              required
            />

            <PasswordInput
              icon={Lock}
              variant="bold"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={handleChange(setConfirmPassword)}
              autoComplete="new-password"
              required
            />

            <Button
              type="submit"
              variant="primary"
              fullWidth
              icon={ArrowRight}
              className="mt-2"
              disabled={loading}
            >
              {loading ? "Signing up..." : "Sign Up"}
            </Button>

            {message && (
              <div
                role="alert"
                className={`flex items-start gap-2 mt-2 py-2.5 px-4 rounded-xl animate-in fade-in zoom-in duration-300 ${
                  isError ? "bg-red-50" : "bg-green-50"
                }`}
              >
                {isError ? (
                  <AlertCircle size={14} className="mt-px shrink-0 text-red-600" />
                ) : (
                  <CheckCircle2 size={14} className="mt-px shrink-0 text-green-600" />
                )}
                <p className={`text-[11px] font-bold leading-snug ${isError ? "text-red-600" : "text-green-600"}`}>
                  {message}
                </p>
              </div>
            )}
          </form>

          <div className="mt-8 text-center">
            <p className="text-xs font-bold text-gray-400">
              Already a member?{" "}
              <Link
                to="/login"
                className="text-orange-600 hover:text-orange-700 underline underline-offset-4 decoration-2 font-black"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;