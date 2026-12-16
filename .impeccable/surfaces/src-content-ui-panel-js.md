---
version: 1
slug: "src-content-ui-panel-js"
primary_target: "src/content/ui/panel.js"
related_targets: ["src/content/styles/panel.css","src/content/ui/floatingButton.js"]
---

# Surface: GlazenBol control panel + on-page controls (bol.com overlay)

Mode: operate. Audience: ordinary Dutch/Belgian bol.com shoppers, mid-shopping. Task: see what GlazenBol removed, toggle filters, manage blocked sellers/brands, set default sort, block a seller/brand from a result card. Constraints: lives in a shadow root on bol.com, must feel at home there without imitating bol's identity; collapsed state is a 48px logo bubble like Cleanplaats.

## Direction contract

THESIS: The panel is a market price board: every filter row carries, right-aligned like a price, how many products it removed on this page. Refuses the category default of a stack of bordered toggle cards with "?" tooltips and a loud donate button.

OWN-WORLD: White panel, ink #1d2420, hairline rules #edf0ee between rows instead of cards, one deep market green #1f6b47 reserved for "active / removed by GlazenBol" (switch on, counts, total), pale green field #e8efe9 for the total. System sans, tabular numerals in fixed-width count cells. Dark mode: slate-green ground #151b18 with the same roles.

STORY: The shopper glances at the bubble's count, opens it, sees "12 producten weggehaald", sees which filter did what, flips one off if needed, and closes it. Contact, donation, dark mode and help live behind the settings view.

FIRST VIEWPORT: Bottom-right, 300px panel: header (logo, name, settings, collapse), total field, five filter rows with count + switch, "Geblokkeerd" rows for sellers and brands with counts leading to their lists, default-sort row, footer "Onafhankelijk, niet van bol" + collapse. Collapsed: 48px round logo bubble with a green count chip.

FORM: Marktbord, candidate 7 of 7 on my grounded list (Dutch weekly-market price board), seed:02d734344ecf4550. Signature move: per-filter removed counts in a right-aligned tabular price column, rolled up into the total and the bubble chip.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
