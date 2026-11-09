import React, { useState } from "react";
import IconButton from "../common/IconButton";
import { Heart } from "lucide-react";

// images: [cover, ...gallery]. Give the component key={product.id} so it resets on a new product.
const ProductGallery = ({ images = [], image, title, isFavorite, onToggleFavorite }) => {
  const list = images.length ? images : [image].filter(Boolean);
  const [active, setActive] = useState(0);
  const current = list[Math.min(active, list.length - 1)];

  return (
    <div>
      <div className="relative">
        <div className="bg-gray-50 rounded-2xl p-8 flex justify-center items-center border border-gray-100 shadow-sm">
          <img
            src={current}
            alt={title}
            className="max-h-[400px] object-contain mix-blend-multiply transition-transform duration-500 hover:scale-105"
          />
        </div>
        <IconButton
          onClick={onToggleFavorite}
          icon={Heart}
          variant="floating"
          active={isFavorite}
          filled={isFavorite}
          iconSize={20}
          title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          className="absolute top-4 right-4"
        />
      </div>

      {list.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {list.map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1} of ${list.length}`}
              aria-current={src === current}
              className={`h-20 w-20 shrink-0 rounded-xl border-2 bg-gray-50 p-2 transition-colors ${
                src === current ? "border-orange-600" : "border-gray-100 hover:border-gray-300"
              }`}
            >
              <img src={src} alt="" className="h-full w-full object-contain mix-blend-multiply" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
