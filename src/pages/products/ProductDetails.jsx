import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { syncToggleFavorite } from "../../features/favorites/favoriteSlice";
import useCart from "../../hooks/useCart";
import useProducts from "../../hooks/useProducts";
import useAuth from "../../hooks/useAuth";
import useRecentlyViewed from "../../hooks/useRecentlyViewed";
import useReviews from "../../hooks/useReviews";
import { toCartItem } from "../../../utils/mapProduct";
import ProductGallery from "../../components/product/ProductGallery";
import ProductInfo from "../../components/product/ProductInfo";
import ProductVariantSelector from "../../components/product/ProductVariantSelector";
import ProductSpecifications from "../../components/product/ProductSpecifications";
import RelatedProducts from "../../components/product/RelatedProducts";
import ReviewList from "../../components/product/ReviewList";
import ProductQA from "../../components/product/ProductQA";
import usePageMeta from "../../hooks/usePageMeta";

// "ram" -> "RAM", "Chip:" -> "Chip", "gpu_wattage" -> "Gpu wattage"
const ACRONYMS = { ram: "RAM", vram: "VRAM", ssd: "SSD", gpu: "GPU", cpu: "CPU", psu: "PSU", usb: "USB", oled: "OLED" };
const pretty = (key) => {
  const clean = key.replace(/[:\s]+$/g, "").replace(/_/g, " ").trim();
  return ACRONYMS[clean.toLowerCase()] ?? clean.charAt(0).toUpperCase() + clean.slice(1);
};

const ProductDetails = () => {
  const { slug } = useParams();               // route: /product/:slug
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { add } = useCart();
  const { getBySlug, isLoading } = useProducts();
  const { isAuthenticated } = useAuth();
  const { recordView } = useRecentlyViewed();
  const product = getBySlug(slug);
  usePageMeta(product?.title, product?.description);

  // The variant picked on this product. Opening another product starts again from its
  // default, because the choice is remembered together with the product id.
  const [picked, setPicked] = useState({ productId: null, variantId: null });
  const variantId = picked.productId === product?.id ? picked.variantId : null;
  const setVariantId = (id) => setPicked({ productId: product?.id, variantId: id });
  const { reviews, summary, me, hasMore, loadMore, saveReview, reviewCount, averageRating } = useReviews(product?.slug);

  const isFavorite = useSelector((state) =>
    state.favorite.items.some((p) => p.id === product?.id)
  );

  // The variant the customer picked (defaults to the cheapest in-stock one)
  const selected = product?.variants.find((v) => v.id === variantId) ?? product?.displayVariant;

  useEffect(() => {
    if (product?.id) {
      recordView(product.id);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [product?.id, recordView]);

  // Same shape as before, but price/stock follow the selected variant
  const shownProduct = useMemo(
    () =>
      product && selected
        ? {
            ...product,
            price: selected.price,
            comparePrice: selected.comparePrice,
            discountPercent: selected.discountPercent,
            onSale: Boolean(selected.discountPercent),
            inStock: selected.inStock,
          }
        : product,
    [product, selected]
  );

  // No specs column in the API yet: show brand, series and the variant's options
  const specs = useMemo(() => {
    if (!product) return {};
    const base = { Brand: product.brand, Series: product.series };
    const options = Object.fromEntries(
      Object.entries(selected?.config ?? {}).map(([k, v]) => [pretty(k), v])
    );
    return Object.fromEntries(Object.entries({ ...base, ...options }).filter(([, v]) => v));
  }, [product, selected]);

  const handleAddToCart = () => {
    if (product && selected?.inStock) add(toCartItem(product, selected));
  };

  const handleToggleFavorite = () => {
    if (!isAuthenticated) return navigate("/login", { state: { from: `/product/${slug}` } });
      dispatch(syncToggleFavorite(product));
  };

  if (isLoading && !product) return <div className="text-center py-20 font-bold">Loading...</div>;
  if (!product) return <div className="text-center py-20 font-bold">Product Not Found</div>;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl 3xl:max-w-[88rem] mx-auto px-6 md:px-16 py-10">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 mb-8 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft size={14} /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <ProductGallery
            key={product.id}
            images={product.images}
            image={product.image}
            title={product.title}
            isFavorite={isFavorite}
            onToggleFavorite={handleToggleFavorite}
          />

          <div>
            <ProductInfo
              product={shownProduct}
              selectedVariant={selected}
              onAddToCart={handleAddToCart}
              reviewCount={reviewCount}
              averageRating={averageRating}
              options={
                <ProductVariantSelector
                  variants={product.variants}
                  selectedId={selected?.id}
                  onSelect={setVariantId}
                  productTitle={product.title}
                />
              }
            />

            <ProductSpecifications category={product.category} specs={specs} />
            <ReviewList reviews={reviews} summary={summary} me={me} hasMore={hasMore} onLoadMore={loadMore} onSave={saveReview} />
            <ProductQA slug={product.slug} />
          </div>
        </div>
      </div>

      <RelatedProducts category={product.category} currentProductId={product.id} />
    </div>
  );
};

export default ProductDetails;