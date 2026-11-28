import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Facebook, Send, MapPin,
  Phone, Mail, ChevronRight, MessageSquare
} from "lucide-react";
import useShopSettings from "../../hooks/useShopSettings";

import { setCategory } from "../../features/products/ProductSlice";
import { isValidEmail } from "../../../utils/validateForm";
import useToast from "../../hooks/useToast";
import Toast from "../common/Toast";

const Footer = () => {
  const contact = useShopSettings().settings?.contact ?? {};
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const { toast, showToast, hideToast } = useToast();

  const handleCategoryClick = (categoryName) => {
    dispatch(setCategory(categoryName));
    navigate("/");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      showToast("Please enter a valid email address.", "error");
      return;
    }
    showToast("You're subscribed! Welcome to GAMMAX Community.");
    setEmail("");
  };

  return (
    <footer className="bg-gray-950 text-white font-sans mt-20">
      {/* ===== NEWSLETTER SECTION ===== */}
      <div className="bg-orange-600">
        <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-6 md:px-16 py-12">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-8">
            <div className="text-center lg:text-left">
              {/* CHANGED: font-[1000] -> font-black */}
              <h2 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter text-white">
                Join GAMMAX Community
              </h2>
              <p className="text-orange-100 font-medium mt-2 tracking-wide uppercase text-xs">
                Get exclusive deals on premium gaming hardware.
              </p>
            </div>

            <form className="w-full max-w-md relative group" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full py-4 px-6 rounded-2xl text-gray-900 bg-white border-none focus:ring-4 focus:ring-orange-400 outline-none transition-all font-medium"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 bottom-2 bg-gray-900 text-white px-6 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-black transition-all flex items-center gap-2"
              >
                Join <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ===== MAIN FOOTER ===== */}
      <div className="border-b border-white/5">
        <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-6 md:px-16 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand Info */}
          <div className="space-y-6">
            {/* CHANGED: font-[1000] -> font-black */}
            <Link to="/" className="text-3xl font-black italic tracking-tighter">
               GAM<span className="text-orange-600">MAX</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed font-medium">
              High-performance gaming gear and computer peripherals. Bold design for serious gamers in Cambodia.
            </p>
            <div className="flex gap-4">
              {[
                [Facebook, contact.facebook, "Facebook"],
                [MessageSquare, contact.telegram, "Telegram"],
              ]
                .filter(([, href]) => href)
                .map(([Icon, href, label]) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="p-3 bg-gray-900 rounded-xl hover:bg-orange-600 hover:text-white transition-all">
                    <Icon size={20} />
                  </a>
                ))}
            </div>
          </div>

          {/* Quick Pages */}
          <div>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-orange-600 mb-8 underline decoration-2 underline-offset-8">Support</h2>
            <ul className="space-y-4 text-sm font-bold uppercase tracking-widest">
              <li><Link to="/" className="text-gray-400 hover:text-orange-500 transition-colors">Home</Link></li>
              <li><Link to="/about" className="text-gray-400 hover:text-orange-500 transition-colors">About Us</Link></li>
              <li><Link to="/faqs" className="text-gray-400 hover:text-orange-500 transition-colors">FAQs</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-orange-500 transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-orange-600 mb-8 underline decoration-2 underline-offset-8">Categories</h2>
            <ul className="space-y-4 text-sm font-bold uppercase tracking-widest">
              {[
                { label: "All Products", value: "All" },
                { label: "Graphics Cards", value: "Graphic Cards" },
                { label: "Laptops", value: "Laptop" },
                { label: "Gaming Monitors", value: "Monitors" },
                { label: "Power Solutions", value: "Power Supply" }
              ].map((cat) => (
                <li key={cat.value}>
                  <button
                    onClick={() => handleCategoryClick(cat.value)}
                    className="flex items-center gap-2 text-gray-400 hover:text-orange-500 transition-all group"
                  >
                    <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 -ml-4 group-hover:ml-0 transition-all" />
                    {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-orange-600 mb-8 underline decoration-2 underline-offset-8">Contact</h2>
            <div className="space-y-6">
              {contact.address && (
                <div className="flex items-start gap-4">
                  <MapPin size={20} className="text-orange-600 shrink-0" />
                  <p className="text-sm text-gray-400 font-medium">{contact.address}</p>
                </div>
              )}
              {contact.phone && (
                <div className="flex items-center gap-4">
                  <Phone size={20} className="text-orange-600 shrink-0" />
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="text-sm text-gray-400 font-bold hover:text-orange-500">{contact.phone}</a>
                </div>
              )}
              {contact.email && (
                <div className="flex items-center gap-4">
                  <Mail size={20} className="text-orange-600 shrink-0" />
                  <a href={`mailto:${contact.email}`} className="text-sm text-gray-400 font-bold hover:text-orange-500 break-all">{contact.email}</a>
                </div>
              )}
              <Link to="/contact" className="inline-block text-xs font-black uppercase tracking-widest text-orange-500 hover:text-orange-400">
                Send us a message →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ===== COPYRIGHT ===== */}
      <div className="bg-black py-8">
        <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-6 md:px-16 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">
          <p>© {new Date().getFullYear()} GAMMAX Cambodia. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </footer>
  );
};

export default Footer;