// Shown when the API has no banners (or cannot be reached), so the home page is never empty.
// Same slides as the backend's BannerSeeder; the pictures are in public/images/banners.
const slide = (name, fields) => ({
  id: `default-${name}`,
  image: `/images/banners/${name}.jpg`,
  mobile_image: `/images/banners/${name}-mobile.jpg`,
  ...fields,
});

const DEFAULT_BANNERS = [
  slide("graphics-cards", {
    badge: "New arrival",
    title: "Next-gen *graphics*",
    subtitle: "GeForce RTX and Radeon cards with official warranty.",
    button_text: "Shop graphics cards",
    link: "/category/graphic-cards",
  }),
  slide("gaming-laptops", {
    badge: "Laptops",
    title: "Work hard, *play* harder",
    subtitle: "Thin gaming laptops and MacBooks, ready to use.",
    button_text: "See laptops",
    link: "/search?q=laptop",
  }),
  slide("gaming-monitors", {
    badge: "180Hz and up",
    title: "Every frame, *sharper*",
    subtitle: "Fast IPS and ultrawide monitors for games and work.",
    button_text: "Shop monitors",
    link: "/search?q=monitor",
  }),
  slide("build-your-pc", {
    badge: "Build PC",
    title: "Build your *dream* PC",
    subtitle: "Pick one part for each slot and add the whole build to your cart.",
    button_text: "Start building",
    link: "/build-pc",
  }),
];

export default DEFAULT_BANNERS;
