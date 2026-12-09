# 08 — Admin: Dashboard, Shortcode List

## Admin menu (under CPT "Animated Text")
| Item | URL | Source |
|---|---|---|
| ShortCode Generator (all items) | `edit.php?post_type=animated-text-block` | CPT |
| Add New ShortCode | `post-new.php?post_type=animated-text-block` | CPT (block editor with locked `atb/animated-text`) |
| Help & Demos | `edit.php?post_type=animated-text-block&page=atb_demo_page` | `AnimatedTextBlockPlugin::addSubmenu` |

## Shortcode list column
`animatedTextManageCustomColumns` prints:
```html
<div class="bPlAdminShortcode" id="bPlAdminShortcode-{ID}">
  <input value="[animated-text id={ID}]" readonly>
  <span class="tooltip">Copy To Clipboard</span>
</div>
```
`dashboard/post.js` defines `window.copyBPlAdminShortcode(postID)` (select + `execCommand('copy')`, tooltip → "Copied Successfully!") and, since 2026-12-08, a delegated `click` listener on `.bPlAdminShortcode input` that calls it with the id from the wrapper (`bPlAdminShortcode-{ID}`); the inline `onclick` was removed from the PHP markup. It also has a Clipboard-API handler for `#ttbCopyBtn` / `#ttbShortcodeInput` — markup that doesn't exist in this plugin (copied from another bPlugins plugin; harmless). Its two `console.warn`/`console.error` calls were removed on 2026-12-09 (ESLint `no-console`); the fallback copy and the `alert` stay.

## React dashboard (`build/dashboard.js`)
Entry `dashboard/admin.js`:
- Imports `./fonts.scss` (local Lato/Roboto @font-face, 2026-12-06) and `../../bpl-tools/Admin/style.scss` (the `DealPage` import was removed on 2026-12-06). The build strips that stylesheet's Google Fonts `@import` and its rule that hid all `.notice` elements (`build-tools/strip-admin-remote-css.js`), so other plugins' notices show on the dashboard again. bpl-tools v2.0.1 no longer has either part, so the loader is a no-op with it.
- `mount(id, render)`: reads `data-info` JSON from the container, renders, removes attribute; silently returns if container missing.
- `#atbDashboard` → `<App {...dashboardInfo(info)} />`.

`dashboard/App.js` — `HashRouter` routes (all bpl-tools Admin components), wrapped by `Layout`:
| Hash route | Component | Props |
|---|---|---|
| `/` (index), `/welcome` | `Welcome` | `welcomeInfo(adminUrl)` |
| `/demos` | `Demos` | `demoInfo` |
| `/pricing` | `Pricing` | `pricingInfo(pluginUrl)`, `options={{}}` |
| `/feature-comparison` | `FeatureCompare` | `plans=['free','pro']` (data fetched from api.bplugins.com) |
| `/our-plugins` | `OurPlugins` | (route exists, not in nav) |
| `/settings` | `Settings` | `ajaxAction='animated_text_block_save_uninstall_option'` |
| `*` | redirect → `/welcome` | |

`dashboard/Layout/Layout.js`: bpl-tools `Header` + nav (Welcome, Demos, Pricing, Feature Comparison, Settings) with active class; `<main class="bPlDashboardMain"><Outlet/>`.

### `dashboard/utils/data.js`
- `dashboardInfo(info)`: name, displayName, description, slug, version, `displayOurPlugins: true`, media (since 2026-12-06 local: logo `assets/images/logo.png`, thumbnail `assets/images/animated-text-block.png`, built from `pluginUrl`; no banner), pages (org, landing, docs, pricing), freemius `{product_id 17879, plan_id 29699, public_key}`, `adminUrl`, `pluginUrl`, `uninstallNonce` (the unused `licenseActiveNonce` was removed 2026-12-06), `deleteDataOnUninstall`, `startButton` → `wp-admin/post-new.php?post_type=animated-text-block`.
- `welcomeInfo(adminUrl)`: keyword chips (Typing, Looping, 10+ Themes); Getting Started tabs **Gutenberg / Shortcode / Elementor / PHP** (4 steps each); **changelogs** array (1.2.9 → 1.0.x) — keep in sync with `readme.txt`.
- **Dashboard build (2026-12-07):** Since 2026-12-07 the dashboard bundle is built with bpl-tools v2.0.0 (pulled, not edited): demo cards are `<a target=_blank rel=noopener noreferrer>` links to bblockswp.com (no iframe/modal), and buy buttons are hosted-checkout links to `checkout.freemius.com` in a new tab (no Freemius Checkout JS bundled). Only `build/dashboard.{js,css,asset.php}` were rebuilt; block files (`build/index.*`, `build/view.*`) are still the bpl-tools 4f63ee3 build, so editor/frontend fonts and CSS are unchanged.
- `demoInfo`: "See All Demos" → `https://bblockswp.com/demo/animated-text/`; 15 demo cards (since 2026-12-07 each is a link that opens the demo in a new tab; before, an iframe preview) (Default, Wave Reveal, Zoom, Swaying, 3D Orbit, Axis Wave, Elastic Drop, Stretch Wave, Typewriter, Flourish, Shaky TV, Text Scroll, Hover Trigger, Highlight, Modern Effect). Descriptions are copy-pasted from a video-player plugin and don't match (cosmetic).
- `pricingInfo(pluginUrl)`: logo `assets/images/logo.png`, pluginId 17879, planId 29699, licenses `[1, 3, null(unlimited)]`, featured 3, button "Buy Now ➜".

## Settings page (delete data on uninstall)
bpl-tools `Admin/Settings` toggles via `useWPAjax('animated_text_block_save_uninstall_option', {nonce: uninstallNonce})`, sending `enabled: 'true'|'false'`. PHP stores `atbDeleteDataOnUninstall`. Since 2026-12-05, `uninstall.php` acts on it when the plugin is deleted (see [03-php-backend.md](03-php-backend.md#uninstallphp-added-2026-12-05)). The UI's default "what will be deleted" list is generic bpl-tools text; ATB deletes its shortcode posts and their meta, its options and its own SDK/tracking entries, and has no taxonomies.

## Action links
See [03-php-backend.md](03-php-backend.md) ("Upgrade to Pro" only; the promo banner and Deal page were removed on 2026-12-06).
