import React, { useState } from 'react';
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { User, Lock, ShoppingBag, Bell, MapPin } from "lucide-react";
import authApi from "../../api/authApi";
import { updateProfile } from "../../features/auth/authSlice";
import { isValidPassword, isValidEmail, isRequired } from "../../../utils/validateForm";
import getErrorMessage from "../../../utils/getErrorMessage";
import { fieldErrors, firstFieldError } from "../../../utils/fieldErrors";
import useToast from "../../hooks/useToast";
import SettingsMenuButton from "../../components/account/SettingsMenuButton";
import SettingsInput from "../../components/account/SettingsInput";
import Toast from "../../components/common/Toast";
import AddressesTab from "./AddressesTab";
import NotificationsTab from "../../components/account/NotificationsTab";

// ?tab=notifications opens that tab (links from the bell and emails)
const TAB_PARAMS = { notifications: "Notifications", addresses: "Saved Addresses", security: "Security & Password" };

const Settings = () => {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(() => TAB_PARAMS[tabParam] ?? "General Profile");
  // Already on this page and the bell links here again: follow the new ?tab=
  const [seenTabParam, setSeenTabParam] = useState(tabParam);
  if (tabParam !== seenTabParam) {
    setSeenTabParam(tabParam);
    if (TAB_PARAMS[tabParam]) setActiveTab(TAB_PARAMS[tabParam]);
  }
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();

  const handleMenuClick = (label) => {
    if (label === "Order History") {
      navigate("/orders");
      return;
    }
    setActiveTab(label);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "General Profile": return <GeneralProfile showToast={showToast} />;
      case "Saved Addresses": return <AddressesTab showToast={showToast} />;
      case "Security & Password": return <SecuritySettings showToast={showToast} />;
      case "Notifications": return <NotificationsTab />;
      default: return <GeneralProfile showToast={showToast} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfbfb] py-12 px-6 md:px-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10">
          {/*font-[1000] -> font-black */}
          <h1 className="text-4xl font-black italic uppercase tracking-tighter text-gray-900">
            Account <span className="text-orange-600">Settings</span>
          </h1>
        </div>

        <div className="flex flex-col lg:flex-row gap-10">
          <div className="w-full lg:w-1/4 space-y-3">
            <SettingsMenuButton icon={<User size={20} />} label="General Profile" active={activeTab === "General Profile"} onClick={() => handleMenuClick("General Profile")} />
            <SettingsMenuButton icon={<MapPin size={20} />} label="Saved Addresses" active={activeTab === "Saved Addresses"} onClick={() => handleMenuClick("Saved Addresses")} />
            <SettingsMenuButton icon={<Lock size={20} />} label="Security & Password" active={activeTab === "Security & Password"} onClick={() => handleMenuClick("Security & Password")} />
            <SettingsMenuButton icon={<ShoppingBag size={20} />} label="Order History" active={false} onClick={() => handleMenuClick("Order History")} />
            <SettingsMenuButton icon={<Bell size={20} />} label="Notifications" active={activeTab === "Notifications"} onClick={() => handleMenuClick("Notifications")} />
          </div>

          <div className="flex-1 bg-white rounded-[3rem] p-8 md:p-12 border border-gray-100 shadow-sm">
            {renderTabContent()}
          </div>
        </div>
      </div>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  );
};

// Initials for the round avatar (no photo upload yet): "Sam Channa" -> "SC"
const initials = (name = "") =>
  name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

