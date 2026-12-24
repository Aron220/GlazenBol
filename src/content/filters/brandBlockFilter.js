import { BRAND_BLOCK_HIDDEN_ATTR } from "./visibility.js";
import { findListingRoot } from "../utils/listingDetection.js";
import { normalizeText, getCleanText } from "../utils/textUtils.js";
import { createVisibilityHelpers } from "../utils/visibilityHelpers.js";
import { ensureBlockButtonStyles, ensureBlockButton, removeStaleBlockButtons, markListing, BLOCK_BUTTON_CLASS } from "../utils/blockButtonStyles.js";
import { TIMING } from "../utils/timing.js";
import { createDebouncedScanner } from "../utils/scheduling.js";
import { watchDom } from "../utils/domWatcher.js";
import { isBolHomepage } from "../utils/pageDetection.js";
import { BRAND_LINK_SELECTOR } from "../utils/selectors.js";
import { collectDataListings } from "../utils/productData.js";

// Brand links in the menu, header and filters are not product listings.
const SKIP_SELECTOR = "#bol-filter-root, header, nav, [role='navigation'], [role='dialog']";

export function createBrandBlockFilter({ store }) {
  let blockedBrands = new Set();
  let unwatch = null;
  const { hide, show } = createVisibilityHelpers(BRAND_BLOCK_HIDDEN_ATTR);

  const handleBlockBrand = (brandName) => {
    store.addBrand(brandName);
  };

  const scan = () => {
    const keptButtons = new Set();
    const hiddenListings = new Set();
    const main = document.querySelector("main") || document.body;

    if (!isBolHomepage()) {
      ensureBlockButtonStyles();
      main.querySelectorAll(BRAND_LINK_SELECTOR).forEach((brandLink) => {
        if (brandLink.closest(SKIP_SELECTOR)) return;
        const brandText = getCleanText(brandLink, BLOCK_BUTTON_CLASS).replace(/\s+/g, " ").trim();
        if (!brandText) return;

        const listing = findListingRoot(brandLink);
        if (!listing) return;

        const isBlocked = blockedBrands.has(normalizeText(brandText));
        const button = ensureBlockButton({ anchor: brandLink, kind: "brand", name: brandText, isBlocked, onBlock: handleBlockBrand });
        if (button) {
          keptButtons.add(button);
          markListing(listing);
        }

        if (isBlocked) {
          hiddenListings.add(listing);
          hide(listing);
        }
      });
    }

    // Listings bol shows without a brand link: the brand is still in its data.
    if (!isBolHomepage() && blockedBrands.size > 0) {
      collectDataListings().forEach((product, listing) => {
        if (hiddenListings.has(listing) || !product.brand) return;
        if (!blockedBrands.has(normalizeText(product.brand))) return;
        hiddenListings.add(listing);
        hide(listing);
      });
    }

    removeStaleBlockButtons("brand", keptButtons);
    document.querySelectorAll(`[${BRAND_BLOCK_HIDDEN_ATTR}="true"]`).forEach((listing) => {
      if (!hiddenListings.has(listing)) show(listing);
    });
  };

  const { schedule: scheduleScan, clear: clearScan } = createDebouncedScanner(scan, TIMING.FILTER_SCAN_DEBOUNCE);

  const observe = () => {
    if (!unwatch) unwatch = watchDom(scheduleScan);
    scheduleScan();
  };

  const unsubscribe = store.subscribe(({ normalized }) => {
    blockedBrands = normalized;
    scheduleScan();
  });

  const destroy = () => {
    if (unwatch) unwatch();
    unwatch = null;
    unsubscribe();
    clearScan();
    removeStaleBlockButtons("brand", new Set());
    document.querySelectorAll(`[${BRAND_BLOCK_HIDDEN_ATTR}="true"]`).forEach(show);
  };

  return { observe, destroy };
}
