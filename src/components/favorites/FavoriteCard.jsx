import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { useDispatch } from "react-redux";
import { syncToggleFavorite } from "../../features/favorites/favoriteSlice";

const FavoriteCard = ({ product, onAddToCart }) => {
  const dispatch = useDispatch();

  return (
    <div className="group bg-white rounded-3xl p-4 relative border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-orange-900/5 transition-all duration-300">
      <button
        onClick={() => dispatch(syncToggleFavorite(product))}
        className="absolute top-4 right-4 z-10 p-2 bg-white/80 backdrop-blur-md rounded-full text-red-500 shadow-sm hover:bg-red-50 transition-all active:scale-90"
        title="Remove from favorites"
      >
        <Heart className="fill-red-500 w-5 h-5" />
      </button>

      <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-50 mb-4">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-500"
          />
        </Link>
      </div>

      <div className="px-1">
        <h3 className="font-bold text-gray-800 mb-1 line-clamp-1 group-hover:text-orange-600 transition-colors">
          {product.title}
        </h3>
        <div className="flex items-center gap-2 mb-4">
          {/* CHANGED: font-[1000] -> font-black */}
          <span className="text-lg font-black text-gray-900">${product.price}</span>
          <span className="text-xs text-gray-400 line-through">
            ${(product.price * 1.2).toFixed(2)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/product/${product.slug}`}
            className="flex-1 text-center bg-gray-900 text-white py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-800 transition-colors"
          >
            Details
          </Link>
          <button
            onClick={() => onAddToCart(product)}
            className="p-2.5 rounded-xl bg-orange-600 text-white hover:bg-orange-700 transition-colors shadow-lg shadow-orange-600/20 active:scale-90"
            title="Add to Cart"
          >
            <ShoppingBag size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FavoriteCard;