const GeneralProfile = ({ showToast }) => {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user) ?? {};
  const [form, setForm] = useState(() => ({
    name: user.name ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    current_password: "",
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);

  const emailChanged = form.email.trim().toLowerCase() !== (user.email ?? "").toLowerCase();
  const since = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : null;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    const next = {};
    if (!isRequired(form.name)) next.name = "Please enter your name.";
    if (!isValidEmail(form.email)) next.email = "Please enter a valid email address.";
    if (emailChanged && !isRequired(form.current_password)) next.current_password = "Enter your current password to change your email.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const saved = await authApi.updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        ...(emailChanged ? { current_password: form.current_password } : {}),
      });
      dispatch(updateProfile(saved));
      setForm({ name: saved.name ?? "", email: saved.email ?? "", phone: saved.phone ?? "", current_password: "" });
      showToast(emailChanged ? "Saved. Check your new email to confirm it." : "Profile saved.");
    } catch (err) {
      const fields = fieldErrors(err);
      setErrors(Object.keys(fields).length ? fields : { form: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await authApi.resendVerification();
      showToast(res.message || "We sent you a new link.");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center gap-6 mb-8 pb-8 border-b border-gray-100">
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-orange-600 text-2xl font-black text-white">
          {initials(user.name)}
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-black text-2xl text-gray-900">{user.name}</h3>
          {since && <p className="text-gray-400 text-xs font-bold">Member since {since}</p>}
        </div>
      </div>

      {user.email_verified === false && (
        <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-amber-800">
            <b>Please confirm your email.</b> We sent a link to {user.email}.
          </p>
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="shrink-0 rounded-xl bg-white px-4 py-2 text-xs font-bold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100 disabled:opacity-60"
          >
            {resending ? "Sending…" : "Send the link again"}
          </button>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <Field error={errors.name}><SettingsInput label="Full Name" name="name" value={form.name} onChange={handleChange} /></Field>
        <Field error={errors.phone}><SettingsInput label="Phone Number" name="phone" type="tel" value={form.phone} onChange={handleChange} /></Field>
        <Field error={errors.email}><SettingsInput label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} /></Field>
        {emailChanged && (
          <Field error={errors.current_password} hint="Needed to change your email.">
            <SettingsInput label="Current Password" name="current_password" type="password" value={form.current_password} onChange={handleChange} />
          </Field>
        )}
      </div>
      {errors.form && <p className="mt-6 text-xs font-bold text-red-500">{errors.form}</p>}
      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-10 bg-orange-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest shadow-lg shadow-orange-600/20 disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save Changes"}
      </button>
    </div>
  );
};

// An input with its error (or a hint) under it
const Field = ({ error, hint, children }) => (
  <div>
    {children}
    {error ? (
      <p className="mt-1.5 ml-2 text-[11px] font-bold text-red-500">{error}</p>
    ) : hint ? (
      <p className="mt-1.5 ml-2 text-[11px] text-gray-400">{hint}</p>
    ) : null}
  </div>
);

const SecuritySettings = ({ showToast }) => {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleUpdate = async () => {
    setError("");
    if (!isRequired(form.current)) return setError("Please enter your current password.");
    if (!isValidPassword(form.next)) return setError("New password: at least 8 characters, with letters and numbers.");
    if (form.next !== form.confirm) return setError("New passwords do not match.");

    setSaving(true);
    try {
      const res = await authApi.changePassword({
        current_password: form.current,
        password: form.next,
        password_confirmation: form.confirm,
      });
      setForm({ current: "", next: "", confirm: "" });
      showToast(res.message || "Password changed.");
    } catch (err) {
      setError(firstFieldError(err) || getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <h3 className="text-xl font-black uppercase italic mb-2">Password & Security</h3>
      <p className="text-sm text-gray-500 mb-8">After you change it, other devices are signed out.</p>
      <div className="space-y-6 max-w-md">
        <SettingsInput label="Current Password" name="current" type="password" value={form.current} onChange={handleChange} />
        <SettingsInput label="New Password" name="next" type="password" value={form.next} onChange={handleChange} />
        <SettingsInput label="Confirm New Password" name="confirm" type="password" value={form.confirm} onChange={handleChange} />
        {error && <p className="text-[11px] font-bold text-red-500">{error}</p>}
        <button onClick={handleUpdate} disabled={saving} className="bg-black text-white px-10 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest disabled:opacity-60">
          {saving ? "Saving…" : "Update Password"}
        </button>
      </div>
    </div>
  );
};

export default Settings;