import React, { useMemo } from "react";
import { Check } from "lucide-react";
import { formatCurrency } from "../../../utils/formatCurrency";

// Friendly names for the option keys saved in the admin (variant config).
// The order here is also the order of the rows on the page.
const LABELS = {
  chip: "Chip",
  cpu: "Processor",
  gpu: "Graphics",
  ram: "Memory",
  storage: "Storage",
  panel: "Panel",
  refresh: "Refresh rate",
  ports: "Ports",
  wattage: "Wattage",
  color: "Color",
  size: "Size",
  edition: "Edition",
  bundle: "Bundle",
};
const ORDER = Object.keys(LABELS);

const labelFor = (key) =>
  LABELS[key] ?? key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

// "RAM:" and "ram" are the same option; empty values are ignored
const optionsOf = (variant) =>
  Object.fromEntries(
    Object.entries(variant.config || {})
      .filter(([, value]) => value !== null && String(value).trim() !== "")
      .map(([key, value]) => [key.trim().replace(/:$/, "").toLowerCase(), String(value).trim()])
  );

// "512GB" -> 512, "1TB" -> 1024, "165Hz" -> 165, "850W" -> 850 (null when it is not a size)
const sizeOf = (value) => {
  const m = /^(\d+(?:\.\d+)?)\s*(TB|GB|MB|Hz|W)\b/i.exec(value);
  if (!m) return null;
  return Number(m[1]) * (m[2].toUpperCase() === "TB" ? 1024 : 1);
};

// Same price: smaller size first, then natural order ("M3" < "M3 Max")
const byValue = (a, b) => {
  const [sa, sb] = [sizeOf(a), sizeOf(b)];
  if (sa !== null && sb !== null && sa !== sb) return sa - sb;
  return a.localeCompare(b, undefined, { numeric: true });
};

// "ASUS ROG Zephyrus G14 · 32GB 1TB" -> "32GB 1TB" (the product name is already on the page)
const shortTitle = (title = "", productTitle = "") => {
  const rest = productTitle && title.startsWith(productTitle) ? title.slice(productTitle.length) : title;
  return rest.replace(/^[\s·\-–|]+/, "") || title;
};

/**
 * One row per option (Chip, Memory, Storage...), like most big stores.
 * Clicking a value picks the variant that has it and keeps as many of the other
 * choices as possible. Products whose variants have no usable options fall back
 * to one row of variant titles.
 */
const buildRows = (variants, selected, productTitle) => {
  const opts = variants.map(optionsOf);
  const firstSeen = [...new Set(opts.flatMap(Object.keys))];
  const rank = (key) => (ORDER.includes(key) ? ORDER.indexOf(key) : ORDER.length + firstSeen.indexOf(key));

  const groups = firstSeen
    .sort((a, b) => rank(a) - rank(b))
    .map((key) => {
      const values = [...new Set(opts.map((o) => o[key]).filter(Boolean))];
      const cheapest = (value) =>
        Math.min(...variants.filter((_, i) => opts[i][key] === value).map((v) => Number(v.price)));
      values.sort((a, b) => cheapest(a) - cheapest(b) || byValue(a, b));
      return { key, values };
    })
    .filter((g) => g.values.length > 1); // an option every variant shares is not a choice

  // The rows must tell every variant apart, otherwise show the titles instead
  const signature = (o) => groups.map((g) => o[g.key] ?? "").join("|");
  const unique = groups.length > 0 && new Set(opts.map(signature)).size === variants.length;

  if (!unique) {
    return [
      {
        key: "variant",
        label: "Option",
        current: shortTitle(selected.title, productTitle),
        items: variants.map((v) => ({
          value: String(v.id),
          text: shortTitle(v.title, productTitle),
          target: v,
          selected: v.id === selected.id,
          soldOut: !v.inStock,
        })),
      },
    ];
  }

  const current = opts[variants.indexOf(selected)] ?? {};

  return groups.map((group) => ({
    key: group.key,
    label: labelFor(group.key),
    current: current[group.key],
    items: group.values.map((value) => {
      // Best variant for this value: keeps the most other choices, then in stock, then cheapest
      const kept = (i) =>
        groups.filter((g) => g.key !== group.key && opts[i][g.key] === current[g.key]).length;
      const target = variants
        .map((v, i) => ({ v, i }))
        .filter(({ i }) => opts[i][group.key] === value)
        .sort(
          (a, b) =>
            kept(b.i) - kept(a.i) ||
            Number(b.v.inStock) - Number(a.v.inStock) ||
            Number(a.v.price) - Number(b.v.price)
        )[0].v;
      return {
        value,
        text: value,
        target,
        selected: current[group.key] === value,
        soldOut: !target.inStock,
      };
    }),
  }));
};

const ProductVariantSelector = ({ variants = [], selectedId, onSelect, productTitle = "" }) => {
  const selected = variants.find((v) => v.id === selectedId) ?? variants[0];

  const rows = useMemo(
    () => (variants.length > 1 && selected ? buildRows(variants, selected, productTitle) : []),
    [variants, selected, productTitle]
  );

  if (!rows.length) return null;

  return (
    <div className="mb-8 flex flex-col gap-6">
      {rows.map((row) => (
        <div key={row.key} role="group" aria-labelledby={`option-${row.key}`}>
          <p id={`option-${row.key}`} className="mb-3 flex items-baseline gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{row.label}</span>
            <span className="text-sm font-bold text-gray-900">{row.current}</span>
          </p>

          <div className="flex flex-wrap gap-2.5">
            {row.items.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => onSelect(item.target.id)}
                aria-pressed={item.selected}
                title={item.soldOut ? `${item.text} is sold out` : undefined}
                className={`relative min-w-[6.5rem] rounded-xl border px-4 py-2.5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 ${
                  item.selected
                    ? "border-orange-600 bg-orange-50/60 ring-1 ring-orange-600"
                    : "border-gray-200 bg-white hover:border-gray-400"
                }`}
              >
                <span
                  className={`block text-sm font-bold leading-tight ${
                    item.soldOut ? "text-gray-400 line-through decoration-gray-300" : "text-gray-900"
                  }`}
                >
                  {item.text}
                </span>
                <span
                  className={`mt-1 block text-xs font-medium ${
                    item.soldOut ? "text-red-500" : item.selected ? "text-orange-700" : "text-gray-500"
                  }`}
                >
                  {item.soldOut ? "Sold out" : formatCurrency(item.target.price)}
                </span>

                {item.selected && (
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-orange-600 text-white shadow-sm">
                    <Check size={12} strokeWidth={3.5} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductVariantSelector;
