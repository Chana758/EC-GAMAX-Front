import React from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ChatButton from "../common/ChatButton";
import CookieConsent from "../common/CookieConsent";

const NO_CHROME_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password"];

const MainLayout = ({ children }) => {
  const { pathname } = useLocation();
  // The printable invoice is a page of its own (no menu or footer on paper)
  const hideChrome = NO_CHROME_ROUTES.includes(pathname) || pathname.startsWith("/admin") || /^\/orders\/[^/]+\/invoice$/.test(pathname);

  if (hideChrome) return <>{children}</>;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatButton />
      <CookieConsent />
    </div>
  );
};

export default MainLayout;