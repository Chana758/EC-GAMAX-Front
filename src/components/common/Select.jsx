import React from "react";
import { ChevronDown } from "lucide-react";

const Select = ({ options, value, onChange, className = "", ...props }) => (
  <div className={`relative ${className}`}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="appearance-none bg-white border border-gray-200 rounded-xl px-4 py-2.5 pr-9 text-xs font-bold uppercase tracking-widest outline-none focus:border-orange-500 cursor-pointer w-full"
      {...props}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <ChevronDown
      size={14}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
    />
  </div>
);

export default Select;