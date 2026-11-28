import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart, Bell, Check, SlidersHorizontal, Star } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { syncToggleFavorite } from "../../features/favorites/favoriteSlice";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../../utils/formatCurrency";
import { toCartItem } from "../../../utils/mapProduct";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";
import IconButton from "../common/IconButton";
import Toast from "../common/Toast";

// A standard shop card: picture, brand, name, price, stock, and one button that is
// always visible (mouse, touch and phones alike). The picture and the name open the
// product page; the heart and the button do their own thing.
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
  const handleAction = () => {
    if (isOutOfStock || hasChoices) return navigate(detailsUrl);
    add(toCartItem(product));
    showToast(`"${product.title}" added to cart!`);
    setJustAdded(true);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setJustAdded(false), 1500);
  };

  const action = justAdded
    ? { text: "Added", short: "Added", icon: Check, style: "border-emerald-600 bg-emerald-600 text-white" }
    : isOutOfStock
      ? { text: "Notify me", short: "Notify me", icon: Bell, style: "border-gray-200 bg-white text-gray-600 hover:border-gray-400 hover:text-gray-900" }
      : hasChoices
        ? { text: "Choose options", short: "Options", icon: SlidersHorizontal, style: "border-gray-100 bg-gray-100 text-gray-900 hover:border-gray-900 hover:bg-gray-900 hover:text-white" }
        : { text: "Add to cart", short: "Add", icon: ShoppingCart, style: "border-orange-600 bg-orange-600 text-white hover:border-orange-700 hover:bg-orange-700" };
  const ActionIcon = action.icon;

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all duration-300 hover:border-gray-200 hover:shadow-lg hover:shadow-gray-900/5">
      {isOutOfStock ? (
        <span className="absolute left-3 top-3 z-10 rounded-md bg-gray-900 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
          Sold out
        </span>
      ) : isOnSale ? (
        <span className="absolute left-3 top-3 z-10 rounded-md bg-red-600 px-2 py-1 text-[11px] font-bold text-white">
          -{product.discountPercent}%
        </span>
      ) : null}

      <IconButton
        onClick={handleFavorite}
        icon={Heart}
        variant="floating"
        active={isFavorite}
        filled={isFavorite}
        title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
        className="absolute right-3 top-3 z-10 max-sm:p-2"
      />

      <Link to={detailsUrl} className="flex flex-1 flex-col">
        <div className="aspect-[4/3] p-5 max-sm:aspect-square max-sm:p-3">
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className={`h-full w-full object-contain transition-transform duration-500 group-hover:scale-105 ${
              isOutOfStock ? "opacity-50 grayscale" : ""
            }`}
          />
        </div>

        <div className="flex flex-1 flex-col px-4 pt-1 max-sm:px-3">
          <p className="truncate text-[11px] font-bold uppercase tracking-wider text-gray-400">
            {product.brand || product.category}
          </p>
          <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-gray-900 transition-colors group-hover:text-orange-600 md:min-h-11 md:text-[15px] md:leading-[1.375rem]">
            {product.title}
          </h3>
          {product.reviewsCount > 0 && (
            <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
              <Star size={13} className="fill-orange-400 text-orange-400" />
              <span className="font-bold text-gray-700">{Number(product.rating).toFixed(1)}</span>
              <span>({product.reviewsCount})</span>
            </p>
          )}

          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-1 pt-3">
            <div className="flex flex-wrap items-baseline gap-x-2">
              {hasChoices && !isOutOfStock && <span className="text-xs font-medium text-gray-500">From</span>}
              <span className={`text-lg font-extrabold tracking-tight md:text-xl ${isOutOfStock ? "text-gray-400" : "text-gray-900"}`}>
                {formatCurrency(product.price)}
              </span>
              {isOnSale && product.comparePrice && (
                <span className="text-xs font-medium text-gray-400 line-through">{formatCurrency(product.comparePrice)}</span>
              )}
            </div>
            {isOutOfStock ? (
              <p className="pb-1 text-xs font-medium text-gray-500">Back soon</p>
            ) : (
              <p className="flex items-center gap-1.5 pb-1 text-xs font-medium text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> In stock
              </p>
            )}
          </div>
        </div>
      </Link>

      <div className="p-4 pt-4 max-sm:p-3">
        <button
          type="button"
          onClick={handleAction}
          title={isOutOfStock ? "Get an email when it is back" : action.text}
          className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold uppercase tracking-wider transition-colors active:scale-[0.98] max-sm:py-2 max-sm:text-[11px] ${action.style}`}
        >
          <ActionIcon size={15} className="shrink-0" />
          <span className="sm:hidden">{action.short}</span>
          <span className="max-sm:hidden">{action.text}</span>
        </button>
      </div>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  );
};

export default ProductCard;
