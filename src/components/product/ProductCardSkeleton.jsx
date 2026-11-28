import React from "react";
import Skeleton from "../common/Skeleton";

// Same shape as ProductCard: square picture, brand, name, price, button
const ProductCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col h-full">
    <div className="aspect-[4/3] p-5 max-sm:aspect-square max-sm:p-3">
      <Skeleton className="h-full w-full" />
    </div>
    <div className="px-4 pb-4 space-y-3">
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-10 w-full rounded-xl" />
    </div>
  </div>
);

export default ProductCardSkeleton;
