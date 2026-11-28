import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setCategory, setSearchTerm } from "../../features/products/ProductSlice";
import useProducts from "../../hooks/useProducts";
import useCategories from "../../hooks/useCategories";
import CategorySection from "../../components/home/CategorySection";
import ProductGrid from "../../components/product/ProductGrid";
import usePageMeta from "../../hooks/usePageMeta";
import ProductGridSkeleton from "../../components/product/ProductGridSkeleton";
import ProductFilterSidebar from "../../components/product/ProductFilterSidebar";
import Breadcrumb from "../../components/common/Breadcrumb";
import ProductSort from "../../components/product/ProductSort";
import { SlidersHorizontal, X } from "lucide-react";

const brandOf = (p) => p.brand || p.title.split(" ")[0];

const CategoryProducts = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { isLoading, error } = useProducts();          // also triggers the API load
  const categories = useCategories();                  // "All" + categories from the API
  const filteredItems = useSelector((state) => state.product.filteredItems);
  const searchTerm = useSelector((state) => state.product.searchTerm);
  const [sortBy, setSortBy] = useState("default");
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [priceRange, setPriceRange] = useState(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const currentCategory = categories.find((c) => c.slug === slug) || categories[0];
  const isAll = currentCategory.slug === "all";
  usePageMeta(isAll ? "All Products" : currentCategory.name, isAll ? null : `Buy ${currentCategory.name} in Cambodia at GAMMAX: official warranty, delivery to all provinces, pay by KHQR or cash.`);

  // Another category (or the categories just loaded): start with clean filters.
  // Adjusted while rendering, so the old filters never show for the new category.
  const [filtersFor, setFiltersFor] = useState(currentCategory.name);
  if (filtersFor !== currentCategory.name) {
    setFiltersFor(currentCategory.name);
    setSortBy("default");
    setSelectedBrands([]);
    setPriceRange(null);
  }

  // Tell the products slice which category to show
  useEffect(() => {
    dispatch(setCategory(currentCategory.name));
  }, [currentCategory.name, dispatch]);

  // Lock page scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = showMobileFilters ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showMobileFilters]);

  const availableBrands = useMemo(() => {
    const brands = new Set(filteredItems.map(brandOf));
    return Array.from(brands).sort();
  }, [filteredItems]);

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    setSelectedBrands([]);
    setPriceRange(null);
  };

  const handleClearSearch = () => {
    dispatch(setSearchTerm(""));
  };

  const sortedItems = useMemo(() => {
    let items = [...filteredItems];

    if (selectedBrands.length > 0) {
      items = items.filter((p) => selectedBrands.includes(brandOf(p)));
    }

    if (priceRange) {
      items = items.filter((p) => p.price >= priceRange.min && p.price < priceRange.max);
    }

    switch (sortBy) {
      case "price-asc":
        return items.sort((a, b) => a.price - b.price);
      case "price-desc":
        return items.sort((a, b) => b.price - a.price);
      case "name-asc":
        return items.sort((a, b) => a.title.localeCompare(b.title));
      case "best-selling":
        return items.sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0));
      case "top-rated":
        return items.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviewsCount ?? 0) - (a.reviewsCount ?? 0));
      default:
        return items;
    }
  }, [filteredItems, sortBy, selectedBrands, priceRange]);

  const activeFilterCount = selectedBrands.length + (priceRange ? 1 : 0);

  const sidebar = (
    <ProductFilterSidebar
      brands={availableBrands}
      selectedBrands={selectedBrands}
      onToggleBrand={toggleBrand}
      priceRange={priceRange}
      onSelectPriceRange={setPriceRange}
      onReset={resetFilters}
    />
  );

  return (
    <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16 py-6 md:py-12">
      <Breadcrumb
        items={
          isAll
            ? [{ label: "Home", to: "/" }, { label: "All Products" }]
            : [{ label: "Home", to: "/" }, { label: currentCategory.name }]
        }
      />

      <CategorySection />

      {searchTerm && (
        <div className="flex items-center gap-3 mb-6 -mt-2">
          <p className="text-sm text-gray-500 font-medium">
            Search results for <span className="font-black text-gray-900">"{searchTerm}"</span>
          </p>
          <button
            onClick={handleClearSearch}
            className="flex items-center gap-1 text-[11px] font-black uppercase tracking-widest text-orange-600 hover:text-orange-700 transition-colors"
          >
            <X size={12} /> Clear
          </button>
        </div>
      )}

      {/* Mobile: open filter drawer */}
      <button
        onClick={() => setShowMobileFilters(true)}
        className="md:hidden flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-700 bg-white border border-gray-200 rounded-full px-4 py-2 mb-4"
      >
        <SlidersHorizontal size={14} /> Filters
        {activeFilterCount > 0 && (
          <span className="bg-orange-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center">
            {activeFilterCount}
          </span>
        )}
      </button>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-56 shrink-0">{sidebar}</aside>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">
              {isLoading
                ? "Loading..."
                : `${sortedItems.length} ${sortedItems.length === 1 ? "Product" : "Products"} found ${isAll ? "" : `in "${currentCategory.name}"`}`}
            </p>
            <ProductSort value={sortBy} onChange={setSortBy} />
          </div>

          {error ? (
            <p className="py-16 text-center text-sm font-semibold text-red-600">{error}</p>
          ) : isLoading ? (
            <ProductGridSkeleton />
          ) : (
            <ProductGrid items={sortedItems} />
          )}
        </div>
      </div>

      {/* Mobile drawer */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-[150] md:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowMobileFilters(false)}
          />
          <div className="absolute left-0 top-0 h-full w-[85%] max-w-sm bg-white p-4 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-widest text-gray-900">Filters</span>
              <button onClick={() => setShowMobileFilters(false)} aria-label="Close filters" className="p-1">
                <X size={20} />
              </button>
            </div>
            {sidebar}
            <button
              onClick={() => setShowMobileFilters(false)}
              className="w-full mt-4 bg-orange-600 text-white py-3 rounded-xl font-black uppercase text-xs tracking-widest"
            >
              Show {sortedItems.length} results
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryProducts;