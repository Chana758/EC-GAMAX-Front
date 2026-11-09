import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

const Breadcrumb = ({ items }) => (
  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-6">
    {items.map((item, idx) => (
      <React.Fragment key={idx}>
        {idx > 0 && <ChevronRight size={12} className="text-gray-300" />}
        {item.to ? (
          <Link to={item.to} className="text-gray-400 hover:text-orange-600 transition-colors">
            {item.label}
          </Link>
        ) : (
          <span className="text-gray-900">{item.label}</span>
        )}
      </React.Fragment>
    ))}
  </div>
);

export default Breadcrumb;