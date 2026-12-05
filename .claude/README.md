# Animated Text Block — Technical Knowledge Base

Plugin root: `wp-content/plugins/animated-text-block/` (renamed from `animated-text-block-wp/` on 2026-12-05 so it matches the WP.org/Freemius slug `animated-text-block`. The GitHub repo is still `bPlugins/animated-text-block-wp`).
Current version documented: **1.2.9** (plugin header, `readme.txt` Stable tag). Documentation created 2026-12-05.

## Quick facts
| Item | Value |
|---|---|
| Plugin name | Animated Text Block – Add Typing and Looping Text Effects |
| Main file | `plugin.php` |
| Block name | `atb/animated-text` (title "Animated Text", category `widgets`) |
| Rendering | Dynamic block (`save: () => null`, `render.php`), hydrated on the front end with React (`view.js`) |
| Animation engines | Textillate.js + Animate.css (Default theme), own engine `src/utils/motion.js` (Wave Reveal, Zoom, Swaying themes; GSAP removed 2026-12-05) |
| Custom post type | `animated-text-block` (shortcode generator) |
| Shortcode | `[animated-text id="123"]` |
| Admin pages | "Help & Demos" (`atb_demo_page`, React dashboard), "Black Friday" (`atb-deal`, while sale is active) |
| Options stored | `atbDeleteDataOnUninstall` (+ Freemius-lite options) |
| Licensing | Freemius lite SDK (`vendor/freemius-lite`), product id 17879 |
| Shared library | `../bpl-tools` (sibling folder, imported by relative path) |
| Build | `@wordpress/scripts` 27 (`npm run build` / `npm start`) |

## Documentation index
| File | Contents |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Working rules: read docs first, update docs after |
| [CHANGELOG.md](CHANGELOG.md) | Log of work done in sessions + doc updates |
| [docs/01-overview.md](docs/01-overview.md) | What the plugin does, free vs pro, user-facing features |
| [docs/02-architecture.md](docs/02-architecture.md) | Folder tree, file responsibilities, data flow (editor → DB → frontend) |
| [docs/03-php-backend.md](docs/03-php-backend.md) | `plugin.php`, `ATBPlugin` class, CPT, shortcode, AJAX, assets, Deal & promo banner, Freemius |
| [docs/04-block.md](docs/04-block.md) | `block.json` attributes (full reference), registration, transforms, Edit, render.php, view.js |
| [docs/05-themes.md](docs/05-themes.md) | Every animation theme: markup, engine, parameters, `themeSwitch` presets |
| [docs/06-settings-controls.md](docs/06-settings-controls.md) | Inspector controls (General / Style tabs), toolbar controls, per-theme visibility matrix |
| [docs/07-styles-css.md](docs/07-styles-css.md) | `Style.js` dynamic CSS, selectors, breakpoints, `style.scss`, editor/panel styles |
| [docs/08-admin-dashboard.md](docs/08-admin-dashboard.md) | React admin dashboard, routes, Deal page, shortcode list column, copy script |
| [docs/09-build-dependencies.md](docs/09-build-dependencies.md) | npm scripts, webpack entries, build outputs, third-party libs, bpl-tools imports, i18n |
| [docs/10-known-issues.md](docs/10-known-issues.md) | Bugs, quirks, dead code, typos found during exploration (not fixed) |
| [ANIMATED-TEXT-BLOCK-PLUGIN-REVIEW-AUDIT.md](ANIMATED-TEXT-BLOCK-PLUGIN-REVIEW-AUDIT.md) | WordPress.org review compliance audit (2026-12-05): GSAP license, source availability, external files, ABSPATH, apiVersion, versions, with file:line evidence and fix priority |

## How to add a new feature (cheat sheet)
- **New block attribute** → `src/block.json` → use in `Settings.js` (control) + `Style.js` (CSS) or theme component → if theme-specific default, add to `themeSwitch()` in `src/utils/config.js` → rebuild.
- **New theme** → component in `src/Components/Common/Themes/`, add a case to BOTH `Edit.js` `SwitchTheme` and `Frontend/Themes/ThemeSwitch.js`, add option to `itemOption` in `Settings.js`, preset in `themeSwitch()`, CSS in `style.scss` under `&.typeN`, selectors in `Style.js`.
- **New admin dashboard page** → route in `dashboard/App.js`, nav item in `dashboard/Layout/Layout.js`, data in `dashboard/utils/data.js`.
- **New PHP hook** → `ATBPlugin::__construct()` in `plugin.php`.
