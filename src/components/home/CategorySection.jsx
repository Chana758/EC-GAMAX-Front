import React from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setCategory } from "../../features/products/ProductSlice";
import useCategories from "../../hooks/useCategories";

const CategorySection = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const categories = useCategories(); // "All" + real categories from the API
  const selectedCategory = useSelector((state) => state.product.selectedCategory);

  const handleSelect = (cat) => {
    dispatch(setCategory(cat.name));
    navigate(`/category/${cat.slug}`);
  };

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 md:mb-10 gap-3">
      <div>
        <h2 className="text-lg md:text-5xl font-black italic uppercase tracking-tighter text-gray-900">
          Our <span className="text-orange-600">Collections</span>
        </h2>
        <div className="w-20 h-1 bg-orange-600 mt-1"></div>
      </div>

      <div className="w-full md:w-auto">
        <div className="flex overflow-x-auto no-scrollbar gap-2.5 py-2 -mx-4 px-4 md:mx-0 md:px-0">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => handleSelect(cat)}
              className={`whitespace-nowrap px-4 py-2.5 md:px-6 md:py-3 rounded-lg md:rounded-xl font-black uppercase text-[10px] md:text-[11px] tracking-wide transition-all duration-300 shadow-sm ${
                selectedCategory === cat.name
                  ? "bg-orange-600 text-white scale-105"
                  : "bg-black/20 text-gray-600 hover:bg-orange-600 hover:text-white"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default CategorySection;