import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Heart, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { addToCart } from "../../features/cart/cartSlice";
import useAuth from "../../hooks/useAuth";
import EmptyState from "../../components/common/EmptyState";
import FavoriteCard from "../../components/favorites/FavoriteCard";

const Favorites = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const favoriteItems = useSelector((state) => state.favorite.items);
  const { isAuthenticated } = useAuth();

  const handleAddToCart = (product) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/favorites" } });
      return;
    }
    dispatch(addToCart(product));
  };

  if (favoriteItems.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Save items you love here! They will be waiting for you when you're ready to make them yours."
        actionLabel="Start Shopping"
        actionTo="/"
      />
    );
  }

  return (
    <div className="bg-gray-50/50 min-h-screen">
      <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
          <div>
            {/* CHANGED: font-[1000] -> font-black */}
            <h1 className="text-3xl md:text-4xl font-black italic text-gray-900 tracking-tighter">
              MY <span className="text-orange-600">FAVORITES</span>
            </h1>
            <p className="text-gray-500 font-medium text-sm mt-1">
              You have {favoriteItems.length} items in your wishlist
            </p>
          </div>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft size={18} /> Continue Shopping
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 3xl:grid-cols-5 gap-6">
          {favoriteItems.map((product) => (
            <FavoriteCard key={product.id} product={product} onAddToCart={handleAddToCart} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Favorites;