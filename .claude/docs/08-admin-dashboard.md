# 08 — Admin: Dashboard, Shortcode List, Deal Page

## Admin menu (under CPT "Animated Text")
| Item | URL | Source |
|---|---|---|
| ShortCode Generator (all items) | `edit.php?post_type=animated-text-block` | CPT |
| Add New ShortCode | `post-new.php?post_type=animated-text-block` | CPT (block editor with locked `atb/animated-text`) |
| Help & Demos | `edit.php?post_type=animated-text-block&page=atb_demo_page` | `ATBPlugin::addSubmenu` |
| Black Friday (45% OFF badge) | `…&page=atb-deal` | `ATB\Admin\Deal` (only while active) |
| Freemius opt-in page | `{dir}-opt-in` | freemius-lite |

## Shortcode list column
`animatedTextManageCustomColumns` prints:
```html
<div class="bPlAdminShortcode" id="bPlAdminShortcode-{ID}">
  <input value="[animated-text id={ID}]" onclick="copyBPlAdminShortcode('{ID}')" readonly>
  <span class="tooltip">Copy To Clipboard</span>
</div>
```
`dashboard/post.js` defines `window.copyBPlAdminShortcode(postID)` (select + `execCommand('copy')`, tooltip → "Copied Successfully!"). It also has a Clipboard-API handler for `#ttbCopyBtn` / `#ttbShortcodeInput` — markup that doesn't exist in this plugin (copied from another bPlugins plugin; harmless).

## React dashboard (`build/dashboard.js`)
Entry `dashboard/admin.js`:
- Imports `../../bpl-tools/Admin/style.scss` and `DealPage`.
- `mount(id, render)`: reads `data-info` JSON from the container, renders, removes attribute; silently returns if container missing (Freemius screens may replace it).
- `#atbDashboard` → `<App {...dashboardInfo(info)} />`; `#atbDeal` → `<DealPage {...dealPageInfo(info)} />`.

`dashboard/App.js` — `HashRouter` routes (all bpl-tools Admin components), wrapped by `Layout`:
| Hash route | Component | Props |
|---|---|---|
| `/` (index), `/welcome` | `Welcome` | `welcomeInfo(adminUrl)` |
| `/demos` | `Demos` | `demoInfo` |
| `/pricing` | `Pricing` | `pricingInfo`, `options={{}}` |
| `/feature-comparison` | `FeatureCompare` | `plans=['free','pro']` (data fetched from api.bplugins.com) |
| `/our-plugins` | `OurPlugins` | (route exists, not in nav) |
| `/settings` | `Settings` | `ajaxAction='atbSaveUninstallOption'` |
| `*` | redirect → `/welcome` | |

`dashboard/Layout/Layout.js`: bpl-tools `Header` + nav (Welcome, Demos, Pricing, Feature Comparison, Settings) with active class; `<main class="bPlDashboardMain"><Outlet/>`.

### `dashboard/utils/data.js`
- `dashboardInfo(info)`: name, displayName, description, slug, version, `displayOurPlugins: true`, media (WP.org icon/banner, bplugins thumbnail), pages (org, landing, docs, pricing), freemius `{product_id 17879, plan_id 29699, public_key}`, nonces, `deleteDataOnUninstall`, `startButton` → `wp-admin/post-new.php?post_type=animated-text-block`.
- `welcomeInfo(adminUrl)`: keyword chips (Typing, Looping, 10+ Themes); Getting Started tabs **Gutenberg / Shortcode / Elementor / PHP** (4 steps each); **changelogs** array (1.2.9 → 1.0.x) — keep in sync with `readme.txt`.
- `demoInfo`: "See All Demos" → `https://bblockswp.com/demo/animated-text/`; 15 iframe demos (Default, Wave Reveal, Zoom, Swaying, 3D Orbit, Axis Wave, Elastic Drop, Stretch Wave, Typewriter, Flourish, Shaky TV, Text Scroll, Hover Trigger, Highlight, Modern Effect). Descriptions are copy-pasted from a video-player plugin and don't match (cosmetic).
- `pricingInfo`: pluginId 17879, planId 29699, licenses `[1, 3, null(unlimited)]`, featured 3, button "Buy Now ➜".
- `dealPageInfo(info)`: deal props for bpl-tools `DealPage` (endTime, discount, upTo, coupon, label "Black Friday · Cyber Monday", licenses `[1,3,null]`, featured `unlimited`, cycles `['lifetime']`, hero text, spotlight 6 Pro items, pricingUrl with `utm_campaign=bfcm2026`, supportUrl, dashboardUrl, terms "Sale ends {date}. Prices are in USD.").

## Settings page (delete data on uninstall)
bpl-tools `Admin/Settings` toggles via `useWPAjax('atbSaveUninstallOption', {nonce: uninstallNonce})`, sending `enabled: 'true'|'false'`. PHP stores `atbDeleteDataOnUninstall`. Since 2026-12-05, `uninstall.php` acts on it when the plugin is deleted (see [03-php-backend.md](03-php-backend.md#uninstallphp-added-2026-12-05)). The UI's default "what will be deleted" list is generic bpl-tools text; ATB deletes its shortcode posts and their meta, its options and its own SDK/tracking entries, and has no taxonomies.

## Promo banner & action links
See [03-php-backend.md](03-php-backend.md#includesclass-atb-promo-bannerphp--atb_promobanner).
