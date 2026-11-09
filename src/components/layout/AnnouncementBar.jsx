import React from "react";

const AnnouncementBar = ({ text }) => (
  <div className="w-full bg-black py-2 overflow-hidden border-b border-orange-600/20">
    <div className="whitespace-nowrap animate-marquee-text inline-block">
      <span className="text-orange-500 font-black uppercase text-[8px] md:text-[10px] tracking-[0.3em] px-10">
        {text}
      </span>
      <span className="text-orange-500 font-black uppercase text-[8px] md:text-[10px] tracking-[0.3em] px-10">
        {text}
      </span>
    </div>
    <style jsx>{`
      @keyframes marquee-text { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
      .animate-marquee-text { animation: marquee-text 20s linear infinite; }
    `}</style>
  </div>
);

export default AnnouncementBar;