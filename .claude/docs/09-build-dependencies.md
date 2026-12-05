# 09 — Build, Dependencies, i18n

## npm scripts (`package.json`)
| Script | Command |
|---|---|
| `start` | `wp-scripts start --webpack-copy-php` (watch) |
| `build` | `wp-scripts build --webpack-copy-php` |
| `lint` | `eslint src` |
| `lint:css` / `lint:js` / `format` | wp-scripts |
| `i18n-pot` | `wp i18n make-pot . languages/animated-text.pot --exclude="src"` then copy to `animated-text-en_US.po` |
| `i18n-json` / `i18n-mo` / `i18n` | make-json / make-mo / all three |
| `plugin-zip` | `wp-scripts plugin-zip` |
| `bundle` | lint + build + i18n |

Note: i18n scripts still target the legacy `animated-text` domain; code uses `animated-text-block`. Both sets of files exist in `languages/`.

## webpack (`webpack.config.js`)
- Spreads `@wordpress/scripts` default config; entries = default (from `src/block.json`: `index`, `view`) + `dashboard` (`./dashboard/admin.js`), `shortcode-js` (`./dashboard/post.js`), `shortcode-style` (`./dashboard/post.scss`).
- Removes the RTL CSS plugin (filters plugin with filename `[name]-rtl.css`).
- Adds `eslint-webpack-plugin`.
- `optimization.minimizer`: a single `TerserPlugin({ extractComments: false, terserOptions.format.comments: /@license|@preserve|^!/i })`. License banners (e.g. GSAP, RequireJS text) stay **inline** in the minified JS, so production builds no longer write `build/*.js.LICENSE.txt` (added 2026-12-05). This replaces the wp-scripts default optimization, so there are no splitChunks overrides (same as the earlier `optimization: {}`).

## Build outputs (`build/`, committed)
| File | From | Loaded by |
|---|---|---|
| `block.json`, `render.php` | copied from src | `register_block_type` |
| `index.js/.css/.asset.php` | `src/index.js` (+ editor.scss, bpl-tools styles) | block editorScript/editorStyle |
| `view.js/.css/.asset.php` | `src/view.js` + `style.scss` | block viewScript/style |
| `dashboard.js/.css` | `dashboard/admin.js` | Help & Demos + Deal pages |
| `shortcode-js.js`, `shortcode-style.css` (+ empty `shortcode-style.js`) | dashboard/post.* | CPT screens |
| `bpl-icons-bootstrap.js`, `bpl-icons-fontawesome.js`, `bpl-icons-lucid.js` | lazy chunks from bpl-tools IconLibrary | only if requested |
| `images/save-45.*.png`, `save-60.*.png` | bpl-tools DealPage assets | Deal page |
| `*.map` | source maps | – |

## Runtime JS dependencies
| Package | Version | Use |
|---|---|---|
| `immer` | ^10.1.1 | `themeSwitch` |
| `react-router-dom` | ^7.1.5 | dashboard HashRouter |
| `split-text`, `install` | listed but not imported | – |
Dev: `@wordpress/*` packages, `@wordpress/scripts ^27.9.0`, `eslint-webpack-plugin`, `gulp` + `gulp-freemius-deploy` (no gulpfile in repo).

## Bundled third-party (non-npm)
- `public/js/jquery.textillate.min.js` (Textillate + Lettering.js, MIT) → handle `textillate` (dep jquery).
- `public/css/animate.min.css` (Animate.css 4.1.1) → handle `animate`.
- `assets/css/font-awesome.min.css` + `assets/webfonts/` (FA 6.4.2) → handle `fontAwesome` (dashboard).
- `assets/webfonts/Anybody-VF.woff2` (Anybody variable font v1.110, SIL OFL 1.1; Etcetera-Type-Co/Anybody `old/variable/Anybody[slnt,wdth,wght].woff2`, sha256 `5cea846c…a25f`). It is referenced from `src/style.scss` and emitted by the build as `build/fonts/Anybody-VF.<hash>.woff2`. The license is in `Anybody-OFL.txt` and credited in `readme.txt`.
- `assets/js/fs.js` (Freemius checkout) → handle `fs`.

## bpl-tools imports (sibling folder `../bpl-tools`, relative paths)
| Import | From file |
|---|---|
| `Label, Background, ColorControl, BtnGroup, Typography, HelpPanel` | `bpl-tools/Components` |
| `BorderControl, SpaceControl` | `bpl-tools/Components/Deprecated` |
| `tabController` | `bpl-tools/utils/functions` |
| `AdvertiseCard` | `bpl-tools/ProControls` |
| `mobileBreakpoint, tabBreakpoint` | `bpl-tools/utils/data` |
| `getBackgroundCSS, getBorderCSS, getMultiShadowCSS, getSpaceCSS, getTypoCSS, isValidCSS` | `bpl-tools/utils/getCSS` |
| `Welcome, Demos, Pricing, FeatureCompare, OurPlugins, Settings, Header, DealPage`, `Admin/style.scss` | `bpl-tools/Admin/*` |
The build fails if `bpl-tools` isn't checked out next to this plugin. bpl-tools is also a git repo (`https://github.com/bPlugins/bpl-tools`) shared by many products.

## Lint config (`.eslintrc.js`)
`eslint:recommended` + `plugin:react/recommended`; globals `wp, jQuery, Swiper, LottieInteractivity, Plyr, Chart`; warns on console, unused vars (`^__` ignored), object-shorthand; prop-types / react-in-jsx-scope off.

## Release
- `readme.txt` has a `== Source Code ==` section (public repo with a release-tag note + bpl-tools repo + freemius-lite repo + freemius-checkout-js + build steps), which WordPress.org requires because `build/` is minified. Keep it accurate if the build process or repo URL changes.
- Bump version in `plugin.php` (header + `ATB_VERSION` fallback), `readme.txt` Stable tag + changelog, and `dashboard/utils/data.js` `changelogs`.
- `npm run build` → zip (repo contains `animated-text-block.zip`, `animated-text-block(old).zip`). Freemius deploy strips `vendor/freemius-lite` for premium (`@fs_free_only`).
- The release zip must include `uninstall.php` (plugin root, since 2026-12-05) and `assets/images/icon.svg` (promo banner icon).
- Don't ship `build-tools/`, `webpack.config.js`, `src/`, `node_modules/`, `.claude/`, dotfiles or the old zips. Plugin Check flags hidden files, zips and `.claude` when run on the dev folder.
- `webpack.config.js` adds a `pre` loader rule for `bpl-tools/Components/style.scss` → `build-tools/strip-global-editor-css.js` (see 07-styles-css.md).
- 2026-12-05: a production `npm run build` was run, so `build/` is now production: minified, no `.map` files and no `*.LICENSE.txt`.

## GSAP removed (2026-12-05)
- `gsap` was uninstalled (`npm uninstall gsap`); `package.json` / `package-lock.json` no longer list it.
- The Wave Reveal / Zoom / Swaying animations now run on `src/utils/motion.js` (own code, GPL) through `src/utils/themeAnimations.js`.
- A production build (verified into the scratchpad) contains no GSAP code; `view.js` dropped from ~88 KB to ~39 KB. The only "gsap" text left is the block attribute name `gsapAnimation` (kept — renaming would break saved blocks) and old changelog text.
- `build/` has since been regenerated with a production `npm run build` (2026-12-05, technical issues follow-up).
