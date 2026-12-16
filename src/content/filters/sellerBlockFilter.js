import { SELLER_BLOCK_HIDDEN_ATTR } from "./visibility.js";
import { normalizeText } from "../utils/textUtils.js";
import { createVisibilityHelpers } from "../utils/visibilityHelpers.js";
import { collectSellerEntries, isBolSeller } from "../utils/sellerDetection.js";
import { ensureBlockButtonStyles, ensureBlockButton, removeStaleBlockButtons, markListing } from "../utils/blockButtonStyles.js";
import { TIMING } from "../utils/timing.js";
import { createDebouncedScanner } from "../utils/scheduling.js";
import { watchDom } from "../utils/domWatcher.js";
import { isBolHomepage } from "../utils/pageDetection.js";

export function createSellerBlockFilter({ store }) {
  let blockedSellers = new Set();
  let unwatch = null;
  const { hide, show } = createVisibilityHelpers(SELLER_BLOCK_HIDDEN_ATTR);

  const handleBlockSeller = (sellerName) => {
    store.addSeller(sellerName);
  };

  const scan = () => {
    const keptButtons = new Set();
    const hiddenListings = new Set();

    if (!isBolHomepage()) {
      ensureBlockButtonStyles();
      collectSellerEntries().forEach(({ name, anchor }, listing) => {
        if (isBolSeller(name)) return;
        const isBlocked = blockedSellers.has(normalizeText(name));
        const button = ensureBlockButton({ anchor, kind: "seller", name, isBlocked, onBlock: handleBlockSeller });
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

    removeStaleBlockButtons("seller", keptButtons);
    document.querySelectorAll(`[${SELLER_BLOCK_HIDDEN_ATTR}="true"]`).forEach((listing) => {
      if (!hiddenListings.has(listing)) show(listing);
    });
  };

  const { schedule: scheduleScan, clear: clearScan } = createDebouncedScanner(scan, TIMING.FILTER_SCAN_DEBOUNCE);

  const observe = () => {
    if (!unwatch) unwatch = watchDom(scheduleScan);
    scheduleScan();
  };

  const unsubscribe = store.subscribe(({ normalized }) => {
    blockedSellers = normalized;
    scheduleScan();
  });

  const destroy = () => {
    if (unwatch) unwatch();
    unwatch = null;
    unsubscribe();
    clearScan();
    removeStaleBlockButtons("seller", new Set());
    document.querySelectorAll(`[${SELLER_BLOCK_HIDDEN_ATTR}="true"]`).forEach(show);
  };

  return { observe, destroy };
}
