import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { setPageMeta } from "../../hooks/usePageMeta";

// Browser tab title and description for each page (search engines and shared links read them).
// Product and category pages set their own with usePageMeta.
const TITLES = [
  [/^\/$/, "GAMMAX | Gaming PCs, Graphics Cards & Laptops in Cambodia"],
  [/^\/deals/, "Deals"],
  [/^\/build-pc/, "Build Your PC"],
  [/^\/about/, "About Us"],
  [/^\/faqs/, "FAQs: Delivery, Payment & Warranty"],
  [/^\/contact/, "Contact Us"],
  [/^\/cart/, "Your Cart"],
  [/^\/checkout/, "Checkout"],
  [/^\/search/, "Search"],
  [/^\/favorites/, "Wishlist"],
  [/^\/orders/, "My Orders"],
  [/^\/settings/, "Account Settings"],
  [/^\/login/, "Log In"],
  [/^\/register/, "Create Account"],
  [/^\/terms/, "Terms of Service"],
  [/^\/privacy/, "Privacy Policy"],
  [/^\/admin/, "Admin"],
];

const PageMeta = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const match = TITLES.find(([re]) => re.test(pathname));
    if (match) setPageMeta(match[1]);
  }, [pathname]);
  return null;
};

export default PageMeta;
