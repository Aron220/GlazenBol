import { createElement } from "../utils/dom.js";

/**
 * The collapsed state: a 48px round bubble with the logo, and a small count of
 * the products GlazenBol removed on this page.
 */
export function createFloatingButton({ onExpand, label = "GlazenBol" }) {
  const button = createElement("button", {
    className: "bf-bubble",
    attrs: { type: "button", "aria-label": `${label} openen` }
  });
  const logo = createElement("img", {
    className: "bf-bubble__logo",
    attrs: { src: chrome.runtime.getURL("images/icon-96.png"), alt: "" }
  });
  const chip = createElement("span", { className: "bf-bubble__chip", attrs: { "aria-hidden": "true" } });
  button.append(logo, chip);
  button.addEventListener("click", () => onExpand());

  const setVisible = (isVisible) => {
    button.classList.toggle("bf-bubble--visible", isVisible);
    button.setAttribute("aria-hidden", String(!isVisible));
    button.tabIndex = isVisible ? 0 : -1;
  };

  const setCount = (count) => {
    const n = Number(count) || 0;
    chip.textContent = n > 99 ? "99+" : String(n);
    chip.hidden = n === 0;
    button.setAttribute(
      "aria-label",
      n > 0 ? `${label} openen, ${n} ${n === 1 ? "product" : "producten"} weggehaald` : `${label} openen`
    );
  };
  setCount(0);

  return { element: button, setVisible, setCount, setDarkMode: () => {} };
}
