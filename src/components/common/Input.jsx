import React from "react";

const VARIANTS = {
  subtle:
    "border-transparent focus:border-orange-500/20 text-sm font-bold placeholder:text-gray-300 placeholder:font-normal",
  bold:
    "border-gray-200 focus:border-orange-500 text-sm font-bold text-gray-800 placeholder:text-gray-400 placeholder:font-normal",
};

const ICON_COLOR = {
  subtle: "text-gray-300",
  bold: "text-gray-400 group-focus-within:text-orange-500",
};

const Input = ({
  icon: Icon,
  variant = "bold",
  className = "",
  ...props
}) => {
  return (
    <div className="relative group">
      {Icon && (
        <Icon
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${ICON_COLOR[variant]}`}
          size={16}
        />
      )}
      <input
        className={`
          w-full bg-gray-50 border py-3 rounded-2xl outline-none
          focus:bg-white focus:ring-4 focus:ring-orange-500/5 transition-all
          ${Icon ? "pl-10 pr-4" : "px-4"}
          ${VARIANTS[variant]}
          ${className}
        `}
        {...props}
      />
    </div>
  );
};

export default Input;