import { findListingRoot } from "./listingDetection.js";
import { PRODUCT_LINK_SELECTOR } from "./selectors.js";

/**
 * Reads the product table that src/page/productData.js publishes from bol's
 * own router data (search and category pages only): productId → { seller,
 * sellerId, brand }. sellerId "0" is bol itself.
 *
 * Every lookup returns null when the table has nothing certain to say, so
 * callers fall back to reading the page text.
 */

const ATTR = "data-glazenbol-products";
const EVENT = "glazenbol:products";
const BOL_SELLER_ID = "0";
const PRODUCT_ID_PATTERN = /\/p\/[^/?#]+\/(\d{6,})(?:[/?#]|$)/;
const SKIP_SELECTOR = "#bol-filter-root, header, nav, [role='navigation'], [role='dialog']";

const clash = (a, b) => a != null && b != null && a !== b;

let cachedRaw = null;
let cachedTable = {};

function readTable() {
  const raw = document.documentElement.getAttribute(ATTR);
  if (raw === cachedRaw) return cachedTable;
  cachedRaw = raw;
  try {
    cachedTable = raw ? JSON.parse(raw) || {} : {};
  } catch (_) {
    cachedTable = {};
  }
  return cachedTable;
}

/** Calls `callback` whenever bol's router data changes (navigation, filters, paging). */
export function onProductDataChange(callback) {
  document.addEventListener(EVENT, callback);
  return () => document.removeEventListener(EVENT, callback);
}

export function productIdFromHref(href) {
  const match = (href || "").match(PRODUCT_ID_PATTERN);
  return match ? match[1] : null;
}

/**
 * The facts for the one product a listing shows. Null when the table does not
 * know it, or when the listing holds several known products that disagree
 * (an ad carousel, not a single product card).
 * @param {Element} listing
 * @returns {{ id: string, seller: string|null, sellerId: string|null, brand: string|null, isBol: boolean }|null}
 */
export function getListingProduct(listing) {
  if (!listing) return null;
  const table = readTable();
  let found = null;
  for (const link of listing.querySelectorAll(PRODUCT_LINK_SELECTOR)) {
    const id = productIdFromHref(link.getAttribute("href"));
    const entry = id && table[id];
    if (!entry) continue;
    if (!found) {
      found = { id, ...entry };
    } else if (found.id !== id && (clash(found.sellerId, entry.sellerId) || clash(found.brand, entry.brand))) {
      return null;
    }
  }
  if (!found) return null;
  return { ...found, isBol: found.sellerId === BOL_SELLER_ID };
}

/**
 * Every product listing on the page the table knows, once each.
 * @returns {Map<Element, ReturnType<typeof getListingProduct>>}
 */
export function collectDataListings() {
  const byListing = new Map();
  const table = readTable();
  if (Object.keys(table).length === 0) return byListing;

  document.querySelectorAll(PRODUCT_LINK_SELECTOR).forEach((link) => {
    const id = productIdFromHref(link.getAttribute("href"));
    if (!id || !table[id] || link.closest(SKIP_SELECTOR)) return;
    const listing = findListingRoot(link);
    if (!listing || byListing.has(listing)) return;
    const product = getListingProduct(listing);
    if (product) byListing.set(listing, product);
  });
  return byListing;
}
