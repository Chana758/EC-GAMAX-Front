import React, { useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, PhoneCall, ArrowRight } from "lucide-react";
import SearchBar from "../../components/common/SearchBar";
import FAQItem from "../../components/company/FAQItem";
import { FAQ_CATEGORIES } from "../../data/faqs";

const FAQs = () => {
  const [query, setQuery] = useState("");

  // Filters across all categories, so "warranty" finds matches anywhere
  const normalizedQuery = query.trim().toLowerCase();
  const filteredCategories = FAQ_CATEGORIES.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (item) =>
        item.question.toLowerCase().includes(normalizedQuery) ||
        item.answer.toLowerCase().includes(normalizedQuery)
    ),
  })).filter((cat) => cat.items.length > 0);

  return (
    <div className="bg-[#fbfbfb] py-16 md:py-24">
      <div className="max-w-4xl mx-auto px-6 lg:px-0">
        <div className="flex flex-col items-center text-center mb-12">
          <span className="text-orange-600 font-black uppercase tracking-[0.3em] text-[10px] mb-4">
            Support Center
          </span>
          <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter text-gray-900 leading-tight mb-6">
            How can we <span className="text-orange-600">help you?</span>
          </h1>
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search for answers..."
            className="w-full max-w-md"
          />
        </div>

        {filteredCategories.length === 0 ? (
          <p className="text-center text-gray-400 font-medium py-16">
            No results for "{query}" — try a different term or{" "}
            <Link to="/contact" className="text-orange-600 font-bold underline underline-offset-2">
              contact us directly
            </Link>
            .
          </p>
        ) : (
          <div className="space-y-10">
            {filteredCategories.map((cat) => {
              const Icon = cat.icon; // component
              return (
                <div key={cat.category}>
                  <h2 className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">
                    <Icon size={18} /> {cat.category}
                  </h2>
                  <div className="space-y-3">
                    {cat.items.map((item) => (
                      <FAQItem
                        key={item.question}
                        question={item.question}
                        answer={item.answer}
                        icon={<Icon size={18} />}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Support CTA: always visible */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-orange-600 rounded-3xl p-8 flex flex-col justify-between shadow-xl shadow-orange-600/10 relative overflow-hidden">
            <div>
              <h3 className="text-xl font-black italic uppercase tracking-tighter text-white mb-2">
                Still have a question?
              </h3>
              <p className="text-orange-100 text-sm leading-relaxed">
                Our support team is available 8:00 AM – 8:00 PM daily.
              </p>
            </div>
            <Link to="/contact" className="mt-6">
              <button className="w-full bg-black text-white px-6 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-gray-800 transition-all active:scale-95">
                Contact Support <ArrowRight size={14} />
              </button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-gray-100">
              <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0">
                <MessageCircle size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Chat with us</p>
                <p className="text-sm font-bold text-gray-900">Telegram Support</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-gray-100">
              <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0">
                <PhoneCall size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Call us</p>
                <p className="text-sm font-bold text-gray-900">+855 12 345 678</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQs;