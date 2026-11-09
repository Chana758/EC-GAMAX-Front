import React from "react";
import { Star } from "lucide-react";

// count = filled stars, always draws `max` stars (empty ones in gray)
const Rating = ({ count = 5, reviewCount, size = 14, max = 5 }) => (
  <div className="flex items-center gap-1">
    <div className="flex items-center gap-1 text-orange-400">
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          size={size}
          fill={i < count ? "currentColor" : "none"}
          className={i < count ? "" : "text-gray-300"}
        />
      ))}
    </div>
    {reviewCount !== undefined && (
      <span className="text-gray-400 text-xs ml-2 font-medium">
        ({reviewCount} {reviewCount === 1 ? "Review" : "Reviews"})
      </span>
    )}
  </div>
);

export default Rating;