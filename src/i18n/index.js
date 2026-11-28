import KM, { KM_PATTERNS } from "./km";

// Shop language: English (default) or Khmer. Saved in this browser.
// Khmer works by translating the text on the page (see km.js), so components keep their English
// text and need no changes; text without a translation stays English. Admin pages stay English.
const KEY = "lang";

export const getLang = () => {
  try {
    return localStorage.getItem(KEY) === "km" ? "km" : "en";
  } catch {
    return "en";
  }
};

// Reload so every page starts clean in the new language
export const setLang = (lang) => {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // storage blocked: nothing to remember
  }
  window.location.reload();
};

const ATTRS = ["placeholder", "title", "aria-label"];
const SKIP = "script,style,textarea,code,pre,[data-no-translate]";

const translate = (text) => {
  const key = text.replace(/\s+/g, " ").trim();
  if (!key) return null;
  let out = KM[key];
  if (out === undefined) {
    const rule = KM_PATTERNS.find(([re]) => re.test(key));
    if (!rule) return null;
    out = key.replace(rule[0], rule[1]);
  }
  // keep the spaces around the text (they separate it from numbers and links)
  const lead = text.match(/^\s*/)[0];
  const trail = text.match(/\s*$/)[0];
  return lead + out + trail;
};

const isAdmin = () => window.location.pathname.startsWith("/admin");

const translateText = (node) => {
  const parent = node.parentElement;
  if (!parent || parent.closest(SKIP)) return;
  const next = translate(node.nodeValue);
  if (next !== null && next !== node.nodeValue) node.nodeValue = next;
};

const translateElement = (el) => {
  if (el.closest(SKIP)) return;
  for (const name of ATTRS) {
    const value = el.getAttribute(name);
    if (!value) continue;
    const next = translate(value);
    if (next !== null && next !== value) el.setAttribute(name, next);
  }
};

const translateTree = (root) => {
  if (isAdmin()) return;
  if (root.nodeType === Node.TEXT_NODE) return translateText(root);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  translateElement(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) translateText(n);
    else translateElement(n);
  }
};

// Call once before React renders. Translated text is no longer in the list, so the
// observer does not loop on its own changes.
export function startTranslation() {
  if (getLang() !== "km") return;
  document.documentElement.lang = "km";
  const root = document.body;
  translateTree(root);
  new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "characterData") translateTree(m.target);
      else if (m.type === "attributes") translateTree(m.target);
      else m.addedNodes.forEach(translateTree);
    }
  }).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  // Going from the admin back to the shop: translate what is on screen
  window.addEventListener("popstate", () => setTimeout(() => translateTree(root), 0));
}
