import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const EmptyState = ({ icon: Icon, title, description, actionLabel, actionTo }) => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 bg-gray-50/30">
    <div className="bg-white p-10 rounded-full shadow-sm mb-6">
      <Icon size={64} className="text-gray-200" />
    </div>
    <h2 className="text-2xl font-black uppercase italic tracking-tighter mb-2 text-gray-900">
      {title}
    </h2>
    <p className="text-gray-500 mb-8 text-center max-w-xs">{description}</p>
    {actionTo && (
      <Link
        to={actionTo}
        className="flex items-center gap-2 bg-orange-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-orange-700 transition-all active:scale-95"
      >
        <ArrowLeft size={18} /> {actionLabel}
      </Link>
    )}
  </div>
);

export default EmptyState;