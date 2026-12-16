import { GOEDE_KEUZE_HIDDEN_ATTR } from "./visibility.js";
import { findListingRoot, PRODUCT_LINK_SELECTOR } from "../utils/listingDetection.js";
import { normalizeText } from "../utils/textUtils.js";
import { createVisibilityHelpers } from "../utils/visibilityHelpers.js";
import { TIMING } from "../utils/timing.js";
import { createDebouncedScanner } from "../utils/scheduling.js";
import { watchDom } from "../utils/domWatcher.js";

const GOOD_CHOICE_PATTERN = /^(goede|duurzame) keuze$/;
const LABEL_ATTRS = ["aria-label", "alt", "title"];

function isGoodChoiceLabel(text) {
  return GOOD_CHOICE_PATTERN.test(normalizeText(text).replace(/\s+/g, " "));
}

function collectListings() {
  const listings = new Set();
  const main = document.querySelector("main") || document.body;
  main.querySelectorAll(PRODUCT_LINK_SELECTOR).forEach((link) => {
    const listing = findListingRoot(link);
    if (listing) listings.add(listing);
  });
  return listings;
}

function listingHasGoodChoice(listing) {
  for (const el of listing.querySelectorAll("span, div, p")) {
    if (el.children.length === 0 && isGoodChoiceLabel(el.textContent)) return true;
  }
  for (const el of listing.querySelectorAll("[aria-label], img[alt], [title]")) {
    if (LABEL_ATTRS.some((attr) => isGoodChoiceLabel(el.getAttribute(attr)))) return true;
  }
  return false;
}

export function createGoedeKeuzeFilter() {
  let enabled = true;
  let unwatch = null;
  const { hide, show } = createVisibilityHelpers(GOEDE_KEUZE_HIDDEN_ATTR);

  const scan = () => {
    const listings = enabled ? collectListings() : new Set();
    const goodListings = new Set();
    listings.forEach((listing) => {
      if (listingHasGoodChoice(listing)) goodListings.add(listing);
    });

    // bol does not show the label on every page. If no product here has it,
    // hiding everything would only leave an empty page, so hide nothing.
    const toHide = new Set();
    if (goodListings.size > 0) {
      listings.forEach((listing) => {
        if (!goodListings.has(listing)) toHide.add(listing);
      });
    }
    toHide.forEach(hide);

    document.querySelectorAll(`[${GOEDE_KEUZE_HIDDEN_ATTR}="true"]`).forEach((listing) => {
      if (!toHide.has(listing)) show(listing);
    });
  };

  const { schedule: scheduleScan, clear: clearScan } = createDebouncedScanner(scan, TIMING.FILTER_SCAN_DEBOUNCE_SLOW);

  const observe = () => {
    if (!unwatch) unwatch = watchDom(scheduleScan);
    scheduleScan();
  };

  const setEnabled = (next) => {
    enabled = Boolean(next);
    scheduleScan();
  };

  const destroy = () => {
    if (unwatch) unwatch();
    unwatch = null;
    clearScan();
    document.querySelectorAll(`[${GOEDE_KEUZE_HIDDEN_ATTR}="true"]`).forEach(show);
  };

  return { observe, setEnabled, destroy };
}
