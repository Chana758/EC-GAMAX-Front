// Helper: builds title -> "Model · config values"
// Config values already in the model name are skipped (no "M3 ... M3")
const item = (id, base, model, config, price, extra = {}) => {
  const resolve = (v) => (typeof v === "function" ? v(config) : v);

  return {
    id,
    title: `${model} · ${Object.values(config)
      .filter((v) => !model.includes(v))
      .join(" ")}`,
    model,
    config,
    price,
    category: base.category,
    description: extra.description ?? resolve(base.description),
    image: extra.image ?? base.image,
    inStock: extra.inStock ?? base.inStock ?? true,
    series: base.series,
    specs: { ...resolve(base.specs), ...extra.specs },

    // Used by BuildPC compatibility check
    ...(base.gpuWattage && { gpuWattage: base.gpuWattage }),
    ...(config.wattage && { wattage: parseInt(config.wattage, 10) }),
  };
};

//  Bases 
// GPUs (gpuWattage = typical board power)
const RTX4090 = {
  series: "RTX 40", category: "Graphic Cards", image: "/images/pic1.png", gpuWattage: 450,
  description: "Ultimate gaming and content creation GPU with 24GB GDDR6X memory, ray tracing, and DLSS 3.0 support",
  specs: { Interface: "PCIe 4.0 x16", "Power Connector": "16-pin 12VHPWR", Cooling: "Triple Fan", Ports: "HDMI 2.1, DisplayPort 1.4a x3" },
};
const RTX4070TI = {
  series: "RTX 40", category: "Graphic Cards", image: "/images/pic6.png", gpuWattage: 285,
  description: "High-performance GPU with 12GB GDDR6X memory, perfect for 1440p and 4K gaming",
  specs: { Interface: "PCIe 4.0 x16", "Power Connector": "16-pin 12VHPWR", Cooling: "Triple Fan", Ports: "HDMI 2.1, DisplayPort 1.4a x3" },
};
const RTX4060TI = {
  series: "RTX 40", category: "Graphic Cards", image: "/images/pic14.png", gpuWattage: 160,
  description: (c) => `Efficient mid-range GPU with ${c.vram} memory and DLSS 3.0 for smooth 1080p and 1440p gaming`,
  specs: { Interface: "PCIe 4.0 x8", "Power Connector": "8-pin x 1", Cooling: "Dual Fan", Ports: "HDMI 2.1, DisplayPort 1.4a x3" },
};
const RX7900 = {
  series: "RX 7000", category: "Graphic Cards", image: "/images/pic2.png", gpuWattage: 355,
  description: "High-performance GPU with 24GB GDDR6 memory, exceptional 4K gaming performance and ray tracing",
  specs: { Interface: "PCIe 4.0 x16", "Power Connector": "8-pin x 2", Cooling: "Triple Fan", Ports: "HDMI 2.1, DisplayPort 2.1 x2, USB-C" },
};
const RX7800 = {
  series: "RX 7000", category: "Graphic Cards", image: "/images/pic10.png", gpuWattage: 263,
  description: "Mid-range powerhouse GPU with 16GB GDDR6 memory, excellent for 1440p gaming",
  specs: { Interface: "PCIe 4.0 x16", "Power Connector": "8-pin x 2", Cooling: "Triple Fan", Ports: "HDMI 2.1, DisplayPort 2.1 x3" },
};
const ARC = {
  series: "Intel Arc", category: "Graphic Cards", image: "/images/pic18.png", gpuWattage: 225,
  description: (c) => `Competitive GPU with ${c.vram} GDDR6 memory, ray tracing, and excellent value for 1440p gaming`,
  specs: { Interface: "PCIe 4.0 x16", "Power Connector": "8-pin + 6-pin", Cooling: "Dual Fan", Ports: "HDMI 2.1, DisplayPort 2.0 x3" },
};

// Laptops
const XPS = {
  series: "Dell XPS", category: "Laptop", image: "/images/pic3.png",
  description: (c) => `Premium 15.6-inch laptop with Intel Core i7, ${c.ram} RAM, ${c.storage} SSD, and stunning OLED display`,
  specs: (c) => ({ Processor: "Intel Core i7", Memory: c.ram, Storage: `${c.storage} SSD`, Display: '15.6" 3.5K OLED', Battery: "Up to 13 hours", Weight: "1.86 kg" }),
};
const ROG = {
  series: "ASUS ROG Zephyrus", category: "Laptop", image: "/images/pic11.png",
  description: (c) => `Compact 14-inch gaming laptop with AMD Ryzen 9, NVIDIA RTX 4060, ${c.ram} RAM, ${c.storage} SSD, and long battery life`,
  specs: (c) => ({ Processor: "AMD Ryzen 9", Graphics: "NVIDIA RTX 4060", Memory: c.ram, Storage: `${c.storage} SSD`, Display: '14" 2.8K 120Hz OLED', Weight: "1.5 kg" }),
};
const THINKPAD = {
  series: "ThinkPad X1", category: "Laptop", image: "/images/pic15.png", inStock: false,
  description: (c) => `Premium business ultrabook with Intel Core i7, ${c.ram} RAM, ${c.storage} SSD, and legendary keyboard`,
  specs: (c) => ({ Processor: "Intel Core i7", Memory: c.ram, Storage: `${c.storage} SSD`, Display: '14" 2.8K OLED', Battery: "Up to 15 hours", Weight: "1.12 kg" }),
};
const SPECTRE = {
  series: "HP Spectre", category: "Laptop", image: "/images/pic19.png",
  description: (c) => `Premium 2-in-1 convertible laptop with Intel Core i7, ${c.ram} RAM, ${c.storage} SSD, OLED display, and stylus support`,
  specs: (c) => ({ Processor: "Intel Core i7", Memory: c.ram, Storage: `${c.storage} SSD`, Display: '14" 3K OLED Touch', Battery: "Up to 15 hours", Weight: "1.4 kg" }),
};

// MacBooks
// TODO: pic7.png is a MacBook Pro photo. Add a real Air photo
// (e.g. /public/images/pic7-air.png) and point AIR.image to it.
const AIR = {
  series: "MacBook", category: "Laptop", image: "/images/pic7.png",
  description: (c) => `Ultra-thin and light laptop with ${c.chip} chip, ${c.ram} unified memory, ${c.storage} SSD, and all-day battery life`,
  specs: (c) => ({ Processor: `Apple ${c.chip} (8-core CPU)`, Memory: c.ram, Storage: `${c.storage} SSD`, Display: '13.6" Liquid Retina', Battery: "Up to 18 hours", Weight: "1.24 kg" }),
};
const PRO14 = {
  series: "MacBook", category: "Laptop", image: "/images/pic7.png",
  description: (c) => `Compact powerhouse with ${c.chip} chip, ${c.ram} unified memory, ${c.storage} SSD, and stunning Liquid Retina XDR display`,
  specs: (c) => ({ Processor: `Apple ${c.chip}`, Memory: c.ram, Storage: `${c.storage} SSD`, Display: '14.2" Liquid Retina XDR', Battery: "Up to 17 hours", Weight: "1.55 kg" }),
};
const PRO16 = {
  series: "MacBook", category: "Laptop", image: "/images/pic7.png",
  description: (c) => `Powerful laptop with ${c.chip} chip, ${c.ram} unified memory, ${c.storage} SSD, and stunning Liquid Retina XDR display`,
  specs: (c) => ({ Processor: `Apple ${c.chip}`, Memory: c.ram, Storage: `${c.storage} SSD`, Display: '16.2" Liquid Retina XDR', Battery: "Up to 22 hours", Weight: "2.14 kg" }),
};

// Monitors
const LG = {
  series: "LG UltraGear", category: "Monitors", image: "/images/pic4.png",
  description: (c) => `27-inch 4K UHD gaming monitor with ${c.refresh} refresh rate, 1ms response time, and HDR support`,
  specs: (c) => ({ Size: '27"', Resolution: "3840 x 2160 (4K)", "Panel Type": "IPS", "Refresh Rate": c.refresh, "Response Time": "1ms", Ports: "HDMI 2.1, DisplayPort 1.4" }),
};
const ODYSSEY = {
  series: "Samsung Odyssey", category: "Monitors", image: "/images/pic8.png",
  description: (c) => `49-inch ultra-wide curved gaming monitor with 240Hz refresh rate and ${c.panel} technology`,
  specs: (c) => ({ Size: '49" Curved', Resolution: "5120 x 1440", "Panel Type": c.panel, "Refresh Rate": "240Hz", "Response Time": "1ms", Ports: "HDMI 2.1, DisplayPort 1.4" }),
};
const ULTRASHARP = {
  series: "Dell UltraSharp", category: "Monitors", image: "/images/pic12.png",
  description: (c) => `32-inch 4K IPS monitor with 99% sRGB color accuracy and ${c.ports} connectivity, perfect for content creation`,
  specs: (c) => ({ Size: '32"', Resolution: "3840 x 2160 (4K)", "Panel Type": "IPS", "Color Gamut": "99% sRGB", Connectivity: c.ports, "VESA Mount": "100 x 100mm" }),
};
const TUF = {
  series: "ASUS TUF", category: "Monitors", image: "/images/pic16.png",
  description: (c) => `27-inch QHD gaming monitor with ${c.refresh} refresh rate, 1ms response time, and adaptive sync`,
  specs: (c) => ({ Size: '27"', Resolution: "2560 x 1440 (QHD)", "Panel Type": "IPS", "Refresh Rate": c.refresh, "Response Time": "1ms", "Adaptive Sync": "G-SYNC Compatible" }),
};

// Power supplies
const CORSAIR = {
  series: "Corsair RM", category: "Power Supply", image: "/images/pic5.png",
  description: (c) => `${c.wattage} 80+ Gold certified fully modular power supply with silent operation and 10-year warranty`,
  specs: (c) => ({ Wattage: c.wattage, Efficiency: "80+ Gold", Modular: "Fully Modular", "Fan Size": "135mm", Warranty: "10 Years" }),
};
const EVGA = {
  series: "EVGA SuperNOVA", category: "Power Supply", image: "/images/pic9.png",
  description: (c) => `${c.wattage} 80+ Platinum certified fully modular PSU with excellent efficiency and reliability`,
  specs: (c) => ({ Wattage: c.wattage, Efficiency: "80+ Platinum", Modular: "Fully Modular", "Fan Size": "140mm", Warranty: "10 Years" }),
};
const SEASONIC = {
  series: "Seasonic FOCUS", category: "Power Supply", image: "/images/pic13.png",
  description: (c) => `${c.wattage} 80+ Gold certified fully modular PSU with quiet operation and 10-year warranty`,
  specs: (c) => ({ Wattage: c.wattage, Efficiency: "80+ Gold", Modular: "Fully Modular", "Fan Size": "120mm", Warranty: "10 Years" }),
};
const THERMALTAKE = {
  series: "Thermaltake Toughpower", category: "Power Supply", image: "/images/pic17.png",
  description: (c) => `${c.wattage} 80+ Gold certified fully modular power supply with hydraulic bearing fan for quiet operation`,
  specs: (c) => ({ Wattage: c.wattage, Efficiency: "80+ Gold", Modular: "Fully Modular", "Fan Size": "140mm", Warranty: "10 Years" }),
};

//  Products 
export const products = [
  // ===== Graphic Cards: RTX 40 =====
  item(1,  RTX4090,   "NVIDIA GeForce RTX 4090",    { vram: "24GB", edition: "Standard" }, 1599.99),
  item(28, RTX4090,   "NVIDIA GeForce RTX 4090",    { vram: "24GB", edition: "OC" },       1699.99),
  item(6,  RTX4070TI, "NVIDIA GeForce RTX 4070 Ti", { vram: "12GB", edition: "Standard" }, 799.99, { inStock: false }),
  item(31, RTX4070TI, "NVIDIA GeForce RTX 4070 Ti", { vram: "12GB", edition: "OC" },       849.99),
  item(14, RTX4060TI, "NVIDIA GeForce RTX 4060 Ti", { vram: "8GB" },  449.99),
  item(32, RTX4060TI, "NVIDIA GeForce RTX 4060 Ti", { vram: "16GB" }, 499.99),

  // ===== Graphic Cards: RX 7000 =====
  item(2,  RX7900, "AMD Radeon RX 7900 XTX", { vram: "24GB", edition: "Standard" }, 999.99),
  item(29, RX7900, "AMD Radeon RX 7900 XTX", { vram: "24GB", edition: "OC" },       1069.99),
  item(10, RX7800, "AMD Radeon RX 7800 XT",  { vram: "16GB", edition: "Standard" }, 549.99),
  item(30, RX7800, "AMD Radeon RX 7800 XT",  { vram: "16GB", edition: "OC" },       589.99),

  // ===== Graphic Cards: Intel Arc =====
  item(34, ARC, "Intel Arc A770", { vram: "8GB" },  299.99),
  item(18, ARC, "Intel Arc A770", { vram: "16GB" }, 349.99),

  // ===== Laptop: Dell XPS 15 =====
  item(3,  XPS, "Dell XPS 15", { ram: "16GB", storage: "512GB" }, 1899.99),
  item(35, XPS, "Dell XPS 15", { ram: "32GB", storage: "512GB" }, 2099.99),
  item(36, XPS, "Dell XPS 15", { ram: "32GB", storage: "1TB" },   2299.99),

  // ===== Laptop: ASUS ROG Zephyrus G14 =====
  item(11, ROG, "ASUS ROG Zephyrus G14", { ram: "16GB", storage: "512GB" }, 1649.99),
  item(37, ROG, "ASUS ROG Zephyrus G14", { ram: "32GB", storage: "1TB" },   1949.99),

  // ===== Laptop: ThinkPad X1 Carbon =====
  item(15, THINKPAD, "Lenovo ThinkPad X1 Carbon", { ram: "16GB", storage: "512GB" }, 1799.99),
  item(38, THINKPAD, "Lenovo ThinkPad X1 Carbon", { ram: "32GB", storage: "512GB" }, 1999.99, { inStock: true }),
  item(39, THINKPAD, "Lenovo ThinkPad X1 Carbon", { ram: "32GB", storage: "1TB" },   2199.99, { inStock: true }),

  // ===== Laptop: HP Spectre x360 14" =====
  item(19, SPECTRE, "HP Spectre x360 14\"", { ram: "16GB", storage: "512GB" }, 1499.99),
  item(40, SPECTRE, "HP Spectre x360 14\"", { ram: "16GB", storage: "1TB" },   1649.99),
  item(41, SPECTRE, "HP Spectre x360 14\"", { ram: "32GB", storage: "1TB" },   1849.99),

  // ===== Laptop: MacBook Air M3 =====
  item(21, AIR, "MacBook Air M3", { chip: "M3", ram: "16GB", storage: "256GB" }, 1299.99),
  item(23, AIR, "MacBook Air M3", { chip: "M3", ram: "16GB", storage: "512GB" }, 1499.99),
  item(24, AIR, "MacBook Air M3", { chip: "M3", ram: "24GB", storage: "512GB" }, 1699.99),

  // ===== Laptop: MacBook Pro 14" =====
  item(22, PRO14, "MacBook Pro 14\"", { chip: "M3 Pro", ram: "18GB", storage: "512GB" }, 1999.99),
  item(25, PRO14, "MacBook Pro 14\"", { chip: "M3 Pro", ram: "18GB", storage: "1TB" },   2199.99),
  item(26, PRO14, "MacBook Pro 14\"", { chip: "M3 Max", ram: "36GB", storage: "1TB" },   2999.99),

  // ===== Laptop: MacBook Pro 16" =====
  item(7,  PRO16, "MacBook Pro 16\"", { chip: "M3 Pro", ram: "18GB", storage: "512GB" }, 2499.99),
  item(27, PRO16, "MacBook Pro 16\"", { chip: "M3 Max", ram: "36GB", storage: "1TB" },   3499.99),

  // ===== Monitors =====
  item(4,  LG, "LG UltraGear 27\" 4K Monitor", { refresh: "144Hz" }, 699.99),
  item(42, LG, "LG UltraGear 27\" 4K Monitor", { refresh: "160Hz" }, 749.99),

  item(8,  ODYSSEY, "Samsung Odyssey G9 49\"", { panel: "QLED" }, 1399.99, { inStock: false }),
  item(43, ODYSSEY, "Samsung Odyssey G9 49\"", { panel: "OLED" }, 1599.99, { inStock: true }),

  item(12, ULTRASHARP, "Dell UltraSharp 32\" 4K", { ports: "USB-C" },       849.99),
  item(44, ULTRASHARP, "Dell UltraSharp 32\" 4K", { ports: "Thunderbolt" }, 999.99),

  item(16, TUF, "ASUS TUF Gaming 27\" 1440p", { refresh: "165Hz" }, 329.99),
  item(45, TUF, "ASUS TUF Gaming 27\" 1440p", { refresh: "180Hz" }, 359.99),

  // Single product (no config)
  {
    id: 20,
    title: "BenQ PD3220U 32\" 4K",
    price: 999.99,
    category: "Monitors",
    description: "32-inch 4K designer monitor with Thunderbolt 3, 95% P3 color gamut, and KVM switch",
    image: "/images/pic20.png",
    inStock: true,
    series: "BenQ PD",
    specs: {
      Size: '32"',
      Resolution: "3840 x 2160 (4K)",
      "Panel Type": "IPS",
      "Color Gamut": "95% P3",
      Connectivity: "Thunderbolt 3, HDMI, DisplayPort",
      "VESA Mount": "100 x 100mm",
    },
  },

  // ===== Power Supply =====
  item(46, CORSAIR, "Corsair RMx", { wattage: "750W" },  119.99),
  item(5,  CORSAIR, "Corsair RMx", { wattage: "850W" },  139.99),
  item(47, CORSAIR, "Corsair RMx", { wattage: "1000W" }, 189.99),

  item(48, EVGA, "EVGA SuperNOVA", { wattage: "850W" },  149.99),
  item(9,  EVGA, "EVGA SuperNOVA", { wattage: "1000W" }, 179.99),
  item(49, EVGA, "EVGA SuperNOVA", { wattage: "1300W" }, 229.99),

  item(13, SEASONIC, "Seasonic FOCUS GX", { wattage: "750W" },  119.99),
  item(50, SEASONIC, "Seasonic FOCUS GX", { wattage: "850W" },  139.99),
  item(51, SEASONIC, "Seasonic FOCUS GX", { wattage: "1000W" }, 169.99),

  item(52, THERMALTAKE, "Thermaltake Toughpower GF1", { wattage: "750W" },  109.99),
  item(17, THERMALTAKE, "Thermaltake Toughpower GF1", { wattage: "850W" },  129.99),
  item(53, THERMALTAKE, "Thermaltake Toughpower GF1", { wattage: "1000W" }, 159.99),
];