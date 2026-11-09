import React, { useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircleQuestion, Send, User, ShieldCheck } from "lucide-react";
import { storage } from "../../../utils/storage";
import { formatDate } from "../../../utils/formatDate";
import useAuth from "../../hooks/useAuth";
import Button from "../common/Button";

// TODO Backend: replace with qaApi.getByProduct(productId) /
// qaApi.ask({ productId, question }). A real staff member would answer
// through the Admin Panel; here a canned response is auto-attached after
// a short delay just so the thread doesn't look permanently unanswered
// in this frontend-only demo.
const DEFAULT_QUESTIONS = [
  {
    id: 1,
    name: "Ratana C.",
    question: "Does this come with the original manufacturer warranty, or only GAMMAX's own warranty?",
    date: "2024-08-20T00:00:00.000Z",
    answer: {
      text: "Both — the manufacturer's official warranty applies (1–2 years depending on model), and GAMMAX also handles local warranty claims for you so you don't need to contact the manufacturer directly.",
      date: "2024-08-21T00:00:00.000Z",
    },
  },
];

const AUTO_ANSWER_DELAY_MS = 4000;
const AUTO_ANSWER_TEXT =
  "Thanks for your question! Our team will confirm the exact details for this product shortly — feel free to also reach us directly via the Contact page for a faster reply.";

const ProductQA = ({ productId }) => {
  const { isAuthenticated, user } = useAuth();
  const storageKey = `qa:${productId}`;
  const [questions, setQuestions] = useState(() => storage.get(storageKey, DEFAULT_QUESTIONS));
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const persist = (updated) => {
    setQuestions(updated);
    storage.set(storageKey, updated);
  };

  const handleAsk = (e) => {
    e.preventDefault();
    setError("");

    if (!draft.trim()) {
      setError("Please write your question first.");
      return;
    }

    const newQuestion = {
      id: Date.now(),
      name: user?.name || "Anonymous",
      question: draft.trim(),
      date: new Date().toISOString(),
      answer: null,
    };

    const updated = [newQuestion, ...questions];
    persist(updated);
    setDraft("");

    // Simulates a staff reply landing later — in the real app this would
    // just be another entry the Admin Panel writes, and the person would
    // see it next time they load the page (or via a notification).
    setTimeout(() => {
      const answered = updated.map((q) =>
        q.id === newQuestion.id
          ? { ...q, answer: { text: AUTO_ANSWER_TEXT, date: new Date().toISOString() } }
          : q
      );
      persist(answered);
    }, AUTO_ANSWER_DELAY_MS);
  };

  return (
    <div className="border-t border-gray-100 pt-8 mt-8">
      <h3 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6">
        <MessageCircleQuestion size={14} className="text-orange-600" />
        Questions & Answers ({questions.length})
      </h3>

      <div className="mb-8">
        {isAuthenticated ? (
          <form onSubmit={handleAsk} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              placeholder="Ask a question about this product..."
              className="w-full bg-white border-2 border-gray-100 focus:border-orange-500 rounded-xl p-4 text-sm outline-none transition-all resize-none"
            />
            {error && <p className="text-[11px] font-bold text-red-500">{error}</p>}
            <Button type="submit" variant="primary" icon={Send} iconPosition="left">
              Ask Question
            </Button>
          </form>
        ) : (
          <div className="p-6 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-center">
            <p className="text-sm text-gray-500 font-medium">
              <Link to="/login" className="text-orange-600 font-bold underline underline-offset-2">
                Log in
              </Link>{" "}
              to ask a question.
            </p>
          </div>
        )}
      </div>

      {questions.length === 0 ? (
        <p className="text-sm text-gray-400 font-medium text-center py-6">
          No questions yet — be the first to ask.
        </p>
      ) : (
        <div className="space-y-6">
          {questions.map((q) => (
            <div key={q.id} className="border-b border-gray-50 pb-6 last:border-0">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-100 rounded-full shrink-0 mt-0.5">
                  <User size={14} className="text-gray-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="font-bold text-sm text-gray-900">{q.name}</p>
                    <span className="text-[10px] text-gray-400 font-medium shrink-0">
                      {formatDate(q.date)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{q.question}</p>
                </div>
              </div>

              {q.answer ? (
                <div className="flex items-start gap-3 mt-4 ml-9 pl-4 border-l-2 border-orange-100">
                  <div className="p-2 bg-orange-50 rounded-full shrink-0 mt-0.5">
                    <ShieldCheck size={14} className="text-orange-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="font-black text-xs text-orange-600 uppercase tracking-widest">
                        GAMMAX Team
                      </p>
                      <span className="text-[10px] text-gray-400 font-medium shrink-0">
                        {formatDate(q.answer.date)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{q.answer.text}</p>
                  </div>
                </div>
              ) : (
                <p className="ml-9 mt-3 text-xs text-gray-400 font-medium italic">
                  Awaiting an answer from our team...
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductQA;