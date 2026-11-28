import { useEffect } from "react";

const SITE = "GAMMAX";
export const DEFAULT_DESCRIPTION =
  "GAMMAX: gaming PCs, graphics cards, laptops, monitors and accessories in Cambodia. Delivery to all 25 provinces, pay by KHQR or cash on delivery.";

const setDescription = (text) => {
  let tag = document.querySelector('meta[name="description"]');
  if (!tag) {
    tag = document.createElement("meta");
    tag.name = "description";
    document.head.appendChild(tag);
  }
  tag.content = text;
};

// Browser tab title ("Title | GAMMAX") and the page description (search engines read them)
export const setPageMeta = (title, description) => {
  document.title = title.includes(SITE) ? title : `${title} | ${SITE}`;
  setDescription(description || DEFAULT_DESCRIPTION);
};

// For pages that know their own title (product, category)
const usePageMeta = (title, description) => {
  useEffect(() => {
    if (title) setPageMeta(title, description ? description.slice(0, 160) : null);
  }, [title, description]);
};

export default usePageMeta;
