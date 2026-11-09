import React from "react";
import { CheckCircle2 } from "lucide-react";
import { formatDate } from "../../../utils/formatDate";
import Rating from "../common/Rating";
import ReviewForm from "./ReviewForm";

const ReviewList = ({ reviews, averageRating, onAddReview }) => (
  <div className="border-t border-gray-100 pt-8 mt-8">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400">
        Customer Reviews ({reviews.length})
      </h3>
      {reviews.length > 0 && (
        <div className="flex items-center gap-2">
          <Rating count={Math.round(averageRating)} size={14} />
          <span className="text-xs font-bold text-gray-500">{averageRating.toFixed(1)}</span>
        </div>
      )}
    </div>

    <div className="mb-8">
      <ReviewForm onSubmit={onAddReview} />
    </div>

    {reviews.length === 0 ? (
      <p className="text-sm text-gray-400 font-medium text-center py-6">
        No reviews yet — be the first to share your thoughts.
      </p>
    ) : (
      <div className="space-y-6">
        {reviews.map((review) => (
          <div key={review.id} className="border-b border-gray-50 pb-6 last:border-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <p className="font-bold text-sm text-gray-900">{review.name}</p>
                {review.verified && (
                  <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-green-600 bg-green-50 px-2 py-0.5 rounded-md">
                    <CheckCircle2 size={11} /> Verified Purchase
                  </span>
                )}
              </div>
              <span className="text-[10px] text-gray-400 font-medium shrink-0">
                {formatDate(review.date)}
              </span>
            </div>
            <Rating count={review.rating} size={12} />
            <p className="text-sm text-gray-500 mt-2 leading-relaxed">{review.comment}</p>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default ReviewList;