/**
 * Shared styles and class names for block buttons.
 * Used by sellerBlockFilter and brandBlockFilter to ensure consistent styling.
 */

export const BLOCK_BUTTON_CLASS = "bf-block-btn";
/** Marks a product listing that carries block buttons, for the hover reveal. */
export const LISTING_ATTR = "data-bf-listing";

/** Marks `listing` so its block buttons show on hover. Writes only once. */
export function markListing(listing) {
  if (listing && !listing.hasAttribute(LISTING_ATTR)) listing.setAttribute(LISTING_ATTR, "");
}
const STYLE_ID = "bf-block-btn-style";

/**
 * Injects the CSS styles for block buttons if they don't already exist.
 * This ensures the buttons look consistent across different types of blocking (seller vs brand).
 */
export function ensureBlockButtonStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
    /* GlazenBol block buttons: quiet text pills, shown on the product under the
       pointer or in focus. Touch screens have no hover, so there they stay. */
    .${BLOCK_BUTTON_CLASS} {
      margin-left: 6px;
      padding: 1px 8px;
      border-radius: 999px;
      border: 1px solid #c9d6ce;
      background: #ffffff;
      color: #1f6b47;
      font: 600 11px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      vertical-align: middle;
      cursor: pointer;
      opacity: 0;
      transition: opacity 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
    }
    [${LISTING_ATTR}]:hover .${BLOCK_BUTTON_CLASS},
    .${BLOCK_BUTTON_CLASS}:focus-visible,
    .${BLOCK_BUTTON_CLASS}[disabled] {
      opacity: 1;
    }
    @media (hover: none) {
      .${BLOCK_BUTTON_CLASS} { opacity: 1; }
    }
    .${BLOCK_BUTTON_CLASS}:hover {
      background: #e8efe9;
      border-color: #1f6b47;
    }
    .${BLOCK_BUTTON_CLASS}:focus-visible {
      outline: 2px solid #2f8a5f;
      outline-offset: 2px;
    }
    .${BLOCK_BUTTON_CLASS}[disabled] {
      border-color: transparent;
      background: #e8efe9;
      color: #4a5550;
      cursor: default;
    }
    html.bf-dark-mode .${BLOCK_BUTTON_CLASS} {
      border-color: #33433b;
      background: #161c19;
      color: #7fd3a8;
    }
    html.bf-dark-mode .${BLOCK_BUTTON_CLASS}:hover {
      background: #1d2b24;
      border-color: #5cc08f;
    }
    html.bf-dark-mode .${BLOCK_BUTTON_CLASS}[disabled] {
      background: #1d2b24;
      border-color: transparent;
      color: #8e9993;
    }
  `;
    document.head.appendChild(style);
}

/**
 * Places one block button right after `anchor` and keeps it in sync.
 * Only writes to the DOM when something changed, so a rescan does not
 * cause new page mutations.
 *
 * @param {Object} options
 * @param {Element} options.anchor - Element the button goes after
 * @param {string} options.kind - "seller" or "brand"
 * @param {string} options.name - Seller or brand name
 * @param {boolean} options.isBlocked - Whether the name is blocked already
 * @param {Function} options.onBlock - Called with the name on click
 * @returns {HTMLButtonElement|null}
 */
export function ensureBlockButton({ anchor, kind, name, isBlocked, onBlock }) {
  if (!anchor || !anchor.parentElement) return null;
  const dataAttr = `data-bf-${kind}-name`;

  let button = anchor.nextElementSibling;
  if (!button || !button.classList.contains(BLOCK_BUTTON_CLASS) || !button.hasAttribute(dataAttr)) {
    button = document.createElement("button");
    button.type = "button";
    button.className = BLOCK_BUTTON_CLASS;
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const value = button.getAttribute(dataAttr) || "";
      if (value) onBlock(value);
    });
    anchor.insertAdjacentElement("afterend", button);
  }

  const label = isBlocked ? "Geblokkeerd" : "Blokkeer";
  const title = isBlocked
    ? `${name} is geblokkeerd`
    : `Verberg alle producten van ${kind === "seller" ? "verkoper" : "merk"} ${name}`;
  if (button.textContent !== label) button.textContent = label;
  if (button.disabled !== Boolean(isBlocked)) button.disabled = Boolean(isBlocked);
  if (button.getAttribute(dataAttr) !== name) button.setAttribute(dataAttr, name);
  if (button.title !== title) button.title = title;
  return button;
}

/**
 * Removes block buttons of `kind` that were not kept in the last scan.
 * @param {string} kind - "seller" or "brand"
 * @param {Set<Element>} keep - Buttons that are still in use
 */
export function removeStaleBlockButtons(kind, keep) {
  document.querySelectorAll(`.${BLOCK_BUTTON_CLASS}[data-bf-${kind}-name]`).forEach((button) => {
    if (!keep.has(button)) button.remove();
  });
}
