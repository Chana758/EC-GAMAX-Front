import React from "react";

const VARIANTS = {
  new: "bg-blue-500 text-white",
  sale: "bg-red-500 text-white",
  featured: "bg-orange-600 text-white",
  outOfStock: "bg-red-600 text-white shadow-sm shadow-red-600/30",
  success: "bg-green-500 text-white",
};

const Badge = ({ children, variant = "featured", className = "" }) => (
  <span
    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${VARIANTS[variant]} ${className}`}
  >
    {children}
  </span>
);

export default Badge;