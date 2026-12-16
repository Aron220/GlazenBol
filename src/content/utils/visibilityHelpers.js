import { markHidden, unmarkHidden } from "../filters/visibility.js";

/**
 * Creates hide/show helper functions for a specific visibility marker attribute.
 * This factory eliminates duplicate hide/show functions across all filter modules.
 * 
 * @param {string} markerAttr - The data attribute to use for marking hidden elements
 * @returns {Object} Object with hide() and show() methods
 */
const MAX_PRODUCTS_IN_LISTING = 15;

function countProductIds(el) {
    const ids = new Set();
    el.querySelectorAll('a[href*="/p/"]').forEach((link) => {
        const match = (link.getAttribute("href") || "").match(/\/p\/[^/]+\/(\d{6,})/);
        ids.add(match ? match[1] : link.getAttribute("href"));
    });
    return ids.size;
}

/**
 * Never hide the page itself, the main content, a whole section with many
 * products, or the product a product page is about. The product page title
 * (h1) marks that product: its block and the blocks next to it (images,
 * options, price, seller) stay visible.
 */
function isSafeToHide(el) {
    if (!el || el === document.body || el === document.documentElement) return false;
    if (el.matches("main") || el.querySelector("main, h1")) return false;
    if (el.parentElement && el.parentElement.querySelector("h1")) return false;
    if (countProductIds(el) > MAX_PRODUCTS_IN_LISTING) return false;
    return true;
}

export function createVisibilityHelpers(markerAttr) {
    return {
        /**
         * Hides a listing element by marking it with the visibility attribute.
         * Skips document.body and document.documentElement for safety.
         * 
         * @param {Element} listingEl - The listing element to hide
         */
        hide(listingEl) {
            if (!isSafeToHide(listingEl)) return;
            markHidden(listingEl, markerAttr);
        },

        /**
         * Shows a listing element by removing the visibility attribute.
         * Skips document.body and document.documentElement for safety.
         * 
         * @param {Element} listingEl - The listing element to show
         */
        show(listingEl) {
            if (listingEl === document.body || listingEl === document.documentElement) return;
            unmarkHidden(listingEl, markerAttr);
        }
    };
}
