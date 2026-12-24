import { getCleanText } from "./textUtils.js";
import { BLOCK_BUTTON_CLASS } from "./blockButtonStyles.js";
import { findListingRoot } from "./listingDetection.js";
import { getListingProduct, collectDataListings } from "./productData.js";

const SELLER_LABEL_PATTERN = /^verkoop door\s*(.*)$/i;
const SELLER_BOL_PATTERN = /^bol(?:\.com)?$/i;
const RATING_SUFFIX_PATTERN = /\s*beoordeeld met\b.*$/i;
const SKIP_SELECTOR = "#bol-filter-root, header, nav, [role='navigation']";

/**
 * Checks if a seller name is bol itself.
 * @param {string} text
 * @returns {boolean}
 */
export function isBolSeller(text) {
  return SELLER_BOL_PATTERN.test(cleanSellerName(text));
}

/**
 * Turns raw label text into a clean seller name.
 * bol renders the name twice (screen-reader text + visible text) and on product
 * pages adds the rating, so "Verkoop door Shop beoordeeld met een 8,8 uit 10Shop"
 * becomes "Shop".
 * @param {string} raw
 * @returns {string}
 */
export function cleanSellerName(raw) {
  let text = (raw || "").replace(/\s+/g, " ").trim();
  text = text.replace(/^verkoop door\s*/i, "");
  text = text.replace(RATING_SUFFIX_PATTERN, "").trim();
  if (text.length % 2 === 0) {
    const half = text.length / 2;
    if (text.slice(0, half) === text.slice(half)) text = text.slice(0, half);
  }
  return text.trim();
}

function getSellerFromSiblings(labelEl) {
  const parent = labelEl.parentElement;
  if (!parent) return "";
  const children = Array.from(parent.children);
  for (let i = children.indexOf(labelEl) + 1; i < children.length; i += 1) {
    const text = getCleanText(children[i], BLOCK_BUTTON_CLASS).trim();
    if (text) return text;
  }
  return "";
}

/**
 * Finds the seller of every product on the page.
 *
 * Returns one entry per listing. The name comes from bol's own product data
 * when it is available (search and category pages, see productData.js);
 * otherwise from the page text, where the most reliable form wins:
 * aria-label, then "Verkoop door <naam>" text, then the bare "Verkoop door"
 * label with the name next to it.
 *
 * `anchor` is where a block button goes. It is null for a listing whose
 * seller is only known from the data because bol shows no seller text on it.
 *
 * @returns {Map<Element, { name: string, anchor: Element|null, isBol: boolean }>} listing → seller
 */
export function collectSellerEntries() {
  const byListing = new Map();

  const consider = (el, rawName, score) => {
    const name = cleanSellerName(rawName);
    if (!name) return;
    const listing = findListingRoot(el);
    if (!listing) return;
    const previous = byListing.get(listing);
    if (previous && previous.score >= score) return;
    // Put the button after bol's own seller button, never inside it.
    const anchor = el.closest("button") || el;
    const product = getListingProduct(listing);
    if (product && product.seller) {
      byListing.set(listing, { name: product.seller, anchor, score, isBol: product.isBol });
    } else {
      byListing.set(listing, { name, anchor, score, isBol: isBolSeller(name) });
    }
  };

  document.querySelectorAll("[aria-label]").forEach((el) => {
    if (el.closest(SKIP_SELECTOR)) return;
    const match = (el.getAttribute("aria-label") || "").trim().match(SELLER_LABEL_PATTERN);
    if (match && match[1].trim()) consider(el, match[1], 3);
  });

  document.querySelectorAll("span, div, p, a").forEach((el) => {
    if (el.children.length > 0) return;
    const text = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (!text || text.length > 150) return;
    const match = text.match(SELLER_LABEL_PATTERN);
    if (!match || el.closest(SKIP_SELECTOR)) return;
    if (match[1].trim()) {
      consider(el, match[1], 2);
    } else {
      consider(el, getSellerFromSiblings(el), 1);
    }
  });

  collectDataListings().forEach((product, listing) => {
    if (byListing.has(listing) || !product.seller) return;
    byListing.set(listing, { name: product.seller, anchor: null, score: 0, isBol: product.isBol });
  });

  return byListing;
}

export { SELLER_LABEL_PATTERN };
