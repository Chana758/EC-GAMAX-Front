import { useCallback, useEffect, useState } from "react";
import productExtrasApi from "../api/productExtrasApi";

const EMPTY = { reviews: [], summary: { average: null, count: 0, stars: {} }, me: null, page: 1, lastPage: 1 };

// Reviews of one product from the API (only buyers who received it can write one)
const useReviews = (slug) => {
  const [state, setState] = useState({ slug: null, ...EMPTY, loading: true });
  const [version, setVersion] = useState(0); // bump to load again (after writing a review)

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    productExtrasApi
      .reviews(slug, 1)
      .then((res) => {
        if (!alive) return;
        setState({
          slug,
          reviews: res.data ?? [],
          summary: res.summary ?? EMPTY.summary,
          me: res.me ?? null,
          page: res.meta?.current_page ?? 1,
          lastPage: res.meta?.last_page ?? 1,
          loading: false,
        });
      })
      .catch(() => alive && setState({ slug, ...EMPTY, loading: false }));
    return () => {
      alive = false;
    };
  }, [slug, version]);

  const loadMore = useCallback(async () => {
    if (state.page >= state.lastPage) return;
    const res = await productExtrasApi.reviews(slug, state.page + 1);
    setState((s) => ({
      ...s,
      reviews: [...s.reviews, ...(res.data ?? [])],
      page: res.meta?.current_page ?? s.page + 1,
      lastPage: res.meta?.last_page ?? s.lastPage,
    }));
  }, [slug, state.page, state.lastPage]);

  // { rating, title, comment } -> the server's message; throws on errors (the form shows them)
  const saveReview = useCallback(
    async (body) => {
      const res = await productExtrasApi.saveReview(slug, body);
      setVersion((v) => v + 1);
      return res.message;
    },
    [slug]
  );

  const current = state.slug === slug ? state : { ...EMPTY, loading: true };

  return {
    reviews: current.reviews,
    summary: current.summary,
    me: current.me,
    loading: current.loading,
    hasMore: current.page < current.lastPage,
    loadMore,
    saveReview,
    reviewCount: current.summary.count ?? 0,
    averageRating: current.summary.average ?? 0,
  };
};

export default useReviews;
