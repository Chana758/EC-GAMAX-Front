import React from "react";

const VARIANTS = {
  primary:
    "bg-black text-white hover:bg-orange-600 shadow-lg shadow-black/5 rounded-2xl px-6 py-3.5 text-[11px]",
  accent:
    "bg-orange-600 text-white hover:bg-orange-700 rounded-none px-6 py-3 text-[10px]",
  dark:
    "bg-gray-900 text-white hover:bg-black rounded-none px-6 py-3 text-[10px]",
  outline:
    "bg-white text-gray-900 border border-gray-200 hover:border-orange-500 hover:text-orange-600 rounded-2xl px-6 py-3 text-[11px]",
};

const Button = ({
  children,
  variant = "primary",
  icon: Icon,
  iconPosition = "right",
  fullWidth = false,
  className = "",
  ...props
}) => {
  return (
    <button
      className={`
        font-black uppercase tracking-widest
        flex items-center justify-center gap-2
        transition-all duration-300 active:scale-[0.97]
        disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100
        ${fullWidth ? "w-full" : ""}
        ${VARIANTS[variant]}
        ${className}
      `}
      {...props}
    >
      {Icon && iconPosition === "left" && <Icon size={14} className="shrink-0" />}
      <span className="truncate">{children}</span>
      {Icon && iconPosition === "right" && <Icon size={14} className="shrink-0" />}
    </button>
  );
};

export default Button;