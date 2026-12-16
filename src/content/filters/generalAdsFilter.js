import { GENERAL_AD_HIDDEN_ATTR } from "./visibility.js";
import { createVisibilityHelpers } from "../utils/visibilityHelpers.js";
import { TIMING } from "../utils/timing.js";
import { createDebouncedScanner } from "../utils/scheduling.js";
import { watchDom } from "../utils/domWatcher.js";
import { findSponsoredTargets } from "../utils/sponsoredDetection.js";

export function createGeneralAdsFilter() {
  let enabled = true;
  let unwatch = null;
  const { hide, show } = createVisibilityHelpers(GENERAL_AD_HIDDEN_ATTR);

  const scan = () => {
    const { blocks } = enabled ? findSponsoredTargets() : { blocks: new Set() };
    blocks.forEach(hide);

    document.querySelectorAll(`[${GENERAL_AD_HIDDEN_ATTR}="true"]`).forEach((block) => {
      if (!blocks.has(block)) show(block);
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
    document.querySelectorAll(`[${GENERAL_AD_HIDDEN_ATTR}="true"]`).forEach(show);
  };

  return { observe, setEnabled, destroy };
}
