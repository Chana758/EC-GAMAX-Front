import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import useProducts from "../../hooks/useProducts";
import useCategories from "../../hooks/useCategories";
import ProductGrid from "../../components/product/ProductGrid";
import ProductSort from "../../components/product/ProductSort";
import Breadcrumb from "../../components/common/Breadcrumb";
import EmptyState from "../../components/common/EmptyState";

// Category chips shown when there is nothing to list yet
const CategoryLinks = ({ categories }) => (
  <div className="flex flex-wrap justify-center gap-2">
    {categories.map((c) => (
      <Link
        key={c.slug}
        to={`/category/${c.slug}`}
        className="px-4 py-2 rounded-full bg-gray-100 text-xs font-black uppercase tracking-widest text-gray-600 hover:bg-orange-600 hover:text-white transition-colors"
      >
        {c.name}
      </Link>
    ))}
  </div>
);

const SearchResults = () => {
  const [params, setParams] = useSearchParams();
  const query = (params.get("q") ?? "").trim();
  const { search } = useProducts();
  const categories = useCategories();

  const [input, setInput] = useState(query);
  const [sortBy, setSortBy] = useState("default");
  const [category, setCategory] = useState("All");

  // New query -> reset input box and category chip (adjusted while rendering)
  const [shownQuery, setShownQuery] = useState(query);
  if (shownQuery !== query) {
    setShownQuery(query);
    setInput(query);
    setCategory("All");
  }

  const results = useMemo(() => (query ? search(query) : []), [query, search]);

  // Count per category for the filter chips
  const categoryCounts = useMemo(() => {
    const counts = {};
    results.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [results]);

  const visible = useMemo(() => {
    const items =
      category === "All" ? [...results] : results.filter((p) => p.category === category);

    switch (sortBy) {
      case "price-asc":
        return items.sort((a, b) => a.price - b.price);
      case "price-desc":
        return items.sort((a, b) => b.price - a.price);
      case "name-asc":
        return items.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return items;
    }
  }, [results, category, sortBy]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = input.trim();
    if (q) setParams({ q });
  };

  const browseCategories = categories.filter((c) => c.slug !== "all");

  return (
    <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16 py-6 md:py-12">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Search" }]} />

      {/* Search box on the page itself */}
      <form onSubmit={handleSubmit} className="relative max-w-xl mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search premium gear..."
          className="w-full bg-gray-50 border border-gray-200 rounded-full pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-orange-600/20 text-sm font-medium"
        />
      </form>

      {/* No query yet */}
      {!query && (
        <div className="text-center py-16">
          <p className="text-gray-500 font-medium mb-6">
            Type something to search, or browse a category.
          </p>
          <CategoryLinks categories={browseCategories} />
        </div>
      )}

      {/* Query but nothing found */}
      {query && results.length === 0 && (
        <>
          <EmptyState
            icon={Search}
            title="No results found"
            description={`We couldn't find anything for "${query}". Check the spelling or try a broader term like "RTX" or "laptop".`}
            actionLabel="Browse all products"
            actionTo="/category/all"
          />
          <div className="mt-2">
            <CategoryLinks categories={browseCategories} />
          </div>
        </>
      )}

      {/* Results */}
      {query && results.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">
              {visible.length} {visible.length === 1 ? "result" : "results"} for{" "}
              <span className="text-gray-900">"{query}"</span>
            </p>
            <ProductSort value={sortBy} onChange={setSortBy} />
          </div>

          {/* Category chips */}
          <div className="flex flex-wrap gap-2 mb-8">
            {["All", ...Object.keys(categoryCounts)].map((name) => {
              const active = category === name;
              const count = name === "All" ? results.length : categoryCounts[name];
              return (
                <button
                  key={name}
                  onClick={() => setCategory(name)}
                  className={`px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-colors ${
                    active
                      ? "bg-orange-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {name} ({count})
                </button>
              );
            })}
          </div>

          <ProductGrid items={visible} />
        </>
      )}
    </div>
  );
};

export default SearchResults;