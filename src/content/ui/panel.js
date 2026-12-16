import { createElement } from "../utils/dom.js";
import { EXTENSION_NAME } from "../../shared/constants.js";
import { icon } from "./icons.js";

const LOGO_URL = () => chrome.runtime.getURL("images/icon-96.png");
const GITHUB_URL = "https://github.com/Aron220/GlazenBol/issues";
const EMAIL = "glazenbol45@gmail.com";
const DONATE_URL = "https://www.buymeacoffee.com/cleanplaats";

function iconButton(name, label, className = "bf-icon-btn") {
  const button = createElement("button", { className, attrs: { type: "button", "aria-label": label, title: label } });
  button.appendChild(icon(name));
  return button;
}

function productWord(count) {
  return count === 1 ? "product" : "producten";
}

export function createPanel({
  store,
  blockedSellerStore,
  blockedBrandStore,
  sortOptions = [],
  sortValue = "",
  onSortChange,
  onCollapse,
  onHelp,
  darkModeEnabled = false,
  onDarkModeChange,
  currentView = "main",
  onViewChange
}) {
  const panel = createElement("section", {
    className: "bf-panel",
    attrs: { "aria-label": `${EXTENSION_NAME} paneel` }
  });

  // ---------- Tooltip (one, shared) ----------
  const tooltip = createElement("div", { className: "bf-tooltip", attrs: { role: "tooltip" } });
  let tooltipTimer = null;
  const attachTooltip = (target, text) => {
    const show = () => {
      tooltipTimer = window.setTimeout(() => {
        tooltip.textContent = text;
        tooltip.classList.add("bf-tooltip--visible");
        const rect = target.getBoundingClientRect();
        const tipRect = tooltip.getBoundingClientRect();
        const left = Math.max(8, Math.min(rect.left, window.innerWidth - tipRect.width - 8));
        let top = rect.top - tipRect.height - 8;
        if (top < 8) top = rect.bottom + 8;
        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${top}px`;
      }, 450);
    };
    const hide = () => {
      window.clearTimeout(tooltipTimer);
      tooltip.classList.remove("bf-tooltip--visible");
    };
    target.addEventListener("mouseenter", show);
    target.addEventListener("mouseleave", hide);
    target.addEventListener("focusin", show);
    target.addEventListener("focusout", hide);
  };

  // ---------- Header ----------
  const header = createElement("header", { className: "bf-head" });
  const logo = createElement("img", { className: "bf-head__logo", attrs: { src: LOGO_URL(), alt: "" } });
  const title = createElement("h2", { className: "bf-head__title", text: EXTENSION_NAME });
  const settingsButton = iconButton("settings", "Instellingen");
  const collapseButton = iconButton("collapse", "Paneel inklappen");
  header.append(logo, title, settingsButton, collapseButton);

  // ---------- Views ----------
  const views = {};
  const viewWrap = createElement("div", { className: "bf-views" });
  const makeView = (name) => {
    const el = createElement("div", { className: "bf-view", attrs: { "data-view": name } });
    views[name] = el;
    viewWrap.appendChild(el);
    return el;
  };

  // ---------- Main view ----------
  const mainView = makeView("main");

  const total = createElement("div", { className: "bf-total", attrs: { role: "status", "aria-live": "polite" } });
  const totalNumber = createElement("span", { className: "bf-total__n", text: "0" });
  const totalText = createElement("span", { className: "bf-total__text", text: "Nog niets weggehaald op deze pagina" });
  total.append(totalNumber, totalText);

  const toggleList = createElement("div", { className: "bf-rows" });
  const countCells = new Map();

  const makeSwitchRow = ({ label, checked, onChange, tooltipText, badgeSvg, badgeAlt, countKey }) => {
    const row = createElement("label", { className: "bf-row bf-row--switch" });
    const name = createElement("span", { className: "bf-row__label", text: label });
    if (badgeSvg) {
      const badge = createElement("span", { className: "bf-row__badge", attrs: { role: "img", "aria-label": badgeAlt || "" } });
      const doc = new DOMParser().parseFromString(badgeSvg, "image/svg+xml");
      if (doc.documentElement.nodeName.toLowerCase() === "svg") badge.appendChild(document.importNode(doc.documentElement, true));
      name.appendChild(badge);
    }
    if (tooltipText) attachTooltip(name, tooltipText);

    const input = createElement("input", { className: "bf-switch__input", attrs: { type: "checkbox", role: "switch" } });
    input.checked = Boolean(checked);
    if (tooltipText) input.setAttribute("aria-description", tooltipText);
    input.addEventListener("change", (event) => onChange(event.target.checked));
    const track = createElement("span", { className: "bf-switch", attrs: { "aria-hidden": "true" } });

    row.append(name);
    if (countKey) {
      const count = createElement("span", { className: "bf-count", attrs: { "aria-label": "" } });
      countCells.set(countKey, count);
      row.append(count);
    }
    const trail = createElement("span", { className: "bf-trail" });
    trail.appendChild(track);
    row.append(input, trail);
    return row;
  };

  const renderToggles = (list) => {
    toggleList.replaceChildren(
      ...list.map((toggle) =>
        makeSwitchRow({
          label: toggle.label,
          checked: toggle.enabled,
          tooltipText: toggle.tooltip,
          badgeSvg: toggle.badgeSvg,
          badgeAlt: toggle.badgeAlt,
          countKey: toggle.id,
          onChange: (checked) => store.setToggle(toggle.id, checked)
        })
      )
    );
    applyStats();
  };

  const blockedGroup = createElement("div", { className: "bf-group" });
  const blockedTitle = createElement("h3", { className: "bf-group__title", text: "Geblokkeerd" });
  const makeLinkRow = ({ label, countKey, onClick }) => {
    const row = createElement("button", { className: "bf-row bf-row--link", attrs: { type: "button" } });
    const name = createElement("span", { className: "bf-row__label", text: label });
    const count = createElement("span", { className: "bf-count" });
    countCells.set(countKey, count);
    const trail = createElement("span", { className: "bf-trail" });
    trail.appendChild(icon("next", "bf-icon bf-row__chevron"));
    row.append(name, count, trail);
    row.addEventListener("click", onClick);
    return { row, name };
  };
  const sellerLink = makeLinkRow({ label: "Verkopers", countKey: "sellers", onClick: () => setView("blocked-sellers") });
  const brandLink = makeLinkRow({ label: "Merken", countKey: "brands", onClick: () => setView("blocked-brands") });
  blockedGroup.append(blockedTitle, sellerLink.row, brandLink.row);

  const sortRow = createElement("div", { className: "bf-row bf-row--sort" });
  const sortId = "bf-sort-select";
  const sortLabel = createElement("label", { className: "bf-row__label", text: "Standaard sortering", attrs: { for: sortId } });
  const sortSelect = createElement("select", { className: "bf-select", attrs: { id: sortId } });
  sortOptions.forEach((option) => {
    const optionEl = createElement("option", { text: option.label });
    optionEl.value = option.value;
    sortSelect.appendChild(optionEl);
  });
  sortSelect.value = sortValue;
  sortSelect.addEventListener("change", (event) => {
    if (typeof onSortChange === "function") onSortChange(event.target.value);
  });
  sortRow.append(sortLabel, sortSelect);

  const footer = createElement("p", { className: "bf-foot", text: "Onafhankelijke extensie, niet van bol" });

  mainView.append(total, toggleList, blockedGroup, sortRow, footer);

  // ---------- Sub view header ----------
  const makeSubHeader = (text) => {
    const bar = createElement("div", { className: "bf-subhead" });
    const back = iconButton("back", "Terug");
    back.addEventListener("click", () => setView("main"));
    bar.append(back, createElement("h3", { className: "bf-subhead__title", text }));
    return bar;
  };

  // ---------- Blocked lists ----------
  const makeBlockedView = ({ name, titleText, emptyText, onRemove }) => {
    const view = makeView(name);
    const list = createElement("ul", { className: "bf-list" });
    const empty = createElement("p", { className: "bf-empty", text: emptyText });
    view.append(makeSubHeader(titleText), list, empty);
    const render = (items) => {
      list.replaceChildren(
        ...items.map((item) => {
          const li = createElement("li", { className: "bf-list__item" });
          const label = createElement("span", { className: "bf-list__name", text: item });
          const remove = createElement("button", {
            className: "bf-text-btn",
            text: "Deblokkeer",
            attrs: { type: "button", "aria-label": `Deblokkeer ${item}` }
          });
          remove.addEventListener("click", () => onRemove(item));
          li.append(label, remove);
          return li;
        })
      );
      empty.hidden = items.length > 0;
      list.hidden = items.length === 0;
    };
    return render;
  };

  const renderSellerList = makeBlockedView({
    name: "blocked-sellers",
    titleText: "Geblokkeerde verkopers",
    emptyText: "Nog geen verkopers geblokkeerd. Ga met je muis over een product in de zoekresultaten en klik op 'Blokkeer' naast de verkoper.",
    onRemove: (seller) => blockedSellerStore && blockedSellerStore.removeSeller(seller)
  });
  const renderBrandList = makeBlockedView({
    name: "blocked-brands",
    titleText: "Geblokkeerde merken",
    emptyText: "Nog geen merken geblokkeerd. Ga met je muis over een product en klik op 'Blokkeer' naast het merk.",
    onRemove: (brand) => blockedBrandStore && blockedBrandStore.removeBrand(brand)
  });

  // ---------- Settings view ----------
  const settingsView = makeView("settings");
  const settingsRows = createElement("div", { className: "bf-rows" });
  settingsRows.append(
    makeSwitchRow({
      label: "Donkere modus voor bol.com",
      checked: darkModeEnabled,
      tooltipText: "Maakt bol.com donker. Experimenteel: niet elk onderdeel van bol werkt even goed mee.",
      onChange: (checked) => typeof onDarkModeChange === "function" && onDarkModeChange(checked)
    })
  );

  const makeAction = ({ iconName, label, href, onClick, meta }) => {
    const el = href
      ? createElement("a", { className: "bf-row bf-row--link", attrs: { href, target: href.startsWith("mailto:") ? "_self" : "_blank", rel: "noopener noreferrer" } })
      : createElement("button", { className: "bf-row bf-row--link", attrs: { type: "button" } });
    el.append(icon(iconName, "bf-icon bf-row__icon"), createElement("span", { className: "bf-row__label", text: label }));
    if (meta) el.append(createElement("span", { className: "bf-row__meta", text: meta }));
    if (onClick) el.addEventListener("click", onClick);
    return el;
  };

  const helpGroup = createElement("div", { className: "bf-group" });
  helpGroup.append(
    createElement("h3", { className: "bf-group__title", text: "Hulp en contact" }),
    makeAction({ iconName: "help", label: "Uitleg opnieuw bekijken", onClick: () => typeof onHelp === "function" && onHelp() }),
    makeAction({ iconName: "github", label: "Bug melden of idee delen", meta: "GitHub", href: GITHUB_URL }),
    makeAction({ iconName: "mail", label: "Mail ons", meta: EMAIL, href: `mailto:${EMAIL}` })
  );

  const supportGroup = createElement("div", { className: "bf-group" });
  supportGroup.append(
    createElement("h3", { className: "bf-group__title", text: "Steun GlazenBol" }),
    createElement("p", {
      className: "bf-note",
      text: "GlazenBol is gratis en verdient niets aan je aankopen. Vind je het handig, dan kun je een kleine bijdrage geven."
    }),
    makeAction({ iconName: "heart", label: "Doneer via Buy Me a Coffee", href: DONATE_URL })
  );

  let version = "";
  try {
    version = chrome.runtime.getManifest().version || "";
  } catch (error) {
    version = "";
  }
  const settingsFoot = createElement("p", { className: "bf-foot", text: `Versie ${version} · onafhankelijk, niet van bol` });
  settingsView.append(makeSubHeader("Instellingen"), settingsRows, helpGroup, supportGroup, settingsFoot);

  panel.append(header, viewWrap);

  // ---------- Behaviour ----------
  let activeView = "main";
  const setView = (target) => {
    activeView = views[target] ? target : "main";
    Object.entries(views).forEach(([name, el]) => {
      el.hidden = name !== activeView;
    });
    settingsButton.setAttribute("aria-pressed", String(activeView === "settings"));
    if (typeof onViewChange === "function") onViewChange(activeView);
  };

  settingsButton.addEventListener("click", () => setView(activeView === "settings" ? "main" : "settings"));
  collapseButton.addEventListener("click", () => onCollapse());

  let stats = { counts: {}, total: 0 };
  let blockedSizes = { sellers: 0, brands: 0 };

  function applyStats() {
    totalNumber.textContent = String(stats.total);
    total.classList.toggle("bf-total--zero", stats.total === 0);
    totalText.textContent = stats.total === 0
      ? "Nog niets weggehaald op deze pagina"
      : `${productWord(stats.total)} weggehaald op deze pagina`;

    const enabled = new Map(store.getAll().map((toggle) => [toggle.id, toggle.enabled]));
    countCells.forEach((cell, key) => {
      const n = stats.counts[key] || 0;
      const isListRow = key === "sellers" || key === "brands";
      const active = isListRow ? blockedSizes[key] > 0 : enabled.get(key);
      const shown = active && n > 0;
      const text = shown ? String(n) : "–";
      if (cell.textContent !== text) {
        cell.textContent = text;
        // A changed figure ticks once, like a board being rewritten.
        cell.classList.remove("bf-count--tick");
        if (shown) {
          void cell.offsetWidth;
          cell.classList.add("bf-count--tick");
        }
      }
      cell.classList.toggle("bf-count--empty", !shown);
      cell.setAttribute("aria-label", shown ? `${n} ${productWord(n)} verborgen` : "niets verborgen");
    });
  }

  const setStats = (next) => {
    stats = next || stats;
    applyStats();
  };

  const unsubscribe = store.subscribe(renderToggles);
  const unsubscribeSellers = blockedSellerStore
    ? blockedSellerStore.subscribe(({ sellers }) => {
        blockedSizes.sellers = sellers.length;
        sellerLink.name.textContent = sellers.length ? `Verkopers (${sellers.length})` : "Verkopers";
        renderSellerList(sellers);
        applyStats();
      })
    : null;
  const unsubscribeBrands = blockedBrandStore
    ? blockedBrandStore.subscribe(({ brands }) => {
        blockedSizes.brands = brands.length;
        brandLink.name.textContent = brands.length ? `Merken (${brands.length})` : "Merken";
        renderBrandList(brands);
        applyStats();
      })
    : null;

  setView(currentView);

  const setVisible = (isVisible) => {
    panel.classList.toggle("bf-panel--collapsed", !isVisible);
    panel.setAttribute("aria-hidden", String(!isVisible));
    panel.inert = !isVisible;
  };

  return {
    element: panel,
    tooltipElement: tooltip,
    setVisible,
    setStats,
    // Theme is set on the shadow host by main.js; kept for compatibility.
    setDarkMode: () => {},
    destroy: () => {
      unsubscribe();
      if (unsubscribeSellers) unsubscribeSellers();
      if (unsubscribeBrands) unsubscribeBrands();
      panel.remove();
    }
  };
}
