import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import authApi from "../../api/authApi";
import { updateProfile } from "../../features/auth/authSlice";

// Opened from the "confirm your email" message: /verify-email/:id/:hash?expires=..&signature=..
const VerifyEmail = () => {
  const { id, hash } = useParams();
  const { search } = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [state, setState] = useState({ status: "loading", message: "" });
  const sent = useRef(false); // StrictMode runs effects twice in development

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    authApi
      .verifyEmail(id, hash, search)
      .then((res) => {
        setState({ status: "ok", message: res.message || "Your email is confirmed." });
        if (user && String(user.id) === String(id)) dispatch(updateProfile({ email_verified: true }));
      })
      .catch((err) => {
        const status = err?.response?.status;
        setState({
          status: "error",
          message:
            status === 403
              ? "This link has expired or is not valid. Open Settings and send yourself a new one."
              : "We couldn't confirm your email right now. Please try again in a moment.",
        });
      });
  }, [id, hash, search, user, dispatch]);

  return (
    <div className="min-h-[60vh] bg-[#fbfbfb] px-6 py-20">
      <div className="mx-auto max-w-md rounded-3xl border border-gray-100 bg-white p-10 text-center">
        {state.status === "loading" && <Loader2 size={44} className="mx-auto mb-4 animate-spin text-orange-600" />}
        {state.status === "ok" && <CheckCircle2 size={44} className="mx-auto mb-4 text-emerald-500" />}
        {state.status === "error" && <XCircle size={44} className="mx-auto mb-4 text-red-500" />}

        <h1 className="mb-2 text-xl font-black text-gray-900">
          {state.status === "loading" ? "Confirming your email…" : state.status === "ok" ? "Email confirmed" : "Link not valid"}
        </h1>
        <p className="mb-8 text-sm text-gray-500">{state.message}</p>

        {state.status === "ok" && (
          <Link to="/" className="inline-block rounded-2xl bg-orange-600 px-8 py-3 text-xs font-black uppercase tracking-widest text-white">
            Start shopping
          </Link>
        )}
        {state.status === "error" && (
          <Link to="/settings" className="inline-block rounded-2xl bg-gray-900 px-8 py-3 text-xs font-black uppercase tracking-widest text-white">
            Go to Settings
          </Link>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
