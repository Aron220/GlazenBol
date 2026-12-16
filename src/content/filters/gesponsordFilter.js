import { SPONSORED_HIDDEN_ATTR } from "./visibility.js";
import { createVisibilityHelpers } from "../utils/visibilityHelpers.js";
import { TIMING } from "../utils/timing.js";
import { createDebouncedScanner } from "../utils/scheduling.js";
import { watchDom } from "../utils/domWatcher.js";
import { findSponsoredTargets } from "../utils/sponsoredDetection.js";

export function createGesponsordFilter() {
  let enabled = true;
  let unwatch = null;
  const { hide, show } = createVisibilityHelpers(SPONSORED_HIDDEN_ATTR);

  const scan = () => {
    const { products } = enabled ? findSponsoredTargets() : { products: new Set() };
    products.forEach(hide);

    document.querySelectorAll(`[${SPONSORED_HIDDEN_ATTR}="true"]`).forEach((listing) => {
      if (!products.has(listing)) show(listing);
    });
  };

  const { schedule: scheduleScan, clear: clearScan } = createDebouncedScanner(scan, TIMING.FILTER_SCAN_DEBOUNCE);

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
    document.querySelectorAll(`[${SPONSORED_HIDDEN_ATTR}="true"]`).forEach(show);
  };

  return { observe, setEnabled, destroy };
}
