import { Heart, ShoppingCart, User, Menu, X, Search, LogOut, Settings, Package, Truck } from "lucide-react";
import NotificationBell from "./NotificationBell";
import useUnreadNotifications from "../../hooks/useUnreadNotifications";
import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { setSearchTerm } from "../../features/products/ProductSlice";
import useClickOutside from "../../hooks/useClickOutside";
import CartDrawer from "../cart/CartDrawer";
import SearchDropdown from "./SearchDropdown";
import MobileMenu from "./MobileMenu";
import useCart from "../../hooks/useCart";
import useShopSettings from "../../hooks/useShopSettings";
import LanguageSwitch from "../common/LanguageSwitch";
import { FREE_SHIPPING_THRESHOLD } from "../../../utils/constants";
import authApi from '../../api/authApi';
import { logout } from '../../features/auth/authSlice';

// Desktop top bar
const TOP_LINKS = [
  { label: "Home", to: "/" },
  { label: "Deals", to: "/deals" },
  { label: "Build PC", to: "/build-pc" },
  { label: "About Us", to: "/about" },
  { label: "FAQs", to: "/faqs" },
  { label: "Contact Us", to: "/contact" },
];

// Phone header buttons: 40px round tap targets with a small count bubble
const MOBILE_ICON = "relative grid h-10 w-10 place-items-center rounded-full text-gray-800 transition-colors active:bg-gray-100";
const COUNT_BADGE = "absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-black text-white ring-2 ring-white";

// Account dropdown (desktop; on phones the same links are in the menu)
function AccountMenu({ user, className = "", onNavigate, onLogout }) {
  const item = "w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-gray-600 hover:bg-orange-50 hover:text-orange-600 transition-all";
  return (
    <div className={`absolute right-0 w-52 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 ${className}`}>
      <div className="px-4 py-3 border-b border-gray-50 mb-1">
        <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest">Account</p>
        <p className="text-xs font-bold truncate text-gray-800">{user?.name}</p>
      </div>
      <button onClick={() => onNavigate("/orders")} className={item}>
        <Package size={16} /> My orders
      </button>
      <button onClick={() => onNavigate("/settings")} className={item}>
        <Settings size={16} /> Settings
      </button>
      <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-black text-red-500 hover:bg-red-50 border-t border-gray-50 mt-1 transition-all">
        <LogOut size={16} /> Logout
      </button>
    </div>
  );
}

