import React from "react";

const VARIANTS = {
  ghost:
    "text-white/30 hover:text-white bg-transparent",
  close:
    "text-gray-400 hover:text-black bg-transparent",
  floating:
    "bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-500 hover:text-red-500 shadow-sm",
  "floating-active":
    "bg-red-500 border border-red-500 text-white scale-110 shadow-sm",
};

const IconButton = ({
  icon: Icon,
  iconSize = 18,
  variant = "ghost",
  active = false,
  filled = false,
  title,
  className = "",
  ...props
}) => {
  const resolvedVariant = active && variant === "floating" ? "floating-active" : variant;

  return (
    <button
      title={title}
      aria-label={title}
      className={`
        p-2.5 rounded-full transition-all duration-300
        ${VARIANTS[resolvedVariant]}
        ${className}
      `}
      {...props}
    >
      <Icon size={iconSize} className={filled ? "fill-current" : ""} />
    </button>
  );
};

export default IconButton;