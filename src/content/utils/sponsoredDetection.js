import { findListingRoot, PRODUCT_LINK_SELECTOR } from "./listingDetection.js";
import { normalizeText } from "./textUtils.js";

const SPONSORED_ICON_SELECTOR = 'svg[data-testid="advertisement-disclaimer-icon"]';
const SPONSORED_KEYWORDS = ["gesponsord", "sponsored", "sponsorisé"];
const PDP_SPONSORED_ITEM_SELECTOR = ".js_sponsored-products_item";
const PDP_SPONSORED_LABEL_SELECTOR = ".dsa__label__text, button.dsa__label";

// A grid item with this many different products is an ad block (carousel), not one product.
const AD_BLOCK_MIN_PRODUCTS = 3;
// Never hide something this big: it is a page section, not an ad.
const MAX_PRODUCTS_IN_TARGET = 30;

function hasSponsoredText(el) {
  const text = normalizeText(el && el.textContent);
  return SPONSORED_KEYWORDS.some((kw) => text.includes(kw));
}

function productIdsIn(el) {
  const ids = new Set();
  el.querySelectorAll(PRODUCT_LINK_SELECTOR).forEach((link) => {
    const match = (link.getAttribute("href") || "").match(/\/(\d{6,})(?:\/|$|\?)/);
    if (match) ids.add(match[1]);
  });
  return ids;
}

/**
 * Walks up from `el` to the item of the surrounding results grid: the first
 * ancestor whose parent has at least 4 children that contain products.
 */
function findGridItem(el) {
  let node = el;
  while (node && node.parentElement && node !== document.body) {
    const parent = node.parentElement;
    let count = 0;
    for (const child of parent.children) {
      if (child.querySelector(PRODUCT_LINK_SELECTOR)) {
        count += 1;
        if (count >= 4) return node;
      }
    }
    node = parent;
  }
  return null;
}

/**
 * Finds sponsored content on the page, split in single sponsored products
 * and ad blocks (sponsored carousels/banners between the results).
 * @returns {{ products: Set<Element>, blocks: Set<Element> }}
 */
export function findSponsoredTargets() {
  const products = new Set();
  const blocks = new Set();

  document.querySelectorAll(SPONSORED_ICON_SELECTOR).forEach((icon) => {
    if (icon.closest("#bol-filter-root")) return;
    const label = icon.closest("button") || icon.parentElement;
    if (!label || !hasSponsoredText(label)) return;

    const gridItem = findGridItem(icon);
    if (gridItem) {
      const ids = productIdsIn(gridItem);
      if (ids.size > MAX_PRODUCTS_IN_TARGET) return;
      if (ids.size >= AD_BLOCK_MIN_PRODUCTS) {
        blocks.add(gridItem);
      } else {
        products.add(gridItem);
      }
      return;
    }

    const listing = findListingRoot(icon);
    if (listing && productIdsIn(listing).size <= MAX_PRODUCTS_IN_TARGET) {
      products.add(listing);
    }
  });

  // Older product page markup.
  document.querySelectorAll(PDP_SPONSORED_ITEM_SELECTOR).forEach((item) => {
    const listing = item.matches("li, article, [role='listitem']") ? item : findListingRoot(item);
    if (listing) products.add(listing);
  });
  document.querySelectorAll(PDP_SPONSORED_LABEL_SELECTOR).forEach((label) => {
    if (!hasSponsoredText(label)) return;
    const listing = findListingRoot(label);
    if (listing) products.add(listing);
  });

  return { products, blocks };
}
