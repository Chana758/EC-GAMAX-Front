import React, { useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, PhoneCall, Mail, ArrowRight } from "lucide-react";
import SearchBar from "../../components/common/SearchBar";
import FAQItem from "../../components/company/FAQItem";
import { buildFaqCategories } from "../../data/faqs";
import useShopSettings from "../../hooks/useShopSettings";

const FAQs = () => {
  const [query, setQuery] = useState("");
  const { settings } = useShopSettings();
  const contact = settings?.contact ?? {};

  // Filters across all categories, so "warranty" finds matches anywhere
  const normalizedQuery = query.trim().toLowerCase();
  const filteredCategories = buildFaqCategories(settings)
    .map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          item.question.toLowerCase().includes(normalizedQuery) ||
          item.answer.toLowerCase().includes(normalizedQuery)
      ),
    }))
    .filter((cat) => cat.items.length > 0);

  // Only the ways to reach the shop that are really set up (from the shop settings)
  const channels = [
    contact.telegram && { icon: MessageCircle, label: "Chat with us", value: "Telegram", href: contact.telegram, external: true },
    contact.phone && { icon: PhoneCall, label: "Call us", value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, "")}` },
    contact.email && { icon: Mail, label: "Email us", value: contact.email, href: `mailto:${contact.email}` },
  ].filter(Boolean);

  return (
    <div className="bg-[#fbfbfb] py-16 md:py-24">
      <div className="max-w-4xl mx-auto px-6 lg:px-0">
        <div className="flex flex-col items-center text-center mb-12">
          <span className="text-orange-600 font-black uppercase tracking-[0.3em] text-[10px] mb-4">
            Help Center
          </span>
          <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter text-gray-900 leading-tight mb-4">
            Frequently Asked <span className="text-orange-600">Questions</span>
          </h1>
          <p className="text-gray-500 font-medium max-w-xl mb-8">
            Delivery, payment, warranty and returns: the answers below follow our current shop rules.
          </p>
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search for answers..."
            className="w-full max-w-md"
          />
        </div>

        {filteredCategories.length === 0 ? (
          <p className="text-center text-gray-400 font-medium py-16">
            No results for "{query}". Try a different word or{" "}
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

        {/* Still need help: always visible */}
        <div className={`mt-16 grid grid-cols-1 gap-6 ${channels.length > 0 ? "md:grid-cols-2" : ""}`}>
          <div className="bg-orange-600 rounded-3xl p-8 flex flex-col justify-between shadow-xl shadow-orange-600/10 relative overflow-hidden">
            <div>
              <h3 className="text-xl font-black italic uppercase tracking-tighter text-white mb-2">
                Still have a question?
              </h3>
              <p className="text-orange-100 text-sm leading-relaxed">
                We're here {contact.hours || "8:00 AM – 8:00 PM, every day"}. For an order, include your order number.
              </p>
            </div>
            <Link to="/contact" className="mt-6">
              <span className="w-full bg-black text-white px-6 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-gray-800 transition-all active:scale-95">
                Send us a message <ArrowRight size={14} />
              </span>
            </Link>
          </div>

          {channels.length > 0 && (
            <div className="grid grid-cols-1 gap-4 content-start">
              {channels.map(({ icon: Icon, label, value, href, external }) => (
                <a
                  key={label}
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-gray-100 hover:border-orange-300 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0">
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">{label}</p>
                    <p className="text-sm font-bold text-gray-900 break-all">{value}</p>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FAQs;
