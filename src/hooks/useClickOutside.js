import { useEffect } from "react";

/**
 * Calls `handler` when a click happens outside of the given ref.
 * Extracted from the click-outside logic already used in Navbar.jsx.
 */
const useClickOutside = (ref, handler) => {
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        handler();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [ref, handler]);
};

export default useClickOutside;