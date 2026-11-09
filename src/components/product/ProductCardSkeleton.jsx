import React from "react";
import Skeleton from "../common/Skeleton";

const ProductCardSkeleton = () => (
  <div className="bg-white rounded-xl border border-gray-100 overflow-hidden flex flex-col h-full">
    <Skeleton className="aspect-[4/3] rounded-none" />
    <div className="p-5 space-y-3">
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
      <div className="flex justify-between items-end pt-4">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  </div>
);

export default ProductCardSkeleton;