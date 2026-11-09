import React from "react";

const SettingsMenuButton = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-8 py-5 rounded-[2rem] font-black uppercase text-[10px] tracking-widest transition-all ${
      active ? "bg-orange-600 text-white shadow-xl shadow-orange-600/30" : "bg-white text-gray-400 border border-gray-50 hover:bg-orange-50"
    }`}
  >
    {icon} {label}
  </button>
);

export default SettingsMenuButton;