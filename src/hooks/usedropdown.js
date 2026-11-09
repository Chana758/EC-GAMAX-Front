
import { useEffect, useRef, useState } from 'react';

// Custom hook to manage dropdown behavior
export default function useDropdown() {
  // Store whether the dropdown is open or closed
  const [open, setOpen] = useState(false);

  // Reference the dropdown DOM element
  const ref = useRef(null);

  useEffect(() => {
    // Close the dropdown when clicking outside
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    }

    // Close the dropdown when pressing Escape
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    // Listen for mouse clicks and keyboard events
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    // Remove event listeners when the component unmounts
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Return the state, updater, and DOM reference
  return { open, setOpen, ref };
}