const Navbar = () => {
  const [userMenu, setUserMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [desktopSearchFocused, setDesktopSearchFocused] = useState(false);
  const [mobileSearchFocused, setMobileSearchFocused] = useState(false);

  const menuRef = useRef(null);
  const mobileNavRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchBoxRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const searchTerm = useSelector((state) => state.product.searchTerm);
  const filteredItems = useSelector((state) => state.product.filteredItems);
  const allItems = useSelector((state) => state.product.items);
  const { count: cartCount } = useCart();
  const { settings } = useShopSettings();
  const freeOver = settings ? Number(settings.free_shipping_over) : FREE_SHIPPING_THRESHOLD;
  const favoriteItems = useSelector((state) => state.favorite.items);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const favoriteCount = favoriteItems.length;
  const unreadCount = useUnreadNotifications();

  // Favorites stay account-gated
  const requireAuth = (path) => {
    if (!isAuthenticated) {
      navigate("/login");
      setMobileOpen(false);
      return;
    }
    navigate(path);
    setMobileOpen(false);
  };

  // Cart is open to guests (no login gate)
  const openCartDrawer = () => {
    setCartOpen(true);
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      dispatch(logout());
      navigate('/login');
    }
  };

  const handleSearchChange = (value) => {
    dispatch(setSearchTerm(value));
  };

  const handleClearSearch = (inputRef) => {
    dispatch(setSearchTerm(""));
    inputRef?.current?.focus();
  };

  // Enter -> dedicated search page
  const handleSearchKeyDown = (e, closeDropdown) => {
    if (e.key !== "Enter") return;
    const q = searchTerm.trim();
    if (!q) return;
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(q)}`);
    closeDropdown();
    setShowMobileSearch(false);
    // Clear the global term so category pages aren't left filtered
    dispatch(setSearchTerm(""));
  };

  useClickOutside(menuRef, () => setUserMenu(false));
  useClickOutside(mobileNavRef, () => setShowMobileSearch(false));
  useClickOutside(desktopSearchRef, () => setDesktopSearchFocused(false));
  useClickOutside(mobileSearchBoxRef, () => setMobileSearchFocused(false));

  const desktopInputRef = useRef(null);
  const mobileInputRef = useRef(null);

  return (
    <header className="bg-white sticky top-0 z-[100] font-sans shadow-sm border-b border-gray-100">

      {/* 1. TOP BAR (Desktop) */}
      <div className="hidden md:flex max-w-7xl 3xl:max-w-[100rem] mx-auto px-16 py-2.5 justify-between items-center border-b border-gray-50">
        <ul className="flex gap-8">
          {TOP_LINKS.map(({ label, to }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
                    isActive ? "text-orange-600 border-b-2 border-orange-600" : "text-gray-500 hover:text-orange-600"
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest">
            <Truck size={14} className="text-orange-600" />
            {freeOver > 0 ? `Free delivery in Cambodia over $${freeOver}` : "Delivery to all of Cambodia"}
          </div>
          <LanguageSwitch />
        </div>
      </div>

      {/* 2. MAIN NAVIGATION */}
      <nav className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16 py-0 md:py-4 flex justify-between items-center">

        {/* --- MOBILE: one row (menu + logo | search, cart) --- */}
        <div className="w-full md:hidden" ref={mobileNavRef}>
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                className={`${MOBILE_ICON} -ml-2`}
                onClick={() => setMobileOpen(true)}
                aria-label={unreadCount > 0 ? `Open menu, ${unreadCount} new notifications` : "Open menu"}
              >
                <Menu size={22} strokeWidth={2.25} />
                {unreadCount > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-orange-600 ring-2 ring-white" />}
              </button>
              <Link to="/" className="text-[22px] font-black italic leading-none tracking-tighter text-gray-900">
                GAM<span className="text-orange-600">MAX</span>
              </Link>
            </div>

            {/* Favorites and the account live in the menu (☰) to keep this row calm */}
            <div className="flex items-center">
              <button
                className={`${MOBILE_ICON} ${showMobileSearch ? "bg-orange-50 text-orange-600" : ""}`}
                onClick={() => setShowMobileSearch(!showMobileSearch)}
                aria-label="Search products"
              >
                <Search size={21} strokeWidth={2.25} />
              </button>

              <button onClick={() => navigate("/cart")} className={`${MOBILE_ICON} -mr-2`} aria-label="View cart">
                <ShoppingCart size={21} strokeWidth={2.25} />
                {cartCount > 0 && <span className={`${COUNT_BADGE} bg-orange-600`}>{cartCount}</span>}
              </button>
            </div>
          </div>

          {/* Search box (opens under the row) */}
          {showMobileSearch && (
            <div className="relative pb-3 animate-in slide-in-from-top-2 duration-200" ref={mobileSearchBoxRef}>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  ref={mobileInputRef}
                  autoFocus
                  type="text"
                  placeholder="Search premium gear..."
                  className="w-full rounded-full border border-gray-200 bg-gray-50 py-2.5 pl-11 pr-10 text-sm font-medium outline-none focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-600/15"
                  value={searchTerm}
                  onFocus={() => setMobileSearchFocused(true)}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onKeyDown={(e) => handleSearchKeyDown(e, () => setMobileSearchFocused(false))}
                />
                {searchTerm && (
                  <button
                    onClick={() => handleClearSearch(mobileInputRef)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 transition-colors"
                    title="Clear search"
                  >
                    <X size={16} strokeWidth={2.5} />
                  </button>
                )}
              </div>
              {mobileSearchFocused && (
                <SearchDropdown
                  searchTerm={searchTerm}
                  results={filteredItems}
                  allItems={allItems}
                  onSelect={() => {
                    setMobileSearchFocused(false);
                    setShowMobileSearch(false);
                  }}
                />
              )}
            </div>
          )}
        </div>

        {/* Desktop layout */}
        <div className="hidden md:flex w-full justify-between items-center">
          <Link to="/" className="text-3xl font-black italic text-gray-900 tracking-tighter shrink-0">
            GAM<span className="text-orange-600">MAX</span>
          </Link>
          <div className="flex-1 max-w-lg mx-10 relative" ref={desktopSearchRef}>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              ref={desktopInputRef}
              type="text"
              placeholder="Search premium gear..."
              className="w-full bg-gray-50 border border-gray-200 rounded-full pl-11 pr-10 py-2.5 outline-none focus:ring-2 focus:ring-orange-600/10 text-sm font-medium transition-all"
              value={searchTerm}
              onFocus={() => setDesktopSearchFocused(true)}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={(e) => handleSearchKeyDown(e, () => setDesktopSearchFocused(false))}
            />
            {searchTerm && (
              <button
                onClick={() => handleClearSearch(desktopInputRef)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 transition-colors"
                title="Clear search"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            )}
            {desktopSearchFocused && (
              <SearchDropdown
                searchTerm={searchTerm}
                results={filteredItems}
                allItems={allItems}
                onSelect={() => setDesktopSearchFocused(false)}
              />
            )}
          </div>

          <div className="flex items-center gap-4" ref={menuRef}>
            <button onClick={() => requireAuth("/favorites")} className="relative p-2 text-gray-800 hover:text-red-500 transition-colors" title="View favorites">
              <Heart size={24} strokeWidth={2.5} className={isAuthenticated && favoriteCount > 0 ? "fill-red-500 text-red-500" : ""} />
              {isAuthenticated && favoriteCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-black ring-2 ring-white">{favoriteCount}</span>
              )}
            </button>

            {isAuthenticated && <NotificationBell />}

            <button onClick={openCartDrawer} className="relative p-2 text-gray-800 hover:text-orange-600 transition-colors" title="View cart">
              <ShoppingCart size={24} strokeWidth={2.5} />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-orange-600 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-black ring-2 ring-white">{cartCount}</span>
              )}
            </button>

            <div className="relative ml-2">
              {!isAuthenticated ? (
                <button onClick={() => navigate("/login")} className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center shadow-lg hover:bg-orange-600 transition-all" title="Login">
                  <User size={20} strokeWidth={2.5} />
                </button>
              ) : (
                <button onClick={() => setUserMenu(!userMenu)} className="w-10 h-10 bg-orange-600 text-white rounded-full flex items-center justify-center font-black text-sm shadow-lg shadow-orange-600/20 hover:scale-110 transition-all" title="Account menu">
                  {user?.name?.charAt(0).toUpperCase()}
                </button>
              )}
              {userMenu && (
                <AccountMenu
                  user={user}
                  className="mt-4"
                  onNavigate={(path) => { navigate(path); setUserMenu(false); }}
                  onLogout={handleLogout}
                />
              )}
            </div>
          </div>
        </div>
      </nav>

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        isAuthenticated={isAuthenticated}
        user={user}
        favoriteCount={favoriteCount}
        cartCount={cartCount}
        unreadCount={unreadCount}
        onRequireAuth={requireAuth}
        onLogout={handleLogout}
        onLoginClick={() => { navigate("/login"); setMobileOpen(false); }}
      />

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
};

export default Navbar;