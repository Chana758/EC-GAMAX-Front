import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart, ArrowRight, Bell } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { syncToggleFavorite } from "../../features/favorites/favoriteSlice";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../../utils/formatCurrency";
import { toCartItem } from "../../../utils/mapProduct";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";
import Button from "../common/Button";
import IconButton from "../common/IconButton";
import Badge from "../common/Badge";
import Toast from "../common/Toast";

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { add } = useCart();
  const { isAuthenticated } = useAuth();
  const { toast, showToast, hideToast } = useToast();

  const isFavorite = useSelector((state) =>
    state.favorite.items.some((p) => p.id === product.id)
  );

  const isOutOfStock = product.inStock === false;
  const isOnSale = !isOutOfStock && product.onSale;
  const hasChoices = product.variants.length > 1; // customer must pick a variant first
  const detailsUrl = `/product/${product.slug}`;

  // Favorites stay account-gated
  const handleFavorite = (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate("/login");
      dispatch(syncToggleFavorite(product));
  };

  // Guests can add to cart. Products with several variants open the product page instead.
  // Sold out: the product page has the "Notify me" form.
  const handleAddToCart = (e) => {
    e.preventDefault();
    if (isOutOfStock || hasChoices) return navigate(detailsUrl);
    add(toCartItem(product));
    showToast(`"${product.title}" added to cart!`);
  };

  return (
    <div
      className={`group bg-white rounded-xl border border-gray-100 transition-all duration-500 overflow-hidden flex flex-col h-full relative cursor-pointer ${
        isOutOfStock
          ? "hover:border-gray-200 hover:shadow-xl hover:shadow-gray-900/5"
          : "hover:border-orange-200 hover:shadow-2xl hover:shadow-orange-500/10 hover:-translate-y-1"
      }`}
    >
      {isOutOfStock ? (
        <Badge variant="outOfStock" className="absolute top-4 left-4 z-10">Sold out</Badge>
      ) : isOnSale ? (
        <Badge variant="sale" className="absolute top-4 left-4 z-10">-{product.discountPercent}%</Badge>
      ) : null}

      <IconButton
        onClick={handleFavorite}
        icon={Heart}
        variant="floating"
        active={isFavorite}
        filled={isFavorite}
        title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
        className="absolute top-4 right-4 z-10"
      />

      <Link to={detailsUrl} className="flex flex-col h-full">
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-50 p-5">
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className={`h-full w-full object-contain transition-all duration-700 ${
              isOutOfStock
                ? "grayscale opacity-60 group-hover:opacity-80"
                : "group-hover:scale-110"
            }`}
          />

          <Button
            onClick={handleAddToCart}
            variant={isOutOfStock ? "dark" : "accent"}
            fullWidth
            icon={isOutOfStock ? Bell : ShoppingCart}
            iconPosition="left"
            title={isOutOfStock ? "Get an email when it is back" : hasChoices ? "Choose options" : "Add to Cart"}
            className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0"
          >
            {isOutOfStock ? "Notify Me" : hasChoices ? "Choose Options" : "Add To Bag"}
          </Button>
        </div>

        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-orange-600">
              {product.category}
            </span>
            {product.brand && (
              <span className="text-[9px] font-black uppercase tracking-widest text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                {product.brand}
              </span>
            )}
          </div>

          <h2 className={`text-base font-bold mb-2 line-clamp-2 min-h-[2.75rem] leading-snug transition-colors ${
            isOutOfStock ? "text-gray-700" : "text-gray-900 group-hover:text-orange-600"
          }`}>
            {product.title}
          </h2>

          <p className="text-xs text-gray-400 leading-relaxed mb-4 line-clamp-2">
            {product.description}
          </p>

          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-2 mt-auto pt-4 border-t border-gray-50">
            <div>
              <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-tighter">
                {isOutOfStock ? "Back soon" : hasChoices ? "From" : "Price"}
              </p>
              <div className="flex items-baseline gap-2">
                <p className={`text-lg sm:text-2xl font-black tracking-tighter italic ${isOutOfStock ? "text-gray-400" : "text-gray-900"}`}>
                  {formatCurrency(product.price)}
                </p>
                {isOnSale && product.comparePrice && (
                  <p className="text-[10px] sm:text-xs text-gray-400 line-through font-medium">
                    {formatCurrency(product.comparePrice)}
                  </p>
                )}
              </div>
            </div>

            {isOutOfStock ? (
              <div className="flex items-center gap-1.5 text-gray-600 font-bold text-[10px] sm:text-xs uppercase tracking-widest group-hover:text-orange-600 transition-colors">
                <Bell size={14} /> Notify me
              </div>
            ) : (
              <div className="flex items-center gap-1 text-orange-600 font-bold text-[10px] sm:text-xs uppercase tracking-widest group-hover:gap-2 transition-all">
                Details <ArrowRight size={14} />
              </div>
            )}
          </div>
        </div>
      </Link>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  );
};

export default ProductCard;