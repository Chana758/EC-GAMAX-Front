// Converts API products (/api/v1/products) into the shape the storefront components use.
// Put this file next to formatCurrency.js (your root-level utils/ folder).

const ORIGIN = (() => {
  try { return new URL(import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').origin; }
  catch { return ''; }
})();

// "/storage/..." = uploaded to the backend; "/images/..." = frontend public/ folder
export const resolveImage = (path) => {
  if (!path) return '/images/placeholder.png';
  if (/^https?:/.test(path)) return path;
  return path.startsWith('/storage/') ? `${ORIGIN}${path}` : path;
};

export const mapVariant = (v) => ({
  id: v.id,                       // variant id: used by cart + checkout
  title: v.title,
  config: v.config ?? {},
  sku: v.sku,
  price: v.price,
  comparePrice: v.compare_price,
  discountPercent: v.discount_percent,
  inStock: v.in_stock,
  stockQuantity: v.stock_quantity,
});

export function mapProduct(p) {
  const variants = (p.variants ?? []).map(mapVariant);
  const sellable = variants.filter((v) => v.inStock);
  const pool = sellable.length ? sellable : variants;
  // The variant shown on cards: the cheapest one that is in stock
  // On equal prices prefer the variant that has a discount, so a deal is not hidden
  const better = (a, b) =>
    b.price < a.price || (b.price === a.price && (b.discountPercent || 0) > (a.discountPercent || 0));
  const display = pool.length ? pool.reduce((a, b) => (better(a, b) ? b : a)) : null;

  // Cover image first, then the gallery photos (API: images = [{ path, url }])
  const gallery = (p.images ?? []).map((img) => resolveImage(typeof img === 'string' ? img : img.path));
  const cover = p.image ? resolveImage(p.image) : gallery[0] ?? resolveImage(null);
  const images = [cover, ...gallery.filter((src) => src !== cover)];

  return {
    id: p.id,                     // product id: favorites + recently viewed
    slug: p.slug,                 // product page URL: /product/:slug
    title: p.name,
    series: p.series,
    brand: p.brand,               // brand name, e.g. "Apple"
    brandSlug: p.brand_slug ?? null,
    category: p.category?.name ?? '',
    categorySlug: p.category?.slug ?? '',
    description: p.description ?? '',
    image: cover,
    images,                       // product page gallery
    isFeatured: Boolean(p.is_featured),
    rating: p.rating ?? null,             // average of visible reviews (null = none yet)
    reviewsCount: p.reviews_count ?? 0,
    soldCount: p.sold_count ?? 0,         // units in orders the shop confirmed
    inStock: sellable.length > 0,
    price: display?.price ?? 0,                 // "from" price on cards
    comparePrice: display?.comparePrice ?? null,
    discountPercent: display?.discountPercent ?? null,
    onSale: Boolean(display?.discountPercent),
    displayVariant: display,
    variants,
  };
}

export const mapProducts = (list = []) => list.map(mapProduct);

// Sold-out products go to the end; everything else keeps its order (Array.sort is stable)
export const inStockFirst = (list = []) =>
  [...list].sort((a, b) => Number(b.inStock !== false) - Number(a.inStock !== false));

// What goes into the cart: one row per VARIANT
export const toCartItem = (product, variant = product.displayVariant) => ({
  id: variant.id,
  productId: product.id,
  slug: product.slug,
  title: variant.title || product.title,
  image: product.image,
  price: variant.price,
  category: product.category,
  config: variant.config,
});