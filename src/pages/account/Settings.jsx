import React, { useState } from 'react';
import { useNavigate, useSearchParams } from "react-router-dom";
import { User, Lock, ShoppingBag, Bell, Camera, MapPin } from "lucide-react";
import pic from "../../assets/Images/pic1.jpg";
import { storage } from "../../../utils/storage";
import { isValidPassword, isRequired } from "../../../utils/validateForm";
import useToast from "../../hooks/useToast";
import SettingsMenuButton from "../../components/account/SettingsMenuButton";
import SettingsInput from "../../components/account/SettingsInput";
import Toast from "../../components/common/Toast";
import AddressesTab from "./AddressesTab";
import NotificationsTab from "../../components/account/NotificationsTab";

const DEFAULT_PROFILE = {
  fullName: "Sam Channa",
  email: "channa.sam@example.com",
  phone: "+855 12 345 678",
  location: "Phnom Penh, Cambodia",
};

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

const GeneralProfile = ({ showToast }) => {
  const [profile, setProfile] = useState(() => storage.get("profile", DEFAULT_PROFILE));

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleSave = () => {
    storage.set("profile", profile);
    showToast("Profile updated successfully!");
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center gap-6 mb-10 pb-10 border-b border-gray-100">
        <div className="relative">
          <img src={pic} className="w-24 h-24 rounded-full object-cover border-4 border-orange-50" alt="profile" />
          <button className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-md border border-gray-100"><Camera size={14} /></button>
        </div>
        <div>
          <h3 className="font-black text-2xl text-gray-900 uppercase italic">{profile.fullName}</h3>
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Lead Developer</p>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <SettingsInput label="Full Name" name="fullName" value={profile.fullName} onChange={handleChange} />
        <SettingsInput label="Email Address" name="email" value={profile.email} onChange={handleChange} />
        <SettingsInput label="Phone Number" name="phone" value={profile.phone} onChange={handleChange} />
        <SettingsInput label="Location" name="location" value={profile.location} onChange={handleChange} />
      </div>
      <button onClick={handleSave} className="mt-10 bg-orange-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest shadow-lg shadow-orange-600/20">
        Save Changes
      </button>
    </div>
  );
};

const SecuritySettings = ({ showToast }) => {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleUpdate = () => {
    setError("");
    if (!isRequired(form.current)) {
      setError("Please enter your current password.");
      return;
    }
    if (!isValidPassword(form.next)) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (form.next !== form.confirm) {
      setError("New passwords do not match.");
      return;
    }
    setForm({ current: "", next: "", confirm: "" });
    showToast("Password updated successfully!");
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <h3 className="text-xl font-black uppercase italic mb-8">Password & Security</h3>
      <div className="space-y-6 max-w-md">
        <SettingsInput label="Current Password" name="current" type="password" value={form.current} onChange={handleChange} />
        <SettingsInput label="New Password" name="next" type="password" value={form.next} onChange={handleChange} />
        <SettingsInput label="Confirm New Password" name="confirm" type="password" value={form.confirm} onChange={handleChange} />
        {error && <p className="text-[11px] font-bold text-red-500">{error}</p>}
        <button onClick={handleUpdate} className="bg-black text-white px-10 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest">
          Update Password
        </button>
      </div>
    </div>
  );
};

export default Settings;