import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Send } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import Button from "../common/Button";
import getErrorMessage from "../../../utils/getErrorMessage";
import { firstFieldError } from "../../../utils/fieldErrors";

// Write (or edit) a review. The server decides who may: customers who received the product.
// me = { can_review, review } from the API (null for guests)
const ReviewForm = ({ me, onSave }) => {
  const { isAuthenticated } = useAuth();
  const mine = me?.review;
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState(mine?.title ?? "");
  const [comment, setComment] = useState(mine?.comment ?? "");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [saving, setSaving] = useState(false);

  if (!isAuthenticated) {
    return (
      <Notice>
        <Link to="/login" className="text-orange-600 font-bold underline underline-offset-2">Log in</Link>{" "}
        to write a review. Reviews come from customers who received the product.
      </Notice>
    );
  }

  if (done) {
    return (
      <div className="p-5 bg-green-50 rounded-2xl border border-green-100 text-center">
        <p className="text-sm text-green-700 font-bold">{done}</p>
      </div>
    );
  }

  if (!me?.can_review) {
    return <Notice>Only customers who received this product can review it. Once your order is delivered, come back here.</Notice>;
  }

  if (mine && !editing) {
    return (
      <div className="flex flex-col gap-3 p-5 bg-gray-50 rounded-2xl border border-gray-100 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-600">
          You reviewed this product.{mine.is_visible === false && " Our team hid it from the page."}
        </p>
        <button type="button" onClick={() => setEditing(true)} className="text-xs font-black uppercase tracking-widest text-orange-600">
          Edit my review
        </button>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (rating === 0) return setError("Please choose a star rating.");
    if (comment.trim().length < 10) return setError("Please write at least 10 characters.");

    setSaving(true);
    try {
      const message = await onSave({ rating, title: title.trim() || null, comment: comment.trim() });
      setDone(message || "Thanks for your review!");
    } catch (err) {
      setError(err?.response?.status === 403 ? err.response.data?.message : firstFieldError(err) || getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Your Rating</p>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-0.5"
            >
              <Star size={26} className={star <= (hoverRating || rating) ? "text-orange-400 fill-orange-400" : "text-gray-300"} />
            </button>
          ))}
        </div>
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={120}
        placeholder="Title (optional), e.g. Fast and quiet"
        className="w-full bg-white border-2 border-gray-100 focus:border-orange-500 rounded-xl px-4 py-3 text-sm outline-none transition-all"
      />
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        maxLength={2000}
        placeholder="What did you like or not like? How do you use it?"
        className="w-full bg-white border-2 border-gray-100 focus:border-orange-500 rounded-xl p-4 text-sm outline-none transition-all resize-none"
      />

      {error && <p className="text-[11px] font-bold text-red-500">{error}</p>}

      <Button type="submit" variant="primary" icon={Send} iconPosition="left" disabled={saving}>
        {saving ? "Sending…" : mine ? "Save My Review" : "Submit Review"}
      </Button>
    </form>
  );
};

const Notice = ({ children }) => (
  <div className="p-5 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-center">
    <p className="text-sm text-gray-500 font-medium">{children}</p>
  </div>
);

export default ReviewForm;
