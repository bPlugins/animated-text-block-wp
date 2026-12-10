# 09 — Build, Dependencies, i18n

## npm scripts (`package.json`)
| Script | Command |
|---|---|
| `start` | `wp-scripts start --webpack-copy-php` (watch) |
| `build` | `wp-scripts build --webpack-copy-php` |
| `lint` | `eslint src` |
| `lint:css` / `lint:js` / `format` | wp-scripts |
| `i18n-pot` | `wp i18n make-pot . languages/animated-text-block.pot --exclude="src"` (until 2026-12-10 it also copied the .pot to an empty `animated-text-block-en_US.po`; those en_US .po/.mo/.json files were deleted, `languages/` holds only the .pot) |
| `i18n-json` / `i18n-mo` / `i18n` | make-json / make-mo / all three |
| `plugin-zip` | `wp-scripts plugin-zip` |
| `bundle` | lint + build + i18n |

Since 2026-12-06 the i18n scripts use the `animated-text-block` domain (same as the code). The legacy `animated-text*` files and the misnamed `animated-text-block-animated-text-en_US-*.json` were deleted from `languages/` (WP never loaded them).

## webpack (`webpack.config.js`)
- Spreads `@wordpress/scripts` default config; entries = default (from `src/block.json`: `index`, `view`) + `dashboard` (`./dashboard/admin.js`), `shortcode-js` (`./dashboard/post.js`, which imports `post.scss`). The CSS-only entry `shortcode-style` (`./dashboard/post.scss`) was removed on 2026-12-10 (WP.org review LIB-4): wp-scripts made an empty `shortcode-style.js` for it.
- Removes the RTL CSS plugin (filters plugin with filename `[name]-rtl.css`).
- Adds `eslint-webpack-plugin`.
- Pre-loaders added 2026-12-10 (WP.org review): `build-tools/free-edition-loader.js` (bpl-tools Header/Demos/Overview/Welcome/Welcome-Overview: `isPremium` → `false`; build fails if `isPremium` is not destructured exactly once) and `build-tools/settings-defaults-loader.js` (bpl-tools Settings default cleanup list → `[]`; deleted again the same day, when the dashboard stopped importing bpl-tools Settings). `strip-unused-css-rules-plugin.js` now strips `.labelPro`, `.planBadge.isPro`, `.bPlVideoModal` and the Danger Zone classes (`.dangerZone`, `.dangerBadge`, `.cleanupList`, `.cleanupLabel`, `.settingsWarn`, `.settingsConfirmModal`).
- `build-tools/no-our-plugins-loader.js` (2026-12-10): pre-loader on bpl-tools `Admin/Header/index.js`, `displayOurPlugins` → `false` (build fails if it is not destructured exactly once); `.linkButton` added to the CSS strip list.
- `.distignore` (2026-12-10) also leaves out `/package-lock.json`.
- Minifier (2026-12-10): two `TerserPlugin`s. All files except `dashboard.js` as before (licence comments kept, no `*.LICENSE.txt`; `index.js`/`view.js` byte-identical to the earlier build). `dashboard.js` also gets `compress.inline: 1`: with full inlining, react-router's `dedupe(h)` became `(f=h,[...new Set(f)])`, which the PHP JS parser of `wp i18n make-pot` (also used by translate.wordpress.org) rejects ("Could not parse file build/dashboard.js: Unexpected: new"), so no dashboard string reached the .pot (already true for the 1.3.0 build; the committed .pot was older). Check after a build: `wp i18n make-pot . languages/animated-text-block.pot --exclude="src" --debug` must not print "Could not parse".
- Adds `webpack.NormalModuleReplacementPlugin` (2026-12-06, compliance checklist): `bpl-tools/Components/CustomCodeEditor/CustomCodeEditor.js` → `build-tools/stub-custom-code-editor.js` (an empty component). The block never renders the Ace code editor, but the bpl-tools Components barrel bundled Ace, its snippets and htmlhint (with a cdnjs html5shiv URL string) into `build/index.js`; the editor script went from 1.22 MB to 319 KB. Same approach as services-section and b-chart.
- Adds a small inline plugin `AtbAssetPhpGuard` (2026-12-06, WP.org #31): at `PROCESS_ASSETS_STAGE_REPORT` it rewrites every generated `*.asset.php` from `<?php return array(...)` to `<?php if ( ! defined( 'ABSPATH' ) ) { exit; } return array(...)`. WordPress includes these files with ABSPATH defined, so they return the same array.
- Adds `StripUnusedCssRulesPlugin` (`build-tools/strip-unused-css-rules-plugin.js`, 2026-12-07, copy of services-section's): after minification it drops CSS rules whose every selector contains `.labelPro` (the bpl-tools Pro badge, never rendered by ATB: `build/index.js` has no `labelPro`). Result: `build/index.css` = the 4f63ee3 build minus exactly 2 rules (`margin-left:auto`); everything else byte-identical.
- **Reproducing the block build with bpl-tools 4f63ee3** (bpl-tools is at v2.0.0 now): `git -C ../bpl-tools archive 4f63ee3` into a scratch `plugins/bpl-tools`, copy the plugin next to it, junction both `node_modules`, and build through a scratch wrapper config that sets `resolve.symlinks: false` (otherwise webpack module ids change because the junction resolves to another path). This reproduced `index.js`/`view.js`/`view.css` byte-for-byte on 2026-12-07.
- Adds a `pre` loader rule (2026-12-10): `bpl-tools/Admin/(Pricing|FeatureCompare)/index.js` → `build-tools/bundled-product-loader.js` (replaces the api.bplugins.com `fetch()` with the bundled product data; the build fails if the fetch is not found exactly once).
- Adds a second `pre` loader rule: `bpl-tools/Admin/style.scss` → `build-tools/strip-admin-remote-css.js` (2026-12-06, WP.org #4/#10/#35). It removes the Google Fonts `@import` (Lato/Roboto) and the `.notice, .fs-notice, … {display:none!important}` rule that hid all admin notices on the dashboard. bpl-tools is not changed. bpl-tools v2.0.1 dropped both parts itself, so with it the loader changes nothing (kept as a safety net for an older bpl-tools). Since 2026-12-09 it warns only when a part is still in the file (`present` test: `fonts.googleapis.com` / `.fs-notice,`) but its exact rule no longer matches; a part bpl-tools already removed gives no warning.
- `optimization.minimizer`: a single `TerserPlugin({ extractComments: false, terserOptions.format.comments: /@license|@preserve|^!/i })`. License banners (e.g. GSAP, RequireJS text) stay **inline** in the minified JS, so production builds no longer write `build/*.js.LICENSE.txt` (added 2026-12-05). This replaces the wp-scripts default optimization, so there are no splitChunks overrides (same as the earlier `optimization: {}`).

## Build outputs (`build/`, committed)
| File | From | Loaded by |
|---|---|---|
| `block.json`, `render.php` | copied from src | `register_block_type` |
| `index.js/.css/.asset.php` | `src/index.js` (+ editor.scss, bpl-tools styles) | block editorScript/editorStyle |
| `view.js/.css/.asset.php` | `src/view.js` + `style.scss` | block viewScript/style |
| `dashboard.js/.css` | `dashboard/admin.js` (+ `dashboard/fonts.scss`) | Help & Demos page |
| `fonts/lato-*.woff2`, `fonts/roboto-100-900-*.woff2` (13 files) | `assets/webfonts/` via `dashboard/fonts.scss` | dashboard.css (local Lato 700/900 + Roboto variable 100–900, same files/unicode ranges as the former Google Fonts CSS) |
| `shortcode-js.js`, `shortcode-js.css` (was `shortcode-style.css` + an empty `shortcode-style.js` until 2026-12-10; CSS byte-identical) | dashboard/post.* | CPT screens |
| `bpl-icons-bootstrap.js`, `bpl-icons-fontawesome.js`, `bpl-icons-lucid.js` | lazy chunks from bpl-tools IconLibrary | only if requested |
| (no `*.map`) | production build | – |

## Runtime JS dependencies
| Package | Version | Use |
|---|---|---|
| `immer` | ^10.1.1 | `themeSwitch` |
| `react-router-dom` | ^7.18.7 (installed 7.18.7; was ^7.1.5 until 2026-12-10, WP.org review LIB-1) | dashboard HashRouter. Bundled with `cookie` 1.1.1 and `set-cookie-parser` 2.7.3; 7.18 no longer pulls in `turbo-stream` |
Dev: `@wordpress/*` packages, `@wordpress/scripts ^27.9.0`, `eslint-webpack-plugin`. Removed 2026-12-10 (WP.org review LIB-4, `npm uninstall`; lockfile lost 74 packages, no other version changed): `split-text` and `install` (never imported) and `gulp` (no gulpfile). `gulp-freemius-deploy` was removed from package.json/package-lock.json on 2026-12-06 (`npm uninstall --package-lock-only`).

## Bundled third-party (non-npm)
- ~~`public/js/jquery.textillate.min.js`~~ (Textillate 0.4.1 MIT + Lettering.js WTFPL, handle `animated-text-block-textillate`, dep jquery): **removed 2026-12-10** (WP.org review LIB-2: both unmaintained). The Default theme now runs on own code, `src/utils/defaultAnimation.js` (in `index.js`/`view.js`, +1.4 KB to view.js), so the block needs no jQuery. History: the Lettering part had a local escape patch since 2026-12-06 (#18), and for a few hours on 2026-12-10 it was Lettering 0.7.0 with the aria attributes left out (LIB-1).
- `public/css/animate.min.css` → handle `animated-text-block-animate` (version `ANIMATED_TEXT_BLOCK_VERSION`). Since 2026-12-10 it is **Animate.css 4.1.1 `animate.compat.css`** (latest, MIT, 70,607 bytes; WP.org review LIB-1). The compat build keeps the unprefixed class names (`.animated` + `.fadeInLeftBig` …) that Textillate adds, so no prefix is needed. Until 2026-12-10 it was the 2012 Animate.css (Dan Eden) that ships with Textillate 0.4.x (56 keyframes, licence header added 2026-12-06).
  What changed for the Default theme (the user chose "use 4.1.1, accept the new look"):
  - Of the 53 effects in `src/utils/options.js`, 20 look the same (including the defaults `fadeInLeftBig` / `rollOut`). 33 look different: bounce, tada, pulse, flip, flipInX/Y, flipOutX/Y, fadeIn/Out Up/Down/Left/Right (move ~25–29 px further), bounceIn/Out, bounceIn/Out Up/Down/Left/Right, rotateIn and rotateIn/Out UpLeft/DownLeft/DownRight.
  - `shake` is `shakeX` in 4.x. `src/utils/config.js` maps it (`RENAMED_EFFECTS`) only when building the Default animation options, so saved blocks keep `inEffect`/`outEffect: "shake"` and still shake.
  - Animation length: 4.x gives bounceIn, bounceOut, flipOutX and flipOutY a 0.75 s duration, so these 4 run ~0.25–0.5 s shorter per letter; the rest keep 1 s (`.animated` default). Event order, looping and the 2 s hold are unchanged (61 effect runs checked).
  - 4.x has `@media (prefers-reduced-motion: reduce)` (1 ms animation, 1 iteration): visitors with "reduce motion" on see the text without the movement.
  - The 2012 file had a global `body{-webkit-backface-visibility:hidden}`. It is gone, so on pages with the block Chrome draws the page's normal text with its usual anti-aliasing again (glyph edges differ by a few pixels; no layout or position change; measured: adding only that rule back makes the page pixel-identical to the old one).
- ~~Font Awesome~~ (`assets/css/font-awesome.min.css` + `assets/webfonts/fa-*.woff2`, handle `animated-text-block-font-awesome`, a dependency of the `animated-text-block-view` style on the Help & Demos page): **removed 2026-12-10** (WP.org review LIB-4). No ATB screen rendered a Font Awesome icon (the built JS/CSS contain no `fa-` class; the only `fa fa-*` classes were in the unused `helpfulLinks` of `src/utils/options.js`, deleted too). About 340 KB less. History: 6.4.2 with `.ttf` fonts, then 7.3.1 woff2 for a few hours on 2026-12-10 (LIB-1).
- `assets/webfonts/lato-{700,900}-{latin,latin-ext}.woff2`, `roboto-100-900-{cyrillic-ext,cyrillic,greek-ext,greek,math,symbols,vietnamese,latin-ext,latin}.woff2` + `Lato-OFL.txt`, `Roboto-OFL.txt` (2026-12-06): downloaded once from the Google Fonts CSS that bpl-tools' admin stylesheet imported (`css2?family=Lato:wght@700;900&family=Roboto:wght@100..900&display=swap`); `dashboard/fonts.scss` repeats Google's @font-face rules with local URLs. Dashboard only. These `.woff2` copies (and `Anybody-VF.woff2`) are only webpack sources: since 2026-12-08 they are left out of the release zip (`.distignore`: `/assets/webfonts/*.woff2` until 2026-12-10, since then the files by name); the plugin loads the `build/fonts/` copies. The `*-OFL.txt` files and the Font Awesome `fa-*.woff2` (`.ttf` until 2026-12-10) still ship.
- Dashboard images (2026-12-06, so the dashboard loads no remote images; `pluginUrl` comes from `data-info`): logo + Pricing logo = the existing `assets/images/logo.png` (byte-identical to what Chromium receives from `ps.w.org/animated-text-block/assets/icon-128x128.png`: a 256×256 animated PNG; ps.w.org sends `Vary: User-Agent` and curl gets a static 128×128 file instead), Welcome thumbnail = new `assets/images/animated-text-block.png` (byte-identical to the bplugins.com product image). The unused `media.banner` entry was dropped.
- `assets/webfonts/Anybody-VF.woff2` (Anybody variable font v1.110, SIL OFL 1.1; Etcetera-Type-Co/Anybody `old/variable/Anybody[slnt,wdth,wght].woff2`, sha256 `5cea846c…a25f`). It is referenced from `src/style.scss` and emitted by the build as `build/fonts/Anybody-VF.<hash>.woff2`. The license is in `Anybody-OFL.txt` and credited in `readme.txt`.

## bpl-tools imports (sibling folder `../bpl-tools`, relative paths)
| Import | From file |
|---|---|
| `Label, Background, ColorControl, BtnGroup, Typography, HelpPanel` | `bpl-tools/Components` |
| `BorderControl, SpaceControl` | `bpl-tools/Components/Deprecated` |
| `tabController` | `bpl-tools/utils/functions` |
| `AdvertiseCard` | `bpl-tools/ProControls/AdvertiseCard` (since 2026-12-06; importing the ProControls index pulled the unused Pro-control CSS into `build/index.css`) |
| `mobileBreakpoint, tabBreakpoint` | `bpl-tools/utils/data` |
| `getBackgroundCSS, getBorderCSS, getMultiShadowCSS, getSpaceCSS, getTypoCSS, isValidCSS` | `bpl-tools/utils/getCSS` |
| `Welcome, Demos, Pricing, FeatureCompare, Header`, `Admin/style.scss`, `Admin/Settings/style.scss` (OurPlugins and Settings no longer imported since 2026-12-10) | `bpl-tools/Admin/*` |
The build fails if `bpl-tools` isn't checked out next to this plugin. bpl-tools is also a git repo (`https://github.com/bPlugins/bpl-tools`) shared by many products.

## Lint config (`.eslintrc.js`)
`eslint:recommended` + `plugin:react/recommended`; globals `wp, jQuery, Swiper, LottieInteractivity, Plyr, Chart`; warns on console, unused vars (`^__` ignored), object-shorthand; prop-types / react-in-jsx-scope off. Since 2026-12-09 `npm run build` and `npx eslint src dashboard` report 0 warnings (the 24 ESLint warnings — 22 unused variables in `Settings.js`, 2 `console` calls in `dashboard/post.js` — and the 2 `strip-admin-remote-css` warnings were cleared).

## Release
- `readme.txt` has a `== Source Code ==` section (public repo + bpl-tools repo: since 2026-12-07 every file in `build/` is built with bpl-tools v2.0.0, earlier the block files used 4f63ee3; freemius-checkout-js no longer bundled since 2026-12-07), which WordPress.org requires because `build/` is minified. Keep it accurate if the build process or repo URL changes.
- Bump version in `plugin.php` (header + `ANIMATED_TEXT_BLOCK_VERSION` fallback), `readme.txt` Stable tag + changelog, and `dashboard/utils/data.js` `changelogs`.
- `npm run build` → zip (repo contains `animated-text-block.zip`, `animated-text-block(old).zip`). There is no `vendor/` folder any more (Freemius-lite removed 2026-12-06).
- `uninstall.php` was removed on 2026-12-10 (it was in the zip from 2026-12-05). (`assets/images/icon.svg`, the promo banner icon, was deleted on 2026-12-06.)
- Since 2026-12-06 `.distignore` ships `src/`, `dashboard/`, `build-tools/`, `package.json` and `webpack.config.js` (Guideline 4); never ship `node_modules/`, `.claude/`, dotfiles, maps or zips. Plugin Check flags hidden files, zips and `.claude` when run on the dev folder.
- `webpack.config.js` adds `pre` loader rules for `bpl-tools/Components/style.scss` → `build-tools/strip-global-editor-css.js` (see 07-styles-css.md) and `bpl-tools/Admin/style.scss` → `build-tools/strip-admin-remote-css.js`, plus the `AtbAssetPhpGuard` plugin (see above).
- 2026-12-05: a production `npm run build` was run, so `build/` is now production: minified, no `.map` files and no `*.LICENSE.txt`.

## GSAP removed (2026-12-05)
- `gsap` was uninstalled (`npm uninstall gsap`); `package.json` / `package-lock.json` no longer list it.
- The Wave Reveal / Zoom / Swaying animations ran on `src/utils/motion.js` through `src/utils/themeAnimations.js`. On 2026-12-10 `motion.js` was deleted (it reproduced GSAP's internals, WP.org review LIC-1) and replaced by `src/utils/animationKit.js` (see 05-themes.md); view.js 39.5 KB → 23 KB, index.js 208.6 KB → 192 KB, same dependencies.
- A production build (verified into the scratchpad) contains no GSAP code; `view.js` dropped from ~88 KB to ~39 KB. The only "gsap" text left is the block attribute name `gsapAnimation` (kept — renaming would break saved blocks) and old changelog text.
- `build/` has since been regenerated with a production `npm run build` (2026-12-05, technical issues follow-up).
