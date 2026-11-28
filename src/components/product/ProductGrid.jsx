import React from 'react'
import ProductCard from './ProductCard'
import { useSelector } from 'react-redux'
import { inStockFirst } from '../../../utils/mapProduct'

const ProductGrid = ({ items }) => {
  const reduxProducts = useSelector((state) => state.product.filteredItems);
  const products = inStockFirst(items ?? reduxProducts); // sold out last

  if (products.length === 0) {
    return (
      <p className="text-center text-gray-400 font-bold py-20">
        No products match your filters.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4 gap-3 sm:gap-6 md:gap-8">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
};

export default ProductGrid;