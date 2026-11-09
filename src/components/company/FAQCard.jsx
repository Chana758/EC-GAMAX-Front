import React from "react";

const FAQCard = ({ title, question, answer, icon }) => (
  <div className="group relative bg-gray-900 rounded-3xl p-8 shadow-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-orange-500/10 border border-gray-800 overflow-hidden">
    <div className="absolute -right-4 -top-4 w-24 h-24 bg-orange-600/10 rounded-full blur-3xl group-hover:bg-orange-600/20 transition-all"></div>

    <div className="relative z-10">
      <div className="w-12 h-12 flex items-center justify-center bg-orange-600 text-white rounded-2xl mb-6 shadow-lg shadow-orange-600/20 group-hover:scale-110 transition-transform duration-500">
        {icon}
      </div>
      <h3 className="text-orange-500 font-black uppercase tracking-widest text-[10px] mb-2">{title}</h3>
      <p className="text-white font-bold text-lg mb-4 leading-tight">{question}</p>
      <div className="bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/5 text-gray-400 text-sm leading-relaxed font-medium">
        {answer}
      </div>
    </div>
  </div>
);

export default FAQCard;