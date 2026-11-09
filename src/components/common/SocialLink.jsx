import React from "react";

const VARIANTS = {
  dark: "bg-white/5 text-white border border-white/10 hover:bg-orange-600 hover:border-orange-600 hover:-translate-y-1.5",
  light: "bg-gray-900 text-white hover:bg-orange-600",
};

const SocialLink = ({ icon, href, variant = "dark", size = "w-14 h-14", label }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className={`${size} flex items-center justify-center rounded-2xl transition-all duration-500 ${VARIANTS[variant]}`}
  >
    {icon}
  </a>
);

export default SocialLink;