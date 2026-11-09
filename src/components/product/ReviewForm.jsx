import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Send } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import Button from "../common/Button";

// TODO Backend: replace with reviewApi.create({ productId, rating, comment }).
// The server should be the one deciding `verified` (did this user's order
// history actually contain this product?) rather than trusting a client
// flag — kept simple here since it's all localStorage-backed for now.
const ReviewForm = ({ onSubmit }) => {
  const { isAuthenticated, user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="p-6 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-center">
        <p className="text-sm text-gray-500 font-medium">
          <Link to="/login" className="text-orange-600 font-bold underline underline-offset-2">
            Log in
          </Link>{" "}
          to write a review.
        </p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="p-6 bg-green-50 rounded-2xl border border-green-100 text-center">
        <p className="text-sm text-green-700 font-bold">
          Thanks for your review! It's now visible below.
        </p>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (rating === 0) {
      setError("Please select a star rating.");
      return;
    }
    if (!comment.trim()) {
      setError("Please write a short comment.");
      return;
    }

    onSubmit({
      name: user?.name || "Anonymous",
      rating,
      comment: comment.trim(),
    });
    setSubmitted(true);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
          Your Rating
        </p>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-0.5"
            >
              <Star
                size={26}
                className={
                  star <= (hoverRating || rating)
                    ? "text-orange-400 fill-orange-400"
                    : "text-gray-300"
                }
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
          Your Review
        </p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          placeholder="Share your experience with this product..."
          className="w-full bg-white border-2 border-gray-100 focus:border-orange-500 rounded-xl p-4 text-sm outline-none transition-all resize-none"
        />
      </div>

      {error && <p className="text-[11px] font-bold text-red-500">{error}</p>}

      <Button type="submit" variant="primary" icon={Send} iconPosition="left">
        Submit Review
      </Button>
    </form>
  );
};

export default ReviewForm;