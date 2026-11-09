import React from "react";

const Textarea = ({ label, className = "", ...props }) => (
  <div className="space-y-2">
    {label && (
      <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">
        {label}
      </label>
    )}
    <textarea
      className={`w-full bg-white border-2 border-transparent focus:border-orange-600 rounded-2xl p-4 text-sm outline-none transition-all shadow-sm font-bold resize-none ${className}`}
      {...props}
    />
  </div>
);

export default Textarea;