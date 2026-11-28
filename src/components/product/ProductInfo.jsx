import React from "react";
import { ShoppingCart, Truck, ShieldCheck } from "lucide-react";
import Button from "../common/Button";
import Rating from "../common/Rating";
import Badge from "../common/Badge";
import NotifyMeForm from "./NotifyMeForm";
import { formatCurrency } from "../../../utils/formatCurrency";
import { FREE_SHIPPING_THRESHOLD } from "../../../utils/constants";

// `product` comes from ProductDetails with the SELECTED variant's price, comparePrice,
// discountPercent, onSale and inStock already merged in.
const ProductInfo = ({
  product,
  selectedVariant,
  onAddToCart,
  reviewCount = 0,
  averageRating = 0,
  options = null, // the variant selector, shown between the description and the buttons
}) => {
  const isOutOfStock = product.inStock === false;
  const left = Number(selectedVariant?.stockQuantity);
  const isLowStock = !isOutOfStock && left > 0 && left <= 3;

  // A real deal = compare_price set in the admin panel and higher than the price
  const isOnSale = !isOutOfStock && product.onSale && product.comparePrice > product.price;

  return (
    <div className="flex flex-col pt-2">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-orange-600 font-bold uppercase tracking-widest text-[10px]">
          {product.category}
        </span>
        {isOutOfStock ? (
          <Badge variant="outOfStock">Sold out</Badge>
        ) : (
          <Badge variant="success">In Stock</Badge>
        )}
        {isOnSale && <Badge variant="sale">-{product.discountPercent}%</Badge>}
      </div>

      <h1 className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter text-gray-900 mb-4 leading-tight">
        {product.title}
      </h1>

      <div className="mb-6">
        <a href="#reviews" className="w-fit" title="See the reviews">
          <Rating count={Math.round(averageRating)} reviewCount={reviewCount} />
        </a>
      </div>

      <div className="flex items-baseline gap-3 mb-6">
        <span className="text-3xl font-black text-gray-900 tracking-tighter italic">
          {formatCurrency(product.price)}
        </span>
        {isOnSale && (
          <span className="text-gray-400 line-through text-sm font-medium">
            {formatCurrency(product.comparePrice)}
          </span>
        )}
      </div>

      <p className="text-gray-500 text-sm leading-relaxed mb-8 max-w-md">
        {product.description}
      </p>

      {options}

      {isLowStock && (
        <p className="flex items-center gap-2 mb-4 text-xs font-bold text-amber-600">
          <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
          Only {left} left in stock, order soon
        </p>
      )}

      {isOutOfStock ? (
        // Stock alerts belong to a variant (/variants/{id}/stock-alerts)
        <NotifyMeForm slug={product.slug} variantId={selectedVariant?.id} />
      ) : (
        <div className="flex gap-4 mb-10">
          <Button
            variant="primary"
            icon={ShoppingCart}
            iconPosition="left"
            onClick={onAddToCart}
            className="px-8 py-4 rounded-xl"
          >
            Add To Cart
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-3 pt-6 border-t border-gray-100">
        <div className="flex items-center gap-3 text-gray-400 text-[10px] font-bold uppercase tracking-widest">
          <Truck size={14} className="text-orange-600" />
          Free shipping in Cambodia on orders over ${FREE_SHIPPING_THRESHOLD}
        </div>
        <div className="flex items-center gap-3 text-gray-400 text-[10px] font-bold uppercase tracking-widest">
          <ShieldCheck size={14} className="text-orange-600" />
          1–2 Year Official Warranty
        </div>
      </div>
    </div>
  );
};

export default ProductInfo;