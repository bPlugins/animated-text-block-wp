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
<div class="bPlAdminShortcode" id="animated-text-block-shortcode-{ID}">
  <input value="[animated-text id={ID}]" data-animated-text-block-id="{ID}" readonly>
  <span class="tooltip">Copy To Clipboard</span>
</div>
```
Since 2026-12-10 (WP.org review STD-7) `dashboard/post.js` has no global: a delegated `click` listener on `.bPlAdminShortcode input[data-animated-text-block-id]` selects the input, runs `execCommand('copy')` and sets the tooltip to "Copied Successfully!" (same behaviour; ids were `bPlAdminShortcode-{ID}`, the shared bPlugins prefix; the class `.bPlAdminShortcode` stays for the unchanged CSS). The dead `#ttbCopyBtn` / `#ttbShortcodeInput` Clipboard-API handler was removed. History: `dashboard/post.js` defined `window.copyBPlAdminShortcode(postID)` (select + `execCommand('copy')`, tooltip → "Copied Successfully!") and, since 2026-12-08, a delegated `click` listener on `.bPlAdminShortcode input` that calls it with the id from the wrapper (`bPlAdminShortcode-{ID}`); the inline `onclick` was removed from the PHP markup. It also has a Clipboard-API handler for `#ttbCopyBtn` / `#ttbShortcodeInput` — markup that doesn't exist in this plugin (copied from another bPlugins plugin; harmless). Its two `console.warn`/`console.error` calls were removed on 2026-12-09 (ESLint `no-console`); the fallback copy and the `alert` stay.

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
| `/feature-comparison` | `FeatureCompare` | `plans=['free','pro']` (since 2026-12-10 data bundled: `dashboard/utils/product-17879.json`, no request to api.bplugins.com; Pricing too) |
| ~~`/our-plugins`~~ | removed 2026-12-10 | The bpl-tools `OurPlugins` page (list of bPlugins plugins from api.wordpress.org, install/activate via `/wp/v2/plugins`) is no longer imported. Old `#our-plugins` / `#/our-plugins` links fall to the `*` route → `/welcome`. The header's "Our Plugins" link is removed in the build by `build-tools/no-our-plugins-loader.js` (`displayOurPlugins` → `false` in bpl-tools `Admin/Header`); its `.linkButton` CSS is stripped. |
| `/settings` | `SettingsPage` (dashboard/Components/SettingsPage.js, since 2026-12-10; was bpl-tools `Settings` with `ajaxAction='animated_text_block_save_uninstall_option'` and `cleanupItems`) | card `dashboard/Components/GoogleFontsSetting.js` ("Load Google Fonts", 2026-12-10) |
| `*` | redirect → `/welcome` | |

`dashboard/Layout/Layout.js`: bpl-tools `Header` + nav (Welcome, Demos, Pricing, Feature Comparison, Settings) with active class; `<main class="bPlDashboardMain"><Outlet/>`.

### `dashboard/utils/data.js`
- `dashboardInfo(info)`: name, displayName, description, slug, version, (`displayOurPlugins: true` removed 2026-12-10), media (since 2026-12-06 local: logo `assets/images/logo.png`, thumbnail `assets/images/animated-text-block.png`, built from `pluginUrl`; no banner), pages (org, landing, docs, pricing), freemius `{product_id 17879, plan_id 29699, public_key}`, `adminUrl`, `pluginUrl`, `uninstallNonce` (the unused `licenseActiveNonce` was removed 2026-12-06), `deleteDataOnUninstall`, `startButton` → `${adminUrl}post-new.php?post_type=animated-text-block` (since 2026-12-10; it was the relative `wp-admin/post-new.php…`, which bpl-tools `Welcome/Overview` puts straight into `href`, so from `/wp-admin/edit.php` it opened `/wp-admin/wp-admin/post-new.php` → 404).
- `welcomeInfo(adminUrl)`: keyword chips (Wave Reveal, Zoom, Swaying, Looping; "Typing, Looping, 10+ Themes" until 2026-12-10, RDM-1); Getting Started Gutenberg step 3 says "Choose from 4 animation styles (10 more in Pro) and pick the effects" (was "10+ animation themes … tune speed"); Getting Started tabs **Gutenberg / Shortcode / Elementor / PHP** (4 steps each); **changelogs** array (1.2.9 → 1.0.x) — keep in sync with `readme.txt`.
- **Dashboard build (2026-12-07):** Since 2026-12-07 the dashboard bundle is built with bpl-tools v2.0.0 (pulled, not edited): demo cards are `<a target=_blank rel=noopener noreferrer>` links to bblockswp.com (no iframe/modal), and buy buttons are hosted-checkout links to `checkout.freemius.com` in a new tab (no Freemius Checkout JS bundled). Only `build/dashboard.{js,css,asset.php}` were rebuilt; block files (`build/index.*`, `build/view.*`) are still the bpl-tools 4f63ee3 build, so editor/frontend fonts and CSS are unchanged.
- `demoInfo`: "See All Demos" → `https://bblockswp.com/demo/animated-text/`; 15 demo cards (since 2026-12-07 each is a link that opens the demo in a new tab; before, an iframe preview) (Default, Wave Reveal, Zoom, Swaying, 3D Orbit, Axis Wave, Elastic Drop, Stretch Wave, Typewriter, Flourish, Shaky TV, Text Scroll, Hover Trigger, Highlight, Modern Effect). Since 2026-12-10 (WP.org review): only the first 4 are free styles; the other 11 titles end in "(Pro)", the descriptions describe each animation (they were copy-pasted video-player texts), and the unused `type: 'iframe'` keys are gone.
- `pricingInfo(pluginUrl)`: logo `assets/images/logo.png`, pluginId 17879, planId 29699, licenses `[1, 3, null(unlimited)]`, featured 3, button "Buy Now ➜".

## Settings page
Since 2026-12-10 `dashboard/Components/SettingsPage.js`: the bpl-tools Settings look (its `style.scss` and classes: hero "Manage plugin preferences", status strip "Your data is protected" + version) with only the "Load Google Fonts" card. The "Delete plugin data on uninstall" Danger Zone, its confirm modal, the AJAX handler and `uninstall.php` were removed; `strip-unused-css-rules-plugin.js` drops the Danger Zone CSS rules (`.dangerZone`, `.dangerBadge`, `.cleanupList`, `.cleanupLabel`, `.settingsWarn`, `.settingsConfirmModal`). The toggle uses the bpl-tools switch colours (red when on, as before). History below.
Since 2026-12-10 a "Load Google Fonts" card sits above the Danger Zone (`GoogleFontsSetting`, bpl-tools Settings `children`, page classes only): `useWPAjax('animated_text_block_save_google_fonts', {nonce: googleFontsNonce})`, label "Google Fonts are ON/OFF", the description says what is sent to Google. See docs/03 for the option.

## Pricing / Feature Comparison data (2026-12-10)
`dashboard/utils/product-17879.json` = `id`, `slug`, `title`, `plans` of the api.bplugins.com product response (prices 29.99 / 79.99 / 199.99 unchanged). **Feature lists rewritten 2026-12-10 (WP.org review RDM-1):** free plan = the 12 free features, Pro plan = those 12 + 14 Pro-only features. They are **the same text and order as `readme.txt` "= Features =" / "= Pro Features ="**; keep both in step (the Feature Comparison shows Pro rows with ✓ in Free only for titles in the free list; Pricing lists the Pro-only titles). Before, the free list had 5 items, so the shortcode, fonts/colours and the free styles showed ✗ for Free. `build-tools/bundled-product-loader.js` replaces the one `fetch()` in bpl-tools `Admin/Pricing` and `Admin/FeatureCompare` with `dashboard/utils/bundledProduct.js` (a fetch-like Response). To update prices, replace those fields with a new API response.

## Free edition of the bpl-tools dashboard (2026-12-10)
`build-tools/free-edition-loader.js` (pre-loader on bpl-tools `Admin/{Header,Demos,Overview,Welcome,Welcome/Overview}/index.js`) removes the `isPremium` prop and turns its other uses into `false`; the free plugin never passed it, so the dashboard looks the same, but the build has no Pro-edition branches (WP.org review TRL-4). `strip-unused-css-rules-plugin.js` also drops `.planBadge.isPro` and `.bPlVideoModal` rules (the free badge is `.planBadge.isFree`; no video is set). The `isPro*` classes left in `dashboard.css/js` belong to the Feature Comparison table's Pro column (a pricing page).

## Welcome "Get more with … Pro" card
`proFeatures` in `dashboard/utils/data.js` = `proOnlyFeatures`, computed from `product-17879.json` (Pro titles not in the free plan), so the card always equals the Feature Comparison's "Pro only" rows and the readme Pro list (since 2026-12-10, RDM-1; it was a hand-written list with "fonts, colors" as Pro). Earlier on 2026-12-10 (WP.org guideline 9): "animate multiple text lines in sequence" and "Automatically loop animations" removed (both are free features); replaced by the Pro-only Highlight style and Modern effects.
(Until 2026-12-10) bpl-tools `Admin/Settings` toggled via `useWPAjax('animated_text_block_save_uninstall_option', {nonce: uninstallNonce})`, sending `enabled: 'true'|'false'`. PHP stores `atbDeleteDataOnUninstall`. Since 2026-12-05, `uninstall.php` acts on it when the plugin is deleted (see [03-php-backend.md](03-php-backend.md#uninstallphp-added-2026-12-05)). Since 2026-12-10 `dashboard/App.js` passes its own `cleanupItems` ("All saved Animated Text shortcodes, with their meta data and revisions", "Plugin settings and options"), matching `uninstall.php`; before, the Danger Zone showed the generic bpl-tools list (layout data, taxonomy terms, "All tracking and analytics data"), which ATB does not have. `build-tools/settings-defaults-loader.js` empties that default list in the build so its texts are not shipped.

## Action links
See [03-php-backend.md](03-php-backend.md) ("Upgrade to Pro" only; the promo banner and Deal page were removed on 2026-12-06).
