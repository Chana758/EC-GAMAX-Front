import React from "react";
import { CheckCircle2 } from "lucide-react";
import { formatDate } from "../../../utils/formatDate";
import Rating from "../common/Rating";
import ReviewForm from "./ReviewForm";

// Customer reviews: the star summary, the form (buyers only), the reviews
const ReviewList = ({ reviews, summary, me, hasMore, onLoadMore, onSave }) => {
  const count = summary?.count ?? 0;
  const average = summary?.average ?? 0;

  return (
    <div id="reviews" className="border-t border-gray-100 pt-8 mt-8 scroll-mt-28">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6">Customer Reviews ({count})</h3>

      {count > 0 && (
        <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="text-center sm:w-36">
            <p className="text-4xl font-black text-gray-900">{average.toFixed(1)}</p>
            <div className="my-1 flex justify-center"><Rating count={Math.round(average)} size={14} /></div>
            <p className="text-xs text-gray-400">{count} {count === 1 ? "review" : "reviews"}</p>
          </div>
          <div className="flex-1 space-y-1.5">
            {[5, 4, 3, 2, 1].map((s) => {
              const n = summary.stars?.[s] ?? 0;
              return (
                <div key={s} className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="w-3 text-right">{s}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-orange-400" style={{ width: `${count ? (n / count) * 100 : 0}%` }} />
                  </div>
                  <span className="w-6 text-right tabular-nums">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mb-8">
        <ReviewForm key={me?.review?.updated_at ?? "new"} me={me} onSave={onSave} />
      </div>

      {reviews.length === 0 ? (
        <p className="text-sm text-gray-400 font-medium text-center py-6">No reviews yet.</p>
      ) : (
        <div className="space-y-6">
          {reviews.map((review) => (
            <div key={review.id} className="border-b border-gray-50 pb-6 last:border-0">
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex min-w-0 items-center gap-2">
                  <p className="truncate font-bold text-sm text-gray-900">{review.author}</p>
                  {review.verified && (
                    <span className="flex shrink-0 items-center gap-1 text-[9px] font-black uppercase tracking-widest text-green-600 bg-green-50 px-2 py-0.5 rounded-md">
                      <CheckCircle2 size={11} /> Verified Purchase
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-gray-400 font-medium shrink-0">{formatDate(review.created_at)}</span>
              </div>
              <Rating count={review.rating} size={12} />
              {review.title && <p className="mt-2 text-sm font-bold text-gray-900">{review.title}</p>}
              <p className="text-sm text-gray-500 mt-1 leading-relaxed whitespace-pre-line">{review.comment}</p>
            </div>
          ))}
          {hasMore && (
            <button type="button" onClick={onLoadMore} className="w-full rounded-xl bg-gray-100 py-3 text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-200">
              Show more reviews
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ReviewList;
