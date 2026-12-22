# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: DIY device owners — everyday people with a broken, slow, or misbehaving phone, console, laptop, or accessory who want to diagnose and repair it themselves. Secondary: hobbyists and tinkerers who want deeper teardown detail, parts sources, and difficulty ratings before opening hardware. Confirmed in the init interview as "both, with DIY owners first."

## Product Purpose

NEXTECH is a tech repair guide website that helps people understand and fix their own hardware. Visitors can search and filter a catalog of device guides, review repairability, difficulty, estimated time, key teardown checks, checklists, and parts stores, run a symptom-based troubleshooting assistant, follow linked YouTube tutorials, and save guides to a personal account synced across devices. Success means a visitor with a misbehaving device reaches a safe next step without guesswork.

## Positioning

A troubleshoot-then-repair flow: NEXTECH starts from symptoms ("Something not working? Start with the basics.") and leads to a safe next step rather than acting only as a device-indexed manual. It pairs that guided flow with a community-oriented repair hub and a personal saved-guide library.

## Operating Context

- Served as a static site over HTTP (and published via GitHub Pages) from `index.html`, `styles.css`, `script.js`, and `theme.js`; loaded over HTTP locally (for example with VS Code Live Server) because it uses JavaScript modules.
- Visitors arrive with a specific device or symptom, or browse categories (Gaming Consoles, Phones & Tablets, Laptops & PC Parts, Audio & Earbuds, Peripherals).
- Guide details open from catalog cards; tutorial links point to YouTube (direct links in data, plus optional YouTube Data API search results when `config.js` provides a key).
- Accounts use Firebase Authentication (email/password) with saved guides stored per user in Cloud Firestore; `firestore.rules` restricts saved-guide access to each signed-in user and validates device keys.
- A separate Vite + React + TypeScript "Interface lab" (`bubble-app/`, built to `bubble/`) shares the deployment but is independent of the static site.

## Capabilities and Constraints

- Single-page static front end with 12 device entries across 6 categories defined in `script.js` / `index.html`: PS5, Xbox Series X|S, Nintendo Switch, iPhone, Android phone, tablet/iPad, gaming laptop, GPU, wireless headphones, wireless earbuds, gaming controller, mechanical keyboard.
- Features: catalog search, category filter chips with counts, card metadata (difficulty badge, estimated time, guide count), device guide modal with video tutorial links, troubleshooting assistant, saved guides for signed-in users, sign in / create account / sign out, and a footer.
- Guide content, repair steps, times, and YouTube links are illustrative placeholder/demo content, not verified repair facts, and must not be presented as certified or authoritative instructions.
- No external icon libraries, icon fonts, or emoji-as-icons: every UI icon is a hand-drawn inline SVG symbol in `icons.js` (24x24 viewBox, 1.75px round stroke, `currentColor`, one `var(--logo-accent, #2f7d12)` accent detail). The NEXTECH logos and `device-svg` teardown illustrations are custom artwork outside the icon sprite.
- Theme: Light / Dark / System selector, stored in `localStorage` (`nextech-theme`), applied before CSS loads by an inline script; System follows OS preference.
- Responsive mobile layout must be preserved: mobile-first breakpoints, 44px minimum tap targets, a mobile menu that contains the theme toggle, and the theme-aware inline logo using `.logo` and `--logo-accent`.
- `--logo-accent` is `#2f7d12` in light theme and `#a7f36b` in dark theme; on the bright primary button fill it stays dark for legibility.
- Accessibility signals present in code: skip link, visible `:focus-visible` outlines, ARIA labels/live regions, `prefers-reduced-motion` gating of motion.
- Open/undecided: no product analytics goals, pricing, or formal accessibility standard (e.g., WCAG level) has been confirmed.

## Brand Commitments

- Name: NEXTECH (tagline "Your tech, understood.").
- Identity: custom cube logo with theme-aware accent, friendly community repair-hub voice, and the custom icon rule in `AGENTS.md` (single source of truth `icons.js`, previewed in `icons-preview.html`).

## Evidence on Hand

- Working static site: `index.html`, `styles.css`, `script.js`, `theme.js`, `icons.js`, `icons-preview.html`, `favicon.svg`.
- Firebase integration and rules: `firebase.js`, `firestore.rules`, `firebase.json`.
- 12 illustrative device entries with descriptions, checklists, parts-store links, and YouTube links in `script.js`; page copy in `index.html`.
- Separate Interface lab app in `bubble-app/src/`.
- Absent: real testimonials, press, verified repair procedures, pricing, or usage metrics — do not fabricate these.

## Product Principles

1. Start from the symptom, end at a safe next step: troubleshooting guides the path before repair detail.
2. Serve first-time DIY owners first, with teardown depth for hobbyists close behind.
3. Keep the experience approachable and community-minded; avoid presenting demo guide content as certified fact.
4. Preserve the NEXTECH identity: custom drawn icons and logo, and Light/Dark/System theming.
5. Stay lightweight and static-first; accounts and tutorials enhance the guide without gating basic browsing.
