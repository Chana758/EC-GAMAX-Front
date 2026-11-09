import React from "react";
import { NavLink, useNavigate } from "react-router-dom"; 
import { Home, Flame, Cpu, Info, HelpCircle, Mail, Heart, ShoppingCart, LogOut, X } from "lucide-react";

const MobileMenu = ({
  open,
  onClose,
  isAuthenticated,
  favoriteCount,
  cartCount,
  onRequireAuth,
  onLogout,
  onLoginClick,
}) => {
  const navigate = useNavigate(); 

  return (
    <div className={`fixed inset-0 z-[110] md:hidden transition-all duration-300 ${open ? "visible" : "invisible"}`}>
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />

      <div
        className={`fixed top-0 left-0 h-full w-[290px] bg-white z-[120] shadow-2xl flex flex-col transform transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="relative p-8 bg-[#070707] overflow-hidden shrink-0">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600/20 blur-[50px] rounded-full -mr-16 -mt-16" />

          <div className="relative z-10 flex flex-col gap-1.5">
            <NavLink to="/" onClick={onClose} className="text-3xl font-black italic tracking-tighter flex items-center">
              <span className="text-white">GAM</span>
              <span className="relative">
                <span className="bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 bg-clip-text text-transparent">MAX</span>
                <span className="absolute -right-3 top-0 w-2 h-2 bg-orange-500 rounded-full animate-pulse shadow-[0_0_10px_#ea580c]" />
              </span>
            </NavLink>
            <div className="flex items-center gap-2">
              <span className="h-[1px] w-5 bg-orange-600" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">PREMIUM STORE</span>
            </div>
          </div>
          <button onClick={onClose} className="absolute top-8 right-6 p-2 bg-white/5 text-white/50 rounded-xl border border-white/10" title="Close menu">
            <X size={18} strokeWidth={3} />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-1 bg-white">
          <MobileLink to="/" icon={<Home size={20} />} label="Home" onClick={onClose} />
          <MobileLink to="/deals" icon={<Flame size={20} />} label="Deals" onClick={onClose} />
          <MobileLink to="/build-pc" icon={<Cpu size={20} />} label="Build PC" onClick={onClose} />
          <MobileLink to="/about" icon={<Info size={20} />} label="About Us" onClick={onClose} />
          <MobileLink to="/faqs" icon={<HelpCircle size={20} />} label="FAQs" onClick={onClose} />
          <MobileLink to="/contact" icon={<Mail size={20} />} label="Contact" onClick={onClose} />

          <div className="my-6 border-t border-gray-50 mx-4" />
          <p className="px-4 text-[10px] font-black text-gray-300 uppercase tracking-widest mb-2">Account & Shop</p>

          <div onClick={() => onRequireAuth("/favorites")} className="flex items-center gap-5 p-4 rounded-2xl text-gray-500 font-bold hover:bg-gray-50 cursor-pointer">
            <Heart size={20} />
            <span className="text-[13px] uppercase tracking-widest">Wishlist</span>
            {isAuthenticated && favoriteCount > 0 && (
              <span className="ml-auto bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-black">{favoriteCount}</span>
            )}
          </div>

          {/* CHANGED: navigates directly to /cart + closes the drawer, no auth gate */}
          <div
            onClick={() => { navigate("/cart"); onClose(); }}
            className="flex items-center gap-5 p-4 rounded-2xl text-gray-500 font-bold hover:bg-gray-50 cursor-pointer"
          >
            <ShoppingCart size={20} />
            <span className="text-[13px] uppercase tracking-widest">My Cart</span>
            {cartCount > 0 && (
              <span className="ml-auto bg-orange-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black">{cartCount}</span>
            )}
          </div>
        </div>

        <div className="p-8 border-t border-gray-100 bg-gray-50/50 shrink-0">
          {isAuthenticated ? (
            <button onClick={onLogout} className="w-full flex items-center justify-center gap-3 bg-red-50 text-red-600 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest">
              <LogOut size={18} /> Logout Account
            </button>
          ) : (
            <button onClick={onLoginClick} className="w-full bg-black text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-lg">
              Login / Register
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const MobileLink = ({ to, icon, label, onClick }) => (
  <NavLink to={to} onClick={onClick}>
    {({ isActive }) => (
      <div className={`flex items-center gap-5 p-4 rounded-2xl transition-all ${isActive ? "bg-orange-50 text-orange-600 font-black shadow-sm" : "text-gray-500 font-bold hover:bg-gray-50"}`}>
        <span className={`p-2 rounded-xl ${isActive ? "bg-white text-orange-600 shadow-sm" : ""}`}>{icon}</span>
        <span className="text-[13px] uppercase tracking-widest">{label}</span>
      </div>
    )}
  </NavLink>
);

export default MobileMenu;