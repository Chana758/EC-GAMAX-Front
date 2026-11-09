import React from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CookieConsent from "../common/CookieConsent";

const NO_CHROME_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password"];

const MainLayout = ({ children }) => {
  const { pathname } = useLocation();
  const hideChrome = NO_CHROME_ROUTES.includes(pathname) || pathname.startsWith("/admin");

  if (hideChrome) return <>{children}</>;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieConsent />
    </div>
  );
};

export default MainLayout;