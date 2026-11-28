import React from "react";
import { Link } from "react-router-dom";
import { HelpCircle, ArrowRight } from "lucide-react";
import { buildPreviewFaqs } from "../../data/faqs";
import useShopSettings from "../../hooks/useShopSettings";

const FAQPreview = () => {
  const { settings } = useShopSettings();

  return (
    <section className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16 py-10 md:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <span className="text-orange-600 font-black uppercase tracking-[0.3em] text-[10px] mb-2 block">
            Got Questions?
          </span>
          <h2 className="text-2xl md:text-4xl font-black italic uppercase tracking-tighter text-gray-900">
            Quick <span className="text-orange-600">Answers</span>
          </h2>
        </div>
        <Link
          to="/faqs"
          className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-orange-600 transition-colors shrink-0"
        >
          View All FAQs <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {buildPreviewFaqs(settings).map((faq) => {
          const Icon = faq.icon;
          return (
            <Link
              key={faq.question}
              to="/faqs"
              className="group bg-white p-7 rounded-[2rem] border-2 border-gray-100 shadow-sm hover:border-orange-300 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-11 h-11 flex items-center justify-center bg-orange-600 rounded-2xl text-white shadow-md shadow-orange-600/20 mb-5 group-hover:scale-110 transition-transform">
                <Icon size={20} />
              </div>
              <p className="font-black text-base text-gray-900 mb-2 leading-snug">{faq.question}</p>
              <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 text-center md:hidden">
        <Link
          to="/faqs"
          className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-orange-600"
        >
          <HelpCircle size={14} /> View All FAQs
        </Link>
      </div>
    </section>
  );
};

export default FAQPreview;
