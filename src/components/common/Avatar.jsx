import { useState } from 'react';

/**
 * User avatar. Shows the image, or falls back to the initial
 * if there is no src or the image fails to load.
 */
const Avatar = ({ src, initial, size = 'h-10 w-10', textSize = 'text-sm' }) => {
  // The src that failed to load. A new src gets a new try, with no effect needed.
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = failedSrc === src;

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        onError={() => setFailedSrc(src)}
        className={`${size} shrink-0 rounded-full object-cover ring-2 ring-orange-200 shadow-sm`}
      />
    );
  }

  return (
    <span
      className={`grid ${size} ${textSize} shrink-0 place-items-center rounded-full bg-gradient-to-tr from-[#F26A1B] to-[#E55300] font-bold text-white shadow-md shadow-[#E55300]/30 ring-2 ring-orange-200`}
    >
      {initial}
    </span>
  );
};

export default Avatar;