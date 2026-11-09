import React from "react";
import { Search } from "lucide-react";

const SearchBar = ({ value, onChange, placeholder = "Search...", className = "", inputClassName = "" }) => (
  <div className={`relative ${className}`}>
    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full bg-gray-50 border border-gray-200 rounded-full pl-11 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-orange-600/10 text-sm font-medium transition-all ${inputClassName}`}
    />
  </div>
);

export default SearchBar;