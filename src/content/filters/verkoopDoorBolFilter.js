import { VERKOOP_DOOR_BOL_HIDDEN_ATTR } from "./visibility.js";
import { createVisibilityHelpers } from "../utils/visibilityHelpers.js";
import { collectSellerEntries, isBolSeller } from "../utils/sellerDetection.js";
import { TIMING } from "../utils/timing.js";
import { createDebouncedScanner } from "../utils/scheduling.js";
import { watchDom } from "../utils/domWatcher.js";

export function createVerkoopDoorBolFilter() {
  let enabled = true;
  let unwatch = null;
  const { hide, show } = createVisibilityHelpers(VERKOOP_DOOR_BOL_HIDDEN_ATTR);

  const scan = () => {
    const hiddenListings = new Set();

    if (enabled) {
      collectSellerEntries().forEach(({ name }, listing) => {
        if (isBolSeller(name)) return;
        hiddenListings.add(listing);
        hide(listing);
      });
    }

    document.querySelectorAll(`[${VERKOOP_DOOR_BOL_HIDDEN_ATTR}="true"]`).forEach((listing) => {
      if (!hiddenListings.has(listing)) show(listing);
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
    document.querySelectorAll(`[${VERKOOP_DOOR_BOL_HIDDEN_ATTR}="true"]`).forEach(show);
  };

  return { observe, setEnabled, destroy };
}
