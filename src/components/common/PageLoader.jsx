import React from 'react';

// Shown for a moment while a page's code is downloading
const PageLoader = ({ full = false }) => (
  <div
    role="status"
    aria-label="Loading"
    className={`flex items-center justify-center ${full ? 'min-h-screen bg-[#F7F7F8]' : 'min-h-[50vh]'}`}
  >
    <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-orange-100 border-t-[#E55300]" />
  </div>
);

export default PageLoader;
