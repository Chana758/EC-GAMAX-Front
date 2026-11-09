import React from "react";

const Loader = ({ size = "md", fullScreen = false, label }) => {
  const sizeClass = { sm: "w-5 h-5", md: "w-8 h-8", lg: "w-12 h-12" }[size];

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`${sizeClass} border-4 border-gray-100 border-t-orange-600 rounded-full animate-spin`}
      />
      {label && (
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
          {label}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-[150] bg-white/80 backdrop-blur-sm flex items-center justify-center">
        {spinner}
      </div>
    );
  }

  return <div className="flex items-center justify-center py-12">{spinner}</div>;
};

export default Loader;