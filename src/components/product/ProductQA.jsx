import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircleQuestion, Send, User, ShieldCheck } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import Button from "../common/Button";
import productExtrasApi from "../../api/productExtrasApi";
import { formatDate } from "../../../utils/formatDate";
import getErrorMessage from "../../../utils/getErrorMessage";
import { firstFieldError } from "../../../utils/fieldErrors";

// Questions & Answers: customers ask, the shop's team answers (Admin > Questions).
// Only real answers are shown; the asker gets an email and a bell message when it's answered.
const ProductQA = ({ slug }) => {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState({ slug: null, answered: [], waiting: [], page: 1, lastPage: 1 });
  const [version, setVersion] = useState(0);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    productExtrasApi
      .questions(slug, 1)
      .then((res) => alive && setData({
        slug,
        answered: res.data ?? [],
        waiting: res.waiting ?? [],
        page: res.meta?.current_page ?? 1,
        lastPage: res.meta?.last_page ?? 1,
      }))
      .catch(() => alive && setData({ slug, answered: [], waiting: [], page: 1, lastPage: 1 }));
    return () => {
      alive = false;
    };
  }, [slug, version, isAuthenticated]);

  const current = data.slug === slug ? data : { answered: [], waiting: [], page: 1, lastPage: 1 };

  const loadMore = async () => {
    const res = await productExtrasApi.questions(slug, current.page + 1);
    setData((d) => ({ ...d, answered: [...d.answered, ...(res.data ?? [])], page: res.meta?.current_page ?? d.page + 1, lastPage: res.meta?.last_page ?? d.lastPage }));
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    setError("");
    setSent("");
    if (draft.trim().length < 10) return setError("Please write your question (at least 10 characters).");

    setSending(true);
    try {
      const res = await productExtrasApi.ask(slug, draft.trim());
      setDraft("");
      setSent(res.message || "Thanks! We'll answer soon.");
      setVersion((v) => v + 1);
    } catch (err) {
      setError(firstFieldError(err) || getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const all = [...current.waiting, ...current.answered];

  return (
    <div id="questions" className="border-t border-gray-100 pt-8 mt-8 scroll-mt-28">
      <h3 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6">
        <MessageCircleQuestion size={14} className="text-orange-600" />
        Questions & Answers ({current.answered.length})
      </h3>

      <div className="mb-8">
        {isAuthenticated ? (
          <form onSubmit={handleAsk} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              maxLength={1000}
              placeholder="Ask about size, compatibility, warranty…"
              className="w-full bg-white border-2 border-gray-100 focus:border-orange-500 rounded-xl p-4 text-sm outline-none transition-all resize-none"
            />
            {error && <p className="text-[11px] font-bold text-red-500">{error}</p>}
            {sent && <p className="text-[11px] font-bold text-green-600">{sent}</p>}
            <Button type="submit" variant="primary" icon={Send} iconPosition="left" disabled={sending}>
              {sending ? "Sending…" : "Ask Question"}
            </Button>
          </form>
        ) : (
          <div className="p-6 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-center">
            <p className="text-sm text-gray-500 font-medium">
              <Link to="/login" className="text-orange-600 font-bold underline underline-offset-2">Log in</Link> to ask a question.
            </p>
          </div>
        )}
      </div>

      {all.length === 0 ? (
        <p className="text-sm text-gray-400 font-medium text-center py-6">No questions yet. Ask the first one.</p>
      ) : (
        <div className="space-y-6">
          {all.map((q) => (
            <div key={q.id} className="border-b border-gray-50 pb-6 last:border-0">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-100 rounded-full shrink-0 mt-0.5"><User size={14} className="text-gray-500" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="font-bold text-sm text-gray-900">{q.author}</p>
                    <span className="text-[10px] text-gray-400 font-medium shrink-0">{formatDate(q.asked_at)}</span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{q.question}</p>
                </div>
              </div>

              {q.answer ? (
                <div className="flex items-start gap-3 mt-4 ml-9 pl-4 border-l-2 border-orange-100">
                  <div className="p-2 bg-orange-50 rounded-full shrink-0 mt-0.5"><ShieldCheck size={14} className="text-orange-600" /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="font-black text-xs text-orange-600 uppercase tracking-widest">GAMMAX Team</p>
                      <span className="text-[10px] text-gray-400 font-medium shrink-0">{formatDate(q.answered_at)}</span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{q.answer}</p>
                  </div>
                </div>
              ) : (
                <p className="ml-9 mt-3 text-xs text-gray-400 font-medium">
                  Your question is waiting for an answer. We'll tell you by email when it's answered.
                </p>
              )}
            </div>
          ))}
          {current.page < current.lastPage && (
            <button type="button" onClick={loadMore} className="w-full rounded-xl bg-gray-100 py-3 text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-200">
              Show more questions
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductQA;
