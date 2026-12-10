# Animated Text Block — Technical Knowledge Base

Plugin root: `wp-content/plugins/animated-text-block/` (renamed from `animated-text-block-wp/` on 2026-12-05 so it matches the WP.org/Freemius slug `animated-text-block`. The GitHub repo is still `bPlugins/animated-text-block-wp`).
Current version documented: **1.3.1** (bumped 2026-12-10; 1.3.0 from 2026-12-07, 1.2.9 before) (plugin header, `readme.txt` Stable tag). Documentation created 2026-12-05.

## Quick facts
| Item | Value |
|---|---|
| Plugin name | Animated Text Block – Add Typing and Looping Text Effects |
| Main file | `plugin.php` |
| Block name | `atb/animated-text` (title "Animated Text", category `widgets`) |
| Rendering | Dynamic block (`save: () => null`, `render.php`), hydrated on the front end with React (`view.js`) |
| Animation engines | own code `src/utils/defaultAnimation.js` + Animate.css (Default theme; Textillate.js + Lettering.js until 2026-12-10, WP.org review LIB-2), own code `src/utils/themeAnimations.js` + `src/utils/animationKit.js` (Wave Reveal, Zoom, Swaying themes; GSAP removed 2026-12-05, the GSAP-derived `motion.js` replaced 2026-12-10) |
| Custom post type | `animated-text-block` (shortcode generator) |
| Shortcode | `[animated-text id="123"]` |
| Admin pages | "Help & Demos" (`atb_demo_page`, React dashboard). The Black Friday page and promo banner were removed on 2026-12-06 |
| Options stored | `animated_text_block_google_fonts` (since 2026-12-10, `1`/`0`; added once per site, see docs/03) · `animated_text_block_delete_data_on_uninstall` / legacy `atbDeleteDataOnUninstall` (the uninstall setting; removed with `uninstall.php` on 2026-12-10, nothing reads or deletes them any more, old values stay in the database) (old Freemius-lite options may remain in existing sites' databases; the plugin no longer reads or deletes them) |
| Licensing | None. The Freemius-lite SDK was removed on 2026-12-06. Pricing/Feature Comparison buy buttons still open the Freemius Checkout (JS bundled from bpl-tools; product id 17879 in `dashboard/utils/data.js`) |
| Shared library | `../bpl-tools` (sibling folder, imported by relative path) |
| Build | `@wordpress/scripts` 27 (`npm run build` / `npm start`) |

## Documentation index
| File | Contents |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Working rules: read docs first, update docs after |
| [CHANGELOG.md](CHANGELOG.md) | Log of work done in sessions + doc updates |
| [docs/01-overview.md](docs/01-overview.md) | What the plugin does, free vs pro, user-facing features |
| [docs/02-architecture.md](docs/02-architecture.md) | Folder tree, file responsibilities, data flow (editor → DB → frontend) |
| [docs/03-php-backend.md](docs/03-php-backend.md) | `plugin.php`, `Animated_Text_Block_Plugin` class, CPT, shortcode, AJAX, assets, action links, Pro guard (no uninstall routine since 2026-12-10) |
| [docs/04-block.md](docs/04-block.md) | `block.json` attributes (full reference), registration, transforms, Edit, render.php, view.js |
| [docs/05-themes.md](docs/05-themes.md) | Every animation theme: markup, engine, parameters, `themeSwitch` presets |
| [docs/06-settings-controls.md](docs/06-settings-controls.md) | Inspector controls (General / Style tabs), toolbar controls, per-theme visibility matrix |
| [docs/07-styles-css.md](docs/07-styles-css.md) | `Style.js` dynamic CSS, selectors, breakpoints, `style.scss`, editor/panel styles |
| [docs/08-admin-dashboard.md](docs/08-admin-dashboard.md) | React admin dashboard, routes, shortcode list column, copy script |
| [docs/09-build-dependencies.md](docs/09-build-dependencies.md) | npm scripts, webpack entries, build outputs, third-party libs, bpl-tools imports, i18n |
| [docs/10-known-issues.md](docs/10-known-issues.md) | Bugs, quirks, dead code, typos found during exploration (fixed ones are struck through / under Resolved) |
| [docs/13-ui-baseline.md](docs/13-ui-baseline.md) | UI/style/behaviour baseline (2026-12-06) of editor, frontend and admin + how to re-run `baseline/capture.cjs` and `compare.cjs` |
| [WPORG-SHEET-ISSUES-PLAN.md](WPORG-SHEET-ISSUES-PLAN.md) | Audit + fix plan (2026-12-06) for the 57 WP.org review-sheet issues: status/evidence per issue, fix items F1–F13 (incl. Textillate stored XSS, Style.js CSS injection, Google Fonts). F1–F12 implemented 2026-12-06 (section 0); F13 release pending |
| [ANIMATED-TEXT-BLOCK-PLUGIN-REVIEW-AUDIT.md](ANIMATED-TEXT-BLOCK-PLUGIN-REVIEW-AUDIT.md) | WordPress.org review compliance audit (2026-12-05): GSAP license, source availability, external files, ABSPATH, apiVersion, versions, with file:line evidence and fix priority |

## How to add a new feature (cheat sheet)
- **New block attribute** → `src/block.json` → use in `Settings.js` (control) + `Style.js` (CSS) or theme component → if theme-specific default, add to `themeSwitch()` in `src/utils/config.js` → rebuild.
- **New theme** → component in `src/Components/Common/Themes/`, add a case to BOTH `Edit.js` `SwitchTheme` and `Frontend/Themes/ThemeSwitch.js`, add option to `itemOption` in `Settings.js`, preset in `themeSwitch()`, CSS in `style.scss` under `&.typeN`, selectors in `Style.js`.
- **New admin dashboard page** → route in `dashboard/App.js`, nav item in `dashboard/Layout/Layout.js`, data in `dashboard/utils/data.js`.
- **New PHP hook** → `Animated_Text_Block_Plugin::__construct()` in `plugin.php`.
