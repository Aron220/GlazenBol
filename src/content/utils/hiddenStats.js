import {
  MERKLOOS_HIDDEN_ATTR,
  SPONSORED_HIDDEN_ATTR,
  GENERAL_AD_HIDDEN_ATTR,
  VERKOOP_DOOR_BOL_HIDDEN_ATTR,
  GOEDE_KEUZE_HIDDEN_ATTR,
  SELLER_BLOCK_HIDDEN_ATTR,
  BRAND_BLOCK_HIDDEN_ATTR
} from "../filters/visibility.js";

/** Which hidden-marker belongs to which panel row. */
export const STAT_ATTRS = {
  "filter-merkloos": MERKLOOS_HIDDEN_ATTR,
  "filter-gesponsord": SPONSORED_HIDDEN_ATTR,
  "filter-general-ads": GENERAL_AD_HIDDEN_ATTR,
  "filter-goede-keuze": GOEDE_KEUZE_HIDDEN_ATTR,
  "filter-verkoop-door-bol": VERKOOP_DOOR_BOL_HIDDEN_ATTR,
  sellers: SELLER_BLOCK_HIDDEN_ATTR,
  brands: BRAND_BLOCK_HIDDEN_ATTR
};

const ALL_ATTRS = Object.values(STAT_ATTRS);
const ANY_SELECTOR = ALL_ATTRS.map((attr) => `[${attr}="true"]`).join(", ");

function collect() {
  const counts = {};
  const keys = Object.keys(STAT_ATTRS);
  keys.forEach((key) => {
    counts[key] = 0;
  });
  // Each hidden product counts once, for the first row (in panel order) that
  // hid it, so the rows add up to the total.
  const hidden = document.querySelectorAll(ANY_SELECTOR);
  hidden.forEach((el) => {
    const key = keys.find((k) => el.getAttribute(STAT_ATTRS[k]) === "true");
    if (key) counts[key] += 1;
  });
  return { counts, total: hidden.length };
}

/**
 * Calls `onChange({ counts, total })` whenever the number of products hidden
 * on this page changes. Only watches GlazenBol's own hide markers, so it is cheap.
 * @param {Function} onChange
 * @returns {Function} stop
 */
export function watchHiddenStats(onChange) {
  let timer = null;
  let last = "";

  const run = () => {
    timer = null;
    const stats = collect();
    const signature = JSON.stringify(stats);
    if (signature === last) return;
    last = signature;
    onChange(stats);
  };

  const schedule = () => {
    if (timer) return;
    timer = window.setTimeout(run, 150);
  };

  const observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ALL_ATTRS
  });
  schedule();

  return () => {
    observer.disconnect();
    if (timer) window.clearTimeout(timer);
  };
}
