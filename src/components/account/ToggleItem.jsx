import React from "react";

const ToggleItem = ({ label, desc, checked = true, onChange }) => (
  <div className="flex items-center justify-between p-6 border border-gray-100 rounded-[2rem]">
    <div>
      <p className="font-black text-sm uppercase tracking-tight">{label}</p>
      <p className="text-[10px] text-gray-400 font-bold">{desc}</p>
    </div>
    <button
      type="button"
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      className={`w-12 h-6 rounded-full relative shadow-inner transition-colors duration-300 ${
        checked ? "bg-orange-600" : "bg-gray-200"
      }`}
    >
      <div
        className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300 ${
          checked ? "right-1" : "left-1"
        }`}
      />
    </button>
  </div>
);

export default ToggleItem;