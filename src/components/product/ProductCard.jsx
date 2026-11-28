import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart, ArrowRight, Bell, Check } from "lucide-react";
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

// Mouse: the action bar slides up over the picture on hover, the footer says "Details".
// Phones and touch screens have no hover, so the footer shows the action button instead.
// Phones (max-sm:, two cards per row) get a tighter layout: square picture, no description,
// no "Price" label, full-width button.
const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { add } = useCart();
  const { isAuthenticated } = useAuth();
  const { toast, showToast, hideToast } = useToast();
  const [justAdded, setJustAdded] = useState(false); // shows "Added" for a moment
  const addedTimer = useRef();
  useEffect(() => () => clearTimeout(addedTimer.current), []);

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
    setJustAdded(true);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setJustAdded(false), 1500);
  };

  const actionText = justAdded ? "Added" : isOutOfStock ? "Notify Me" : hasChoices ? "Choose Options" : "Add To Cart";
  const actionShort = hasChoices && !justAdded && !isOutOfStock ? "Options" : actionText; // phones: two cards per row
  const ActionIcon = justAdded ? Check : isOutOfStock ? Bell : ShoppingCart;

  return (
    <div
      className={`group bg-white rounded-xl max-sm:rounded-2xl border border-gray-100 transition-all duration-500 overflow-hidden flex flex-col h-full relative cursor-pointer ${
        isOutOfStock
          ? "hover:border-gray-200 hover:shadow-xl hover:shadow-gray-900/5"
          : "hover:border-orange-200 hover:shadow-2xl hover:shadow-orange-500/10 hover:-translate-y-1"
      }`}
    >
      {isOutOfStock ? (
        <Badge variant="outOfStock" className="absolute top-4 left-4 max-sm:top-2.5 max-sm:left-2.5 z-10">Sold out</Badge>
      ) : isOnSale ? (
        <Badge variant="sale" className="absolute top-4 left-4 max-sm:top-2.5 max-sm:left-2.5 z-10">-{product.discountPercent}%</Badge>
      ) : null}

      <IconButton
        onClick={handleFavorite}
        icon={Heart}
        variant="floating"
        active={isFavorite}
        filled={isFavorite}
        title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
        className="absolute top-4 right-4 max-sm:top-2 max-sm:right-2 max-sm:p-2 z-10"
      />

      <Link to={detailsUrl} className="flex flex-col h-full">
        <div className="relative aspect-[4/3] max-sm:aspect-square overflow-hidden bg-gray-50 p-5 max-sm:p-3 max-sm:pt-6">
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
            icon={ActionIcon}
            iconPosition="left"
            title={isOutOfStock ? "Get an email when it is back" : hasChoices ? "Choose options" : "Add to Cart"}
            className={`absolute bottom-0 left-0 right-0 group-hover:translate-y-0 ${justAdded ? "translate-y-0" : "translate-y-full"}`}
          >
            {justAdded ? "Added" : isOutOfStock ? "Notify Me" : hasChoices ? "Choose Options" : "Add To Bag"}
          </Button>
        </div>

        <div className="p-5 max-sm:p-3 flex flex-col flex-1">
          <div className="flex min-w-0 items-center gap-2 mb-2 max-sm:mb-1">
            <span className="min-w-0 truncate text-[10px] max-sm:text-[9px] font-black uppercase tracking-widest text-orange-600">
              {product.category}
            </span>
            {product.brand && (
              <span className="shrink-0 text-[9px] max-sm:text-[8px] font-black uppercase tracking-widest text-gray-500 bg-gray-100 px-2 max-sm:px-1.5 py-0.5 rounded-md">
                {product.brand}
              </span>
            )}
          </div>

          <h2 className={`text-base max-sm:text-sm font-bold mb-2 max-sm:mb-1 line-clamp-2 min-h-[2.75rem] max-sm:min-h-[2.5rem] leading-snug transition-colors ${
            isOutOfStock ? "text-gray-700" : "text-gray-900 group-hover:text-orange-600"
          }`}>
            {product.title}
          </h2>

          <p className="text-xs text-gray-400 leading-relaxed mb-4 line-clamp-2 max-sm:hidden">
            {product.description}
          </p>

          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-2 mt-auto pt-4 border-t border-gray-50 max-sm:gap-2.5 max-sm:pt-1 max-sm:border-0">
            <div>
              <p className={`text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-tighter ${!isOutOfStock && !hasChoices ? "max-sm:hidden" : ""}`}>
                {isOutOfStock ? "Back soon" : hasChoices ? "From" : "Price"}
              </p>
              <div className="flex flex-wrap items-baseline gap-x-2">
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

            {/* Mouse (larger screens): a hint, the bar on the picture does the action */}
            {isOutOfStock ? (
              <div className="flex items-center gap-1.5 text-gray-600 font-bold text-[10px] sm:text-xs uppercase tracking-widest group-hover:text-orange-600 transition-colors max-sm:hidden [@media(hover:none)]:hidden">
                <Bell size={14} /> Notify me
              </div>
            ) : (
              <div className="flex items-center gap-1 text-orange-600 font-bold text-[10px] sm:text-xs uppercase tracking-widest group-hover:gap-2 transition-all max-sm:hidden [@media(hover:none)]:hidden">
                Details <ArrowRight size={14} />
              </div>
            )}

            {/* Phones / touch: no hover, so the action is a small labelled button here */}
            <button
              type="button"
              onClick={handleAddToCart}
              className={`hidden max-sm:inline-flex [@media(hover:none)]:inline-flex w-fit max-sm:w-full justify-center items-center gap-1.5 rounded-full px-3 py-1.5 max-sm:py-2 text-[10px] sm:text-xs font-black uppercase tracking-wider transition-colors active:scale-95 ${
                justAdded
                  ? "bg-emerald-50 text-emerald-600"
                  : isOutOfStock
                    ? "bg-gray-100 text-gray-600"
                    : "bg-orange-50 text-orange-600"
              }`}
            >
              <ActionIcon size={13} className="shrink-0" />
              <span className="sm:hidden">{actionShort}</span>
              <span className="max-sm:hidden">{actionText}</span>
            </button>
          </div>
        </div>
      </Link>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  );
};

export default ProductCard;