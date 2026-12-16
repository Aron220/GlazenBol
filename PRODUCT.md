# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Ordinary Dutch and Belgian bol.com shoppers, mostly on desktop (some on Firefox for Android), who are not especially technical. They are tired of dropshippers, sponsored listings and "Merkloos" junk crowding their search results and want a cleaner list without thinking about it. Around 2,000 Chrome users and 800 Firefox users (December 2026).

## Product Purpose

GlazenBol is a free browser extension that runs on www.bol.com and cleans up search results, category pages and product pages: it hides sponsored products and ad blocks, merkloze products, products not sold by bol, and sellers or brands the user blocked, and it can set a default sort order and invert a filter group ("Behalve-modus"). Success: the user sees a list of real products from real brands, with as little effort and interruption as possible.

## Positioning

It works inside bol.com itself, on the page the user already uses, instead of being a separate site or app. It is independent: not made, endorsed or affiliated with bol.

## Operating Context

The UI is injected into bol.com pages: a panel and a collapsed floating button in a shadow root at the bottom right, plus small controls placed inside bol's own result cards (block buttons next to sellers and brands) and filter sidebar (Behalve-modus). Users are mid-shopping; the extension must stay out of the way of bol's own interface and never break it.

## Capabilities and Constraints

- Filters: merkloos, gesponsord, advertentieblokken, Goede/Duurzame keuze, Verkoop door bol; seller and brand blocklists with a manage view; default sort; Behalve-modus on facet groups; optional dark mode for bol.com; empty-page toast.
- Built as plain JavaScript modules, no framework or build step; Chrome MV3 and Firefox MV2 manifests.
- bol.com changes its markup; all detection must degrade gracefully.
- Must not look like bol's own UI or imply endorsement by bol.
- Contact: GitHub issues and glazenbol45@gmail.com. Donations through a Buy Me a Coffee link.

## Brand Commitments

- Name: GlazenBol. Logo: crystal ball with magnifier (`images/glazenbol.png`, store icons in `images/`).
- Collapsed state follows the author's other extension, Cleanplaats: a 48px round bubble showing only the logo, soft drop shadow, slight grow on hover, unfolding into the panel.
- Feels at home on bol.com without copying bol's identity: users must be able to tell it is an independent add-on.

## Evidence on Hand

Real usage figures only (above). No testimonials, reviews or press to show; do not invent them.

## Product Principles

1. Out of the way first: the shopping page is the main thing, the extension is a quiet layer on top.
2. Show what was done: the user should be able to see that, and how much, was cleaned up.
3. Never break bol.com: when detection is unsure, show the product rather than hide it.
4. Independent and honest: no impersonation of bol, no hidden monetization.
