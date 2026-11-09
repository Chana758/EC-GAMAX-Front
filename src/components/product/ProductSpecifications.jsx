import React from "react";

// Fallback only: used when a product has no `specs` of its own.
const CATEGORY_SPECS = {
  "Graphic Cards": [
    { key: "Interface", value: "PCIe 4.0" },
    { key: "Power Connector", value: "8-pin x 2" },
    { key: "Cooling", value: "Triple Fan" },
    { key: "Ports", value: "HDMI 2.1, DisplayPort 1.4a x3" },
  ],
  Laptop: [
    { key: "Processor", value: "Latest Gen CPU" },
    { key: "Display", value: "High Refresh Rate Panel" },
    { key: "Battery", value: "Up to 10 hours" },
    { key: "Weight", value: "~1.8 kg" },
  ],
  Monitors: [
    { key: "Panel Type", value: "IPS" },
    { key: "Response Time", value: "1ms" },
    { key: "Ports", value: "HDMI, DisplayPort, USB-C" },
    { key: "VESA Mount", value: "100 x 100mm" },
  ],
  "Power Supply": [
    { key: "Efficiency", value: "80+ Certified" },
    { key: "Modular", value: "Fully Modular" },
    { key: "Fan Size", value: "135mm" },
    { key: "Warranty", value: "10 Years" },
  ],
};

// Accepts specs as an object { Processor: "M3" } or an array [{ key, value }]
const normalizeSpecs = (specs) => {
  if (!specs) return [];
  if (Array.isArray(specs)) return specs;
  return Object.entries(specs).map(([key, value]) => ({ key, value }));
};

const ProductSpecifications = ({ category, specs }) => {
  // Product's own specs win; otherwise fall back to the category defaults
  const own = normalizeSpecs(specs);
  const list = own.length > 0 ? own : CATEGORY_SPECS[category] || [];

  if (list.length === 0) return null;

  return (
    <div className="border-t border-gray-100 pt-8 mt-8">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">
        Specifications
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
        {list.map((spec) => (
          <div key={spec.key} className="flex justify-between gap-4 border-b border-gray-50 pb-2">
            <span className="text-xs text-gray-400 font-medium">{spec.key}</span>
            <span className="text-xs text-gray-900 font-bold text-right">{spec.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductSpecifications;