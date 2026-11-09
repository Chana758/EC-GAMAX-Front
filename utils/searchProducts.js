// Shared search logic (fuzzy match), used by ProductSlice, useProducts and SearchResults

const levenshtein = (a, b) => {
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
};

export const fuzzyIncludes = (text, query) => {
  const t = text.toLowerCase();
  const q = query.toLowerCase();

  if (t.includes(q)) return true;
  if (q.length < 3) return false; // too short for fuzzy

  // Short words allow 1 typo, longer words allow 2
  const maxDistance = q.length <= 4 ? 1 : 2;
  return t.split(/\s+/).some((word) => levenshtein(word, q) <= maxDistance);
};

// Every word in the query must match the title, brand, category or series
export const searchProducts = (items, query) => {
  const words = (query || "").toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return items;

  return items.filter((p) => {
    const haystack = `${p.title} ${p.brand ?? ""} ${p.category} ${p.series ?? ""}`;
    return words.every((w) => fuzzyIncludes(haystack, w));
  });
};