import React from "react";
import Skeleton from "../common/Skeleton";

const OrderDetailsSkeleton = () => (
  <div className="min-h-screen bg-[#fbfbfb] py-12 px-6 md:px-20">
    <div className="max-w-3xl mx-auto">
      <Skeleton className="h-4 w-32 mb-8" />

      <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-10">
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-8 w-24" />
        </div>

        <div className="flex items-center justify-between mb-10">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="w-8 h-8 rounded-full" />
          ))}
        </div>

        <div className="border-t border-gray-100 pt-6 space-y-3">
          <Skeleton className="h-3 w-24 mb-2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>

        <div className="flex gap-3 mt-10 pt-8 border-t border-gray-100">
          <Skeleton className="h-11 w-32 rounded-2xl" />
          <Skeleton className="h-11 w-32 rounded-2xl" />
        </div>
      </div>
    </div>
  </div>
);

export default OrderDetailsSkeleton;