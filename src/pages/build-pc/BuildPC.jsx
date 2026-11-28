import React, { useState, useMemo } from "react";
import { Cpu, Monitor, Zap, Check, ShoppingCart, AlertTriangle } from "lucide-react";
import useCart from "../../hooks/useCart";
import useProducts from "../../hooks/useProducts";
import useToast from "../../hooks/useToast";
import { formatCurrency } from "../../../utils/formatCurrency";
import { toCartItem } from "../../../utils/mapProduct";
import Toast from "../../components/common/Toast";
import Button from "../../components/common/Button";

// `match` is tested against the category name from the API (case-insensitive)
const SLOTS = [
  { key: "gpu", label: "Graphics Card", match: /graphic/i, icon: Cpu, required: true },
  { key: "psu", label: "Power Supply", match: /power/i, icon: Zap, required: true },
  { key: "monitor", label: "Monitor", match: /monitor/i, icon: Monitor, required: false },
];

// Wattage: use the variant's Options (config) when set in admin, otherwise estimate
// GPU variant option:  gpu_wattage = 450      PSU variant option:  wattage = 850W
const estimateGpuWattage = (title) => {
  const t = title.toLowerCase();
  if (t.includes("4090") || t.includes("7900")) return 450;
  if (t.includes("4070") || t.includes("7800") || t.includes("4060 ti")) return 300;
  if (t.includes("4060") || t.includes("a770") || t.includes("arc")) return 200;
  return 250;
};
const getGpuWattage = (o) => parseInt(o.config.gpu_wattage, 10) || estimateGpuWattage(o.title);
const getPsuWattage = (o) =>
  parseInt(o.config.wattage, 10) || parseInt(o.title.match(/(\d{3,4})w/i)?.[1], 10) || null;

const BuildPC = () => {
  const { add } = useCart();
  const { items, isLoading } = useProducts();
  const { toast, showToast, hideToast } = useToast();

  const [selections, setSelections] = useState({ gpu: null, psu: null, monitor: null });

  // One option per VARIANT (cart and checkout work with variants)
  const optionsBySlot = useMemo(() => {
    const result = {};
    SLOTS.forEach((slot) => {
      result[slot.key] = items
        .filter((p) => slot.match.test(p.category))
        .flatMap((p) =>
          p.variants.map((v) => ({
            id: v.id,
            title: v.title || p.title,
            image: p.image,
            price: v.price,
            inStock: v.inStock,
            config: v.config ?? {},
            product: p,
            variant: v,
          }))
        );
    });
    return result;
  }, [items]);

  const chosen = Object.values(selections).filter(Boolean);
  const total = chosen.reduce((sum, o) => sum + o.price, 0);
  const canAddBundle = selections.gpu && selections.psu;

  // Click again to deselect; out-of-stock can't be picked
  const handleSelect = (slotKey, option) => {
    if (!option.inStock) return;
    setSelections((prev) => ({
      ...prev,
      [slotKey]: prev[slotKey]?.id === option.id ? null : option,
    }));
  };

  // GPU draw + 150W headroom for the rest of the system
  const compatibilityWarning = useMemo(() => {
    if (!selections.gpu || !selections.psu) return null;
    const gpuW = getGpuWattage(selections.gpu);
    const psuW = getPsuWattage(selections.psu);
    if (psuW && psuW < gpuW + 150) {
      return `Your GPU draws roughly ${gpuW}W under load — a ${psuW}W PSU may be too tight once the rest of the system is added. Consider at least ${gpuW + 150}W.`;
    }
    return null;
  }, [selections.gpu, selections.psu]);

  const handleAddBundle = () => {
    if (!canAddBundle) return;
    chosen.forEach((o) => add(toCartItem(o.product, o.variant)));
    showToast(`${chosen.length} item${chosen.length > 1 ? "s" : ""} added to your bag!`);
  };

  return (
    <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16 py-10 md:py-16">
      <div className="text-center mb-12">
        <span className="text-orange-600 font-black uppercase tracking-[0.3em] text-[10px] mb-2 block">
          Build Your Setup
        </span>
        <h1 className="text-3xl md:text-5xl font-black italic uppercase tracking-tighter text-gray-900">
          Build Your <span className="text-orange-600">Rig</span>
        </h1>
        <p className="text-gray-500 font-medium text-sm mt-3 max-w-lg mx-auto">
          Pick a graphics card, power supply, and monitor — we'll bundle them into your bag together.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Slot pickers */}
        <div className="lg:col-span-2 space-y-10">
          {SLOTS.map((slot) => {
            const options = optionsBySlot[slot.key] ?? [];
            return (
              <div key={slot.key}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 bg-orange-50 rounded-xl text-orange-600">
                    <slot.icon size={18} />
                  </div>
                  <h2 className="font-black text-sm uppercase tracking-widest text-gray-900">{slot.label}</h2>
                  <span
                    className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                      slot.required ? "text-red-500 bg-red-50" : "text-gray-400 bg-gray-50"
                    }`}
                  >
                    {slot.required ? "Required" : "Optional"}
                  </span>
                  {selections[slot.key] && (
                    <span className="ml-auto flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-green-600">
                      <Check size={12} /> Selected
                    </span>
                  )}
                </div>

                {isLoading && <p className="text-sm text-gray-400">Loading...</p>}
                {!isLoading && options.length === 0 && (
                  <p className="text-sm text-gray-400">No products available in this category yet.</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 3xl:grid-cols-3 gap-3">
                  {options.map((option) => {
                    const isSelected = selections[slot.key]?.id === option.id;
                    const isOut = !option.inStock;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={isOut}
                        onClick={() => handleSelect(slot.key, option)}
                        className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${
                          isOut
                            ? "opacity-50 cursor-not-allowed border-gray-100"
                            : isSelected
                            ? "border-orange-600 bg-orange-50 ring-2 ring-orange-600/20 shadow-md"
                            : "border-gray-100 hover:border-orange-200"
                        }`}
                      >
                        <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center shrink-0">
                          <img src={option.image} alt={option.title} className="w-10 h-10 object-contain mix-blend-multiply" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-gray-900 truncate">{option.title}</p>
                          <p className="text-sm font-black text-orange-600 italic">
                            {isOut ? "Out of stock" : formatCurrency(option.price)}
                          </p>
                        </div>
                        {isSelected && (
                          <div className="shrink-0 w-6 h-6 rounded-full bg-orange-600 flex items-center justify-center">
                            <Check size={14} strokeWidth={3} className="text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary: sticky below the Navbar */}
        <div className="bg-gray-900 text-white p-8 rounded-[2.5rem] lg:sticky lg:top-36 self-start shadow-2xl">
          <h3 className="text-lg font-black uppercase italic tracking-tighter mb-6 border-b border-white/10 pb-4 text-orange-500">
            Your Build
          </h3>

          {chosen.length === 0 ? (
            <p className="text-sm text-gray-400 mb-8">
              Nothing selected yet — pick a graphics card and power supply to get started.
            </p>
          ) : (
            <div className="space-y-3 mb-6">
              {chosen.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-400 truncate pr-2">{item.title}</span>
                  <span className="font-bold shrink-0">{formatCurrency(item.price)}</span>
                </div>
              ))}
            </div>
          )}

          {compatibilityWarning && (
            <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl mb-6">
              <AlertTriangle size={16} className="text-yellow-500 shrink-0 mt-0.5" />
              <p className="text-[11px] text-yellow-200 leading-relaxed">{compatibilityWarning}</p>
            </div>
          )}

          <div className="border-t border-white/10 pt-6 mb-6">
            <p className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em] mb-1">Bundle Total</p>
            <p className="text-3xl font-black tracking-tighter italic text-orange-500">{formatCurrency(total)}</p>
          </div>

          <Button
            variant="accent"
            fullWidth
            icon={ShoppingCart}
            iconPosition="left"
            disabled={!canAddBundle}
            onClick={handleAddBundle}
          >
            Add Bundle to Cart
          </Button>

          {!canAddBundle && (
            <p className="text-[10px] text-gray-500 text-center mt-3">
              Select a graphics card and power supply to continue.
            </p>
          )}
        </div>
      </div>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  );
};

export default BuildPC;