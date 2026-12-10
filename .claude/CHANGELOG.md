# Knowledge-base changelog

Record every task done on the plugin here (newest first): date, request summary, files changed, docs updated.

## 2026-12-10: TRL-4 unused `.pro-tag` CSS removed
- **Request:** fix WP.org review TRL-4 ("Unused .pro-tag CSS") and test.
- **Change:** `src/utils/panel/style.scss`: deleted the `.theme-name .pro-tag { … }` block (purple uppercase "PRO" pill, leftover from the Pro theme picker). Nothing else.
- **Build:** `npm run build` OK. Only `build/index.css` changed (exactly that one rule, −219 bytes) and the `index.asset.php` version hash; every other build file is byte-identical. `animated-text-block.zip` rebuilt (it was missing from the folder again before this step): 38 files, only `build/index.css` and `build/index.asset.php` differ.
- **Tests (Playwright, editor on WP 7.2, before vs after):** toolbar shows the same 4 buttons, each saves the same theme (`default`, `type2`, `type3`, `type4`), no "More Styles" button (4 themes ≤ `visibleCount` 5), 0 `.pro-tag` elements, 0 console errors. `.pro-tag` CSS rules 2 → 0 (editor page + canvas iframe). Toolbar screenshots and test-only popover markup pixel-identical; only a hand-added `pro-tag` span (never rendered by the plugin) lost the purple pill. Plugin Check on the zip: no errors. Test session token removed afterwards.
- **Docs updated:** docs/07 (theme switcher section: no PRO label / `.locked` / `.pro-tag`), docs/10 (Resolved).

## 2026-12-10: RDM-1 free vs Pro lists made correct and identical (readme = Feature Comparison)
- **Request:** fix WP.org review RDM-1 (the Feature Comparison, the Welcome card and the readme Pro list misdescribed free vs Pro). The readme and the Feature Comparison must show the same lists; nothing else.
- **One list, 3 places:**
  - Free, 12 items:
    - 4 animation styles
    - quick style switcher
    - Loop, character/word, In effects/sequence and Out effects/sequence (Default style)
    - multiple sentences (Wave Reveal, Zoom)
    - prefix/suffix
    - text alignment
    - background/typography/colours/padding/border
    - shortcode
    - Replay
  - Pro-only, 14 items:
    - 7 more themes (Themes 1 and 5–10)
    - Highlight, Text Scroll and Modern Effects styles
    - Trigger & Playback
    - speed, repeat delay, auto repeat, text shadow, random colour, 3D perspective, oscillation, max-width
    - priority support
  - Removed from the Pro lists because they were free or vague:
    - "Custom Fonts, Colors & Styles"
    - "ShortCode" (it was a Pro-only row)
    - "Multiple Pre-Designed Animation Themes", "Advanced Smooth Text Animations", "Premium Animation Effects", "Extra Layouts & Visual Effects"
    - readme "Updates"
- **Changed files:**
  - `dashboard/utils/product-17879.json`: only the 2 `features` arrays; prices and ids unchanged (checked).
  - `readme.txt`:
    - "= Features =" and "= Pro Features =" rewritten with exactly those titles;
    - a 1.3.1 changelog "Fixed" line.
  - `dashboard/utils/data.js`:
    - imports the JSON; `proFeatures` = the Pro-only titles from it;
    - chips Wave Reveal/Zoom/Swaying/Looping (were Typing/Looping/10+ Themes);
    - Getting Started step 3 "Choose from 4 animation styles (10 more in Pro) and pick the effects" (was "10+ animation themes … tune speed");
    - a changelog "Fixed" line.
  - `dashboard/utils/bundledProduct.js`: comment.
  - `build/dashboard.js` rebuilt (production); all other build files byte-identical to the LIB-4 build.
  - `animated-text-block.zip` rebuilt (38 files). It had been deleted at 15:43, not by this work.
- **Tests (`scratchpad/rdm1/check.cjs`, real Chromium, reads the readme lists):**
  - Feature Comparison: 26 rows = readme Features + Pro Features (same text, same order); Free ✓ exactly on the 12 free rows; Pro ✓ on all; "Pro only" tag exactly on the 14.
  - Pricing: lists all 14 Pro features and no free one.
  - Welcome: the Pro card = the 14 in the same order, no free feature as Pro, no "10+"/"Typing", step 3 text correct.
  - 0 console errors, 0 failed requests. The only off-site requests are WordPress core's admin-bar gravatar and emoji SVG.
  - Screenshots checked: `scratchpad/rdm1/feature-comparison.png`, `welcome.png`, `pricing.png`.
  - Plugin Check on the zip: no errors.
- **Not changed (outside the request):**
  - bpl-tools' default Feature Comparison banner text "get every feature, future updates, and priority support";
  - the 1.2.6 changelog entries about Pro styles.
- **Docs updated:** docs/08.

## 2026-12-10: LIB-4 unused Font Awesome, empty build file, unused npm packages removed
- **Request:** fix WP.org review LIB-4 and test; do not touch SVN.
- **Changed files:**
  - Font Awesome:
    - deleted `assets/css/font-awesome.min.css` and `assets/webfonts/fa-{brands-400,regular-400,solid-900}.woff2` (`git rm`, about 340 KB);
    - `plugin.php`: the `animated-text-block-font-awesome` registration is removed, and the `animated-text-block-view` style has no dependencies;
    - `src/utils/options.js`: the unused `helpfulLinks` (the only `fa fa-*` classes) is removed;
    - `.distignore`: comment updated.
  - Empty build file:
    - `webpack.config.js`: the CSS-only `shortcode-style` entry is removed;
    - `dashboard/post.js` imports `./post.scss`, so the CSS is built as `build/shortcode-js.css` (byte-identical to the old `shortcode-style.css`);
    - `plugin.php` enqueues `build/shortcode-js.css` (same handle `animated-text-block-shortcode`);
    - `build/shortcode-style.{js,css,asset.php}` are gone (the build cleans `build/`).
  - npm: `npm uninstall split-text install gulp`.
    - `package.json`: dependencies are immer and react-router-dom; devDependencies are `@wordpress/*` and eslint-webpack-plugin.
    - `package-lock.json`: 74 packages removed, 0 added, 0 version changes.
  - `readme.txt`: the Font Awesome credit is removed. The 1.3.1 changelog line "Updated Font Awesome" became 2 "Removed" lines.
  - `dashboard/utils/data.js`: the same changelog change.
  - `build/` production build: index.js, view.js and all block CSS are byte-identical to the LIB-2 build; dashboard.js differs only in the changelog text.
  - `animated-text-block.zip`: 38 files (was 44), no empty file, 752 KB.
- **Tests:**
  - Admin capture before/after (`atb-lib4-A` vs `atb-lib4-B`), `compare.cjs`: 0 diffs.
  - Screenshots:
    - plugins row, the Animated Text list and Add New are pixel-identical;
    - the dashboard tabs differ only in the animated logo, the pulsing "Plugin Active" dot and the new changelog line on Welcome.
  - Help & Demos (all 5 tabs):
    - 0 Font Awesome requests and 0 `fa-*` elements;
    - fonts loaded: dashicons, Lato, Roboto;
    - 0 HTTP errors and 0 console errors.
  - Animated Text list: `shortcode-js.css` + `.js` load and `.bPlAdminShortcode` keeps `position:relative; display:inline-block`. Clicking the shortcode shows "Copied Successfully!". Tested with a temporary published post, deleted afterwards.
  - Plugin Check on the zip: no errors.
- **Not done (user's SVN step):** files still in SVN trunk (1.3.0) that the plugin no longer has:
  - `uninstall.php`
  - `public/js/jquery.textillate.min.js`
  - `languages/animated-text-block-en_US.po`, `.mo` and the 2 `animated-text-block-en_US-*.json` files
  - `assets/webfonts/fa-brands-400.ttf`, `fa-regular-400.ttf`, `fa-solid-900.ttf`
  - `assets/webfonts/Anybody-VF.woff2`, `lato-*.woff2` (4), `roboto-*.woff2` (9)
  - `build/shortcode-style.js`, `build/shortcode-style.asset.php`, `build/shortcode-style.css`
  - `assets/css/font-awesome.min.css`
- **Note:** a running `npm start` watcher still has the old webpack config (with the `shortcode-style` entry). Restart it, or run `npm run build` before zipping.
- **Docs updated:** docs/02, 03, 07, 09 (entries, outputs, npm deps, bundled third-party), 10 (dead code + Resolved).

## 2026-12-10: LIB-2 Textillate and Lettering replaced by own code
- **Request:** fix WP.org review LIB-2 ("Textillate and Lettering unmaintained"), test old users' style, functionality and UI, and report.
- **Changed files:**
  - New `src/utils/defaultAnimation.js`: written for ATB (not a port), with no jQuery. It keeps the Default theme's behaviour: word/letter spans, the Animate.css `animated <effect>` classes, a 75 ms step (sync 50 ms, shuffle, reverse), waiting for `animationend`, the In/Out visibility rules, the 2 s hold and the loop.
  - `src/utils/config.js`: `textillateConfig()` → `defaultAnimationOptions()`.
  - `src/Components/Backend/Themes/Default.js`: uses it; no jQuery.
  - `src/block.json`: `animated-text-block-textillate` removed from `editorScript` and `viewScript`.
  - `plugin.php`: its `wp_register_script` removed.
  - `public/js/jquery.textillate.min.js` deleted (`git rm`; the LIB-1 Lettering 0.7.0 edit goes with it).
  - `readme.txt`: 1.3.1 changelog "Improved" line replaces the Lettering update line; the Textillate/Lettering credit was removed and the Animate.css credit no longer names Textillate.
  - `dashboard/utils/data.js`: same changelog change; the Default demo text no longer says "textillate".
  - `build/` production rebuild: view.js 23,029 → 24,494 bytes, no `jQuery`; `view.asset.php` deps are react and react-dom.
  - `animated-text-block.zip` rebuilt (44 files).
- **Tests:**
  - Side-by-side harness `lib2/eq.cjs`: the old Textillate file and the new module run on the same page with Animate.css 4.1.1. It records every class/style change and DOM rebuild for 11 s.
    - 20 scenarios: char/word, default/sync/reverse/shuffle, loop off, flash/flash, bounceIn/hinge, shake/wobble, double space, empty, edge spaces, HTML-like text, emoji, Bengali, one letter, pulse/bounceOut.
    - Same trace and same mount/end HTML in all of them.
    - Timing within 2–33 ms. Variation only comes from frame noise when 27 animations end together, or when bounceIn's 750 ms end ties with a start.
    - Shuffle: the same events over one full cycle, and the 2nd round starts at 7509 vs 7508 ms.
    - Also run against HEAD's file (Lettering 0.6.1): same result.
  - Chromium AX tree: same text read as before.
  - Site capture (`atb-lib2-B`) vs LIB-1 state (`atb-lib1-B`), `compare.cjs`: computed styles, rects, editor states and admin are unchanged. The only diffs are the expected ones:
    - the hidden `ul.texts`/`li.current` classes are gone;
    - jQuery, jQuery Migrate and Textillate are no longer enqueued on pages 5/241.
  - Full-page screenshots outside the block are pixel-identical; tablet shows the known y≈1006 capture noise. 0 console errors, 0 failed requests.
  - Editor (`lib2/editor.cjs`): fast setting changes, type2↔default and loop off/on always leave exactly one holder span and the right pieces, with 0 errors.
  - Plugin Check on the zip: no errors.
- **Docs updated:** README (engines), docs/01, 02, 03, 04, 05 (Default section rewritten), 09 (bundled third-party), 10 (Resolved + notes).

## 2026-12-10: LIB-1 libraries updated (Animate.css 4.1.1, Lettering.js 0.7.0, React Router 7.18.7)
- **Request:** update the 3 libraries named by WP.org review LIB-1 to their latest versions and test old users' style, functionality and UI. User decision on Animate.css: "Use 4.1.1, accept new look".
- **Changed files:**
  - `public/css/animate.min.css`: Animate.css 4.1.1 `animate.compat.css` (unprefixed class names, MIT header). Replaces the 2012 file, which had a global `body{-webkit-backface-visibility:hidden}`.
  - `public/js/jquery.textillate.min.js`: Lettering part is now 0.7.0. ATB patches: text escaped; the 0.7.0 `aria-hidden`/`aria-label` are not added. Textillate part unchanged.
  - `src/utils/config.js`: `RENAMED_EFFECTS = { shake: 'shakeX' }`, used only for the Textillate options; saved attributes keep `shake`.
  - `package.json` / `package-lock.json`: `react-router-dom` ^7.18.7.
  - `readme.txt`: 1.3.1 changelog (2 "Updated" lines), Third-Party credits (versions, Lettering patch note, React Router deps).
  - `dashboard/utils/data.js`: same changelog lines.
  - `build/` production rebuild (`view.js`/`index.js` contain `shake:"shakeX"`; `dashboard.js` has router 7.18.7); `animated-text-block.zip` rebuilt (45 files, all equal to disk).
- **Tests:**
  - Effects (Chromium, every effect in `options.js`): 20 of 53 identical to the 2012 file, 33 move differently (intended).
  - Textillate run (61 effect runs, old vs new): same event order, all loop, no errors. Shorter only for bounceIn, bounceOut, flipOutX, flipOutY (0.75 s in 4.x).
  - Lettering 0.7.0: span DOM and letter positions identical to 0.6.1; HTML-like text stays text.
  - Accessibility tree: identical to old after the aria patch. Unpatched 0.7.0 exposed no text.
  - Site capture vs HEAD with `compare.cjs`, editor + frontend + admin: 0 diffs.
  - Full-page pixels outside the block differ only in text anti-aliasing. Adding just the old body rule back gives 0 differing px, so the cause is that rule's removal.
  - Dashboard on React Router 7.18.7: all routes; `#/our-plugins` and unknown → Welcome; hash navigation and Back; 0 console errors.
  - Plugin Check (`--include-experimental`) on the zip: no errors.
- **Not caused by this change:** the Settings screenshot shows "Google Fonts OFF" versus ON in `atb-v5`. That capture set the option to 1 on purpose; the site's real value is unset/0.
- **Docs updated:** docs/05 (Default theme effect note), docs/09 (runtime deps, bundled third-party), docs/10 (compliance note struck, Resolved entry, 2026-12-08 note).

## 2026-12-10: STD-5 items 1 and 2 fixed (hard-coded wp-admin URLs)
- **Request:** fix STD-5 points 1 (`dashboard/utils/data.js:45`) and 2 (`src/utils/data.js:11`) and test. Point 3 (SVN `trunk/uninstall.php`) is a deploy step, not done.
- **Changed files:** `dashboard/utils/data.js` (`startButton.url` = `${adminUrl}post-new.php?post_type=animated-text-block`), `src/utils/data.js` (unused `pricingPage` export deleted), `src/Components/Backend/Settings/Settings.js` (commented-out `ProModal` block that referenced it deleted), `build/dashboard.js` rebuilt, `animated-text-block.zip` rebuilt (also carries the readme Source Code links change).
- **Build:** `index.js`/`view.js` byte-identical to the LIC-1 build (`pricingPage` was already tree-shaken); `dashboard.js` differs from HEAD only in the Start Now URL and the LIC-1 changelog line; CSS unchanged.
- **Tests:** Playwright on the local site: Start Now on the dashboard default page and `#/welcome` → `http://close-plugins.local/wp-admin/post-new.php?post_type=animated-text-block`, opens the Animated Text editor (post type `animated-text-block`), no console error; the old link resolved to `/wp-admin/wp-admin/post-new.php…` = HTTP 404. Plugin Check on the zip: no errors. Test auto-drafts 441/442 and the session removed.
- **Note:** a `wp-scripts start` watcher was running on the plugin and rewrites `build/` as a development build when sources change; run `npm run build` (production) before zipping/committing.
- **Docs updated:** docs/08, 10 (Resolved).

## 2026-12-10: LIC-1 fixed — the GSAP-derived `motion.js` replaced
- **Request:** fix review item LIC-1 (`src/utils/motion.js` was a GSAP-core port while its header said "Original code") and test that old users' style, functionality and UI stay the same.
- **Changed files:** `src/utils/motion.js` deleted; new `src/utils/animationKit.js` (shared rAF loop `onFrame`, easing formulas, `progress`/`cyclePosition`, colour parse/mix, transform/opacity writers); `src/utils/themeAnimations.js` rewritten: Wave Reveal, Zoom and Swaying compute each element's look from elapsed time (no timeline/tween engine), same exported functions and arguments, components unchanged. Swaying builds its char spans with `createElement`/`textContent` instead of `innerHTML`. `readme.txt` + `dashboard/utils/data.js`: 1.3.1 changelog line. `build/index.js`, `build/view.js` (+ asset files) and `build/dashboard.js` rebuilt; `animated-text-block.zip` rebuilt (same 45 files).
- **Build:** view.js 39.5 KB → 23 KB, index.js 208.6 KB → 192 KB, same script dependencies; dashboard.css, index.css, view.css, block.json, render.php byte-identical; no GSAP internals (`zTime`, `crossingStart`, lag constants) in the build.
- **Tests:** (1) jsdom side-by-side (old `motion.js` from git HEAD vs new, fake clock, seeded random), 40 scenarios: every frame within 0.0001 opacity / 0.002 px / 1 colour step / 0.0001 % font-stretch. (2) Same in Chromium with the plugin's `view.css` (computed matrices with the z origin folded in, element boxes, colours, visibility), 22 scenarios: within 0.0001 / 0.02 px, no page errors, cleanup restores the markup. (3) Site capture (`capture.cjs --only=editor,frontend`) with the HEAD build vs the new build: compare.cjs 0 diffs (68 timing notes only); type2/3/4 screenshots look the same. (4) Plugin Check on the zip: no errors. Intended differences: after a > 250 ms frame gap (hidden tab) one frame counts 16.7 ms instead of 33 ms; Wave Reveal with `animationSpeed` 0 shows the text instead of leaving it invisible (not reachable in free). Harness kept in the session scratchpad `lic1/`.
- **Docs updated:** README.md, docs/02, 05 (engine section rewritten), 09, 10 (Resolved).

## 2026-12-10: "Our Plugins" dashboard page removed
- **Request:** remove all code related to `#our-plugins` (Help & Demos > Our Plugins), then push to GitHub.
- **Changed files:** `dashboard/App.js` (no `OurPlugins` import/route; old links go to Welcome via `*`), `dashboard/utils/data.js` (`displayOurPlugins` removed; dashboard changelog 1.3.1 line), new `build-tools/no-our-plugins-loader.js` + rule in `webpack.config.js` (header link dropped from the build), `build-tools/strip-unused-css-rules-plugin.js` (`.linkButton`), `readme.txt` (WordPress.org Plugins API service entry removed, bpl-tools "External Services" line and the services intro reworded, 1.3.1 changelog line), `.pot` regenerated (−24 Our Plugins strings).
- **Build check:** `dashboard.js`/`dashboard.css` have no `our-plugins`, `OurPlugins`, `api.wordpress.org`, `plugins/info`, `wp/v2/plugins`, `.linkButton`, `bPlDashboardOurPlugins`; `index.js`/`view.js`/CSS byte-identical.
- **Tests:** admin capture vs the previous run: 0 diffs in checked fields; screenshots differ only in the header (the "Our Plugins" link and its divider gone). `#our-plugins` and `#/our-plugins` open Welcome; all 5 tabs load; no console error; no request to WordPress.org from the dashboard. Plugin Check on the zip: see the commit.
- **Docs updated:** docs/08, 09, 10.

## 2026-12-10: uninstall.php and the "Delete plugin data on uninstall" setting removed
- **Request:** remove `uninstall.php` and the code related to it, without any old-user / style / functionality / UI issue.
- **Removed:** `uninstall.php`; in `plugin.php` the `wp_ajax_animated_text_block_save_uninstall_option` hook, `saveUninstallOption()` and the `deleteDataOnUninstall`/`uninstallNonce` data-info keys; in `dashboard/utils/data.js` the same two props; `build-tools/settings-defaults-loader.js` + its webpack rule (bpl-tools Settings is no longer imported).
- **Settings page:** new `dashboard/Components/SettingsPage.js` (bpl-tools Settings look and stylesheet, hero + "Your data is protected" strip + the "Load Google Fonts" card; no Danger Zone). `dashboard/App.js` uses it. `strip-unused-css-rules-plugin.js` drops the 37 Danger Zone CSS rules.
- **Kept on purpose:** the options `animated_text_block_delete_data_on_uninstall` / `atbDeleteDataOnUninstall` in old sites' databases (not read, not deleted; Pro may use the legacy one). `GoogleFontsSetting` unchanged.
- **readme / dashboard changelog 1.3.1:** "Removed: the Delete plugin data on uninstall setting… deleting the plugin keeps its shortcodes and settings". .pot regenerated (−25 Danger Zone strings, +1).
- **Tests:** `index.js`/`view.js`/`index.css`/`view.css` byte-identical; Settings page renders hero, status strip and Google Fonts card, no Danger Zone, no console error; Google Fonts toggle off/on saved across reloads; with the old uninstall options set to 1 the page still works; removed AJAX action → 400; `is_uninstallable_plugin()` false (deleting the plugin runs nothing). Full capture vs 1.3.0 (Google Fonts on): editor, frontend, CSS, DOM, styles, animations identical; only the known intended diffs (inline Google Fonts script, no copy global, "(Pro)" demo titles) plus the Settings headings ("Load Google Fonts" instead of "Delete plugin data on uninstall"). Screenshots vs the previous 1.3.1 run: only Settings (shorter) and the Welcome changelog line. Plugin Check on the rebuilt zip: 0 errors, 0 warnings.
- **Docs updated:** CLAUDE.md, README.md, docs/01, 02, 03, 08, 09, 10.

## 2026-12-10: Services Section 78-rule review applied to ATB, Font Awesome 7.3.1, version 1.3.1
- **Request:** fix the issues found when checking the Services Section WP.org review list against ATB, update Font Awesome to the latest version, test old users / style / functionality / UI, bump the version, test again, commit to GitHub.
- **Demos (guideline 9):** `dashboard/utils/data.js` demo cards: the 11 Pro styles end in "(Pro)" (only Default, Wave Reveal, Zoom, Swaying are free), descriptions describe each animation (were video-player texts), unused `type: 'iframe'` keys removed.
- **Danger Zone:** `dashboard/App.js` passes `cleanupItems` (shortcodes with meta/revisions; settings and options), matching `uninstall.php`. New `build-tools/settings-defaults-loader.js` empties the unused bpl-tools default list ("All tracking and analytics data", taxonomy terms, layout data) in the build.
- **Pro code in the free build (TRL-4):** new `build-tools/free-edition-loader.js` (bpl-tools Header/Demos/Overview/Welcome/Welcome-Overview: `isPremium` → `false`); `strip-unused-css-rules-plugin.js` also strips `.planBadge.isPro` and `.bPlVideoModal`. Build: 0 `isPremium`, 0 `.planBadge.isPro`.
- **Prefixes (STD-7/STD-8, Plugin Check):** class `AnimatedTextBlockPlugin` → `Animated_Text_Block_Plugin`, `class_exists` wrapper removed (Plugin Check `NonPrefixedClassFound` gone: 0 errors, 0 warnings incl. experimental). `dashboard/post.js` rewritten without the global `window.copyBPlAdminShortcode` and without the dead `#ttbCopyBtn` handler; ids `animated-text-block-shortcode-{ID}` + `data-animated-text-block-id` (plugin.php column markup); same copy behaviour and CSS class.
- **Font Awesome (LIB-1):** 6.4.2 (.ttf) → **7.3.1** (latest, woff2 only) from npm `@fortawesome/fontawesome-free@7.3.1`; v4-compatibility face dropped, 6.4.2 alias `.fa-arrow-turn-right` kept. Loads only on the Help & Demos page; no ATB screen shows an FA icon. `.distignore` lists the webpack-source fonts by name so `fa-*.woff2` ship. readme credit updated.
- **Package (LIB-4):** empty en_US .po/.mo/.json deleted, `i18n-pot` script no longer copies the .pot to en_US.po, `.distignore` + `/package-lock.json`.
- **.pot:** `build/dashboard.js` could not be parsed by `wp i18n make-pot` (also in 1.3.0); `webpack.config.js` now minifies `dashboard.js` with `compress.inline: 1` (other bundles unchanged, byte-identical). Regenerated .pot: 423 strings (−5 removed Pro/tracking texts, +9 new).
- **Version 1.3.1:** `plugin.php` header + `ANIMATED_TEXT_BLOCK_VERSION`, readme Stable tag + changelog + Source Code tag link (`tree/v1.3.1`), dashboard changelog. Git tag `v1.3.1`.
- **Tests (Playwright capture vs the old 1.3.0 capture, Local site):** run 1 (fixed code, Google Fonts setting off): only intended diffs (no Google Fonts `@import` while off, the inline `window.animatedTextBlockGoogleFonts` script, no `copyBPlAdminShortcode` global, "(Pro)" demo titles, "Load Google Fonts" card); one pageerror in a synthetic state came from a timed-out first attempt and did not repeat in a re-run. Run 2 (1.3.1, setting on = old user who used a Google font): editor, frontend (3 viewports, all synthetic states), CSS, DOM, styles and animation identical to 1.3.0; only the 5 intended diffs (inline script, copy global, demo titles, settings card). Screenshots: inspector panels identical; admin differences are the intended ones, the v1.3.1 badge/changelog, and other plugins' menu items. Option migration still adds `animated_text_block_google_fonts` on first load after the class rename. No ATB entry in debug.log. Shortcode copy works (`[animated-text id=N]` selected, tooltip "Copied Successfully!"). FA 7.3.1 icons render (solid/regular/brands + alias), no 404 or console error. PHP lint OK. Plugin Check (release folder): 0 errors / 0 warnings.
- **Docs updated:** CLAUDE.md, README.md, docs/02, 03, 08, 09, 10.

## 2026-12-10: WordPress.org automated review issues fixed (Review ID AUTO-SVN … 9Dec26)
- **Request:** fix the 4 issues of the review email (issue 1 the same way as services-section: bundled product JSON), keep old users' style/functionality/UI, test.
- **User decisions:** Google Fonts: setting off by default, but a site that already shows a Google font in an ATB block starts with it on. Bundled pricing data: the API response unchanged (only `id`, `slug`, `title`, `plans` kept: the only fields the pages read; drops the S3 icon URL and sales counts).
- **Issue 1 (phoning home):** new `dashboard/utils/product-17879.json`, `dashboard/utils/bundledProduct.js`, `build-tools/bundled-product-loader.js` + rule in `webpack.config.js` (bpl-tools `Admin/Pricing` and `Admin/FeatureCompare` fetch → bundled data). Google Fonts: `plugin.php` (`googleFonts()`, `maybeAddGoogleFontsOption()`, `siteShowsGoogleFont()`, `blocksShowGoogleFont()`, `printEditorGoogleFonts()`, `saveGoogleFonts()`, view-script flag in `onInit()`, `googleFonts`/`googleFontsNonce` in dashboard data); `src/utils/googleFonts.js` (reads `window.animatedTextBlockGoogleFonts` instead of `setGoogleFonts(true)`); new `dashboard/Components/GoogleFontsSetting.js`, `dashboard/App.js`, `dashboard/utils/data.js`. readme External services: bPlugins API entry replaced by "bundled, no request"; Google Fonts entry rewritten (off by default, the setting, existing sites).
- **Issue 2:** readme select-pure link `github.com/dudyn5ky1/select-pure` (404, repo deleted) → `https://cdn.jsdelivr.net/npm/select-pure@0.6.3/` (200).
- **Issue 3:** `dashboard/utils/data.js` `proFeatures`: "multiple text lines in sequence" and "Automatically loop animations" → Highlight style / Modern effects (Pro-only, from readme). readme Pro "Auto Repeat" reworded (free Loop is included).
- **Issue 4:** `uninstall.php` Pro check via `get_plugins()`; uninstall also deletes `animated_text_block_google_fonts` (only when data deletion is on).
- **Build:** 0 warnings; `api.bplugins.com` no longer in `build/`; `fonts.googleapis.com` only in `index.js`/`view.js` (used while the setting is on) and the card text.
- **Tests:** PHP lint OK. Plugin Check (staged package, `--include-experimental`): 0 errors, 1 warning `PrefixAllGlobals.NonPrefixedClassFound` (`AnimatedTextBlockPlugin`) — also reported today for the previous zip (not from this change; not fixed, not in the email). Migration 9 cases (no font / isUploadFont false / Default / trash → 0; nested draft / block widget / published → 1; runs once). Frontend Roboto page: setting ON = old 1.3.0 build (block CSS byte-identical, same 2 Google requests); OFF = 0 Google requests, no `@import`, `font-family` still applied; no JS errors. A/B UI capture vs the 2026-12-09 HEAD capture (setting ON): 3 diffs, all intended (view-script inline flag on pages 5/241, new Settings card heading); editor states incl. typography Roboto identical; screenshots: other diffs only from the site's admin menu (services-section now active) and Plugins-row wrapping. Dashboard: Pricing $29.99/$79.99/$199.99 and Feature Comparison rows shown with no api.bplugins.com request; Pro card fixed; card toggles OFF→ON and saves; bad nonce 403; editor role 403 and no settings URL. Editor: OFF → note + "Turn on Google Fonts" link (admin) / no link (editor role), no Google request; ON → "Load Google Font" toggle, font loads. Uninstall: Pro detected with a dummy `animated-text-block-pro` folder (removed), run with deletion off changes nothing.
- **Cleanup:** test pages/auto-drafts, test editor user, session and the option removed; ATB set back to inactive (it was inactive when the tests started; services-section active, untouched).
- **Not done:** version bump (review asks for a new Version + Stable tag), zip, commit/push.
- **Docs updated:** CLAUDE.md, README.md, docs/01, 03, 08, 09, 10.

## 2026-12-09: "Tested up to" 7.2 + zip updated
- **Request:** Plugin Check on the new zip reported `outdated_tested_upto_header` (Tested up to: 7.1 < 7.2, WordPress 7.2 is current). Set it to 7.2 and update the zip; change nothing else.
- **Changed:** `readme.txt` `Tested up to: 7.1` → `7.2`. `animated-text-block.zip`: rebuilt from the user's zip with every entry copied as is (74 entries, same order, files at the zip root as before); only `readme.txt` replaced (= project file). Previous zip kept in the session scratchpad.
- **Tests:** Plugin Check `--include-experimental` on the extracted zip: "No errors found". Not tested on a WordPress 7.2 install here (the local site runs 7.1.x).
- **Not done:** the 2026-12-09 build-warning changes are still uncommitted/not pushed to GitHub (readme points reviewers there for the source).
- **Docs updated:** none needed (no doc states the "Tested up to" value except older CHANGELOG/plan entries, left as history).

## 2026-12-09: Build warnings cleared (24 ESLint + 2 loader warnings)
- **Request:** explain and clear the build warnings without changing anything for old users (style, functionality, UI), then test.
- **Cause:** `npm run build` reported 3 webpack warnings. (1) ESLint, 24 warnings: `src/Components/Backend/Settings/Settings.js` destructured 22 names it never used (`animatedSize`, `repeat`, 3 `setAlert*` setters, 17 `gsapAnimation` keys left from the GSAP era); `dashboard/post.js` had 2 `console` calls (`no-console`). (2)+(3) `build-tools/strip-admin-remote-css.js`: "rule not found" for the Google Fonts `@import` and the `.notice, .fs-notice…{display:none}` rule, because bpl-tools v2.0.1 (commit b2e052d) removed both itself.
- **Changed:** `Settings.js` (unused names dropped; `alert*` states kept without setters, `randomColor`/`animateType` kept); `dashboard/post.js` (2 `console` lines removed, `catch` without binding; fallback copy and `alert` unchanged); `build-tools/strip-admin-remote-css.js` (each rule has a `present` test: warns only if the part is still in the file but the exact rule doesn't match; still strips an older bpl-tools file). `build/` rebuilt: only `index.js`, `index.asset.php`, `shortcode-js.js`, `shortcode-js.asset.php` differ from HEAD; every CSS file, `view.js`, `dashboard.*`, `block.json`, `render.php` byte-identical.
- **Tests:** baseline production build first proved byte-identical to HEAD `build/`. Build after: 0 warnings; `npx eslint src dashboard` 0. Bundle diff: `index.js` only the Settings destructuring (rest = minifier renames), `shortcode-js.js` only the console calls. Loader unit test: old bpl-tools (f78e119) notice rule still stripped, current file unchanged with no warning, a reworded rule still warns. A/B UI capture (`.claude/baseline/capture.cjs`, old HEAD build vs new build, editor + frontend pages 5/241 + synthetic states + admin): `compare.cjs` **0 diffs** (76 timing notes). Pixel check of 28 inspector/admin screenshots: 24 identical, 4 differ only in animated parts (dashboard logo APNG, pulsing "Plugin Active" dot, admin-menu background height in a full-page shot); dashboard bundle unchanged. CPT list copy (temp post): click selects `[animated-text id=N]`, tooltip "Copied Successfully!", no JS errors. Temp post, 2 auto-drafts and the session removed.
- **Not done:** `animated-text-block.zip` not rebuilt (its `build/index.js` and `build/shortcode-js.js` are now older than the project's).
- **Docs updated:** docs/08, 09, 10.

## 2026-12-08: "Animated Text Block — WordPress.org Compliance Audit" (Claude Doc) checked and fixed
- **Request:** check every issue of the audit doc against the project, fix the valid ones without changing old users' content, style, behaviour or UI, test, rebuild the release zip.
- **Fixed:** `readme.txt` ("#1 … Trusted by 4000+" → factual line; "Best" dropped; "Upgrade … unlock" + 🚀 heading → "= Pro Features =" with a note that they are a separate plugin; `Contributors:` double space; font paths → `build/fonts/`; 1.3.0 changelog line). `src/render.php` (hidden `display:none` `aria-hidden` div → `<noscript>`). `plugin.php` (no inline `onclick` in the shortcode column) + `dashboard/post.js` (delegated click listener calls `copyBPlAdminShortcode`). `src/utils/config.js` (Pro presets `type1`, `type5`–`type10` removed from `themeSwitch`). Deleted `assets/images/{find-block,shortcode,theme4,theme5,theme8,theme12}.gif` (unused). `.distignore` + zip: `assets/webfonts/*.woff2` (webpack sources; `build/fonts/` copies are used) left out.
- **Not changed (judged not valid or unsafe for old users):** Google font loading (editor opt-in per block), theme-preset animation values read by `view.js`, legacy `atb` names / `[animated-text]`, old Textillate/Animate.css, `languages/` path (it ships), `assets/images/animated-text-block.png` (used), Pro screenshot captions (labelled), `Tested up to: 7.1` (7.1.5 is current), contributors (all 4 profiles exist). See docs/10.
- **Build:** production build in a scratch copy with bpl-tools **v2.0.0** (`git archive v2.0.0`, junctioned `node_modules`, wrapper config `resolve.symlinks:false`); first proved byte-identical to the previous zip's `build/`. After the fixes only `index.js`/`index.asset.php` (presets), `shortcode-js.js`/`.asset.php`, `render.php` differ; `view.js`, `view.css`, `index.css`, `dashboard.*`, `block.json` byte-identical. Copied into `build/`.
- **Zip:** `animated-text-block.zip` rebuilt (82 → 62 files: −6 GIFs, −14 duplicate woff2); every other entry byte-identical to the project file.
- **Tests:** PHP lint OK. Plugin Check `--include-experimental` on the extracted zip: no errors, no warnings. Unit test: all 16 free theme switches (old vs new `themeSwitch`) deep-equal. Playwright 32/32: pages 5 and 241 at 1280/390 px, new `<noscript>` vs old hidden-div markup → identical block boxes, sibling positions, margins and page height, no JS errors; no-JS visitor now sees the text; CPT list click copies `[animated-text id=N]`, selects it and shows "Copied Successfully!" with no inline handler; editor toolbar/inspector themes Default/Wave Reveal/Zoom/Swaying apply the same presets and render, no JS errors. Test post and auto-draft deleted, session destroyed, no new debug.log lines.
- **Docs updated:** CLAUDE.md, docs/01, 02, 03, 04, 05, 08, 09, 10, 13.

## 2026-12-07: Compliance-audit fixes (doc "Services Section Plugin — Compliance Audit", validated in `wporg-test-issues/SSB-AUDIT-DOC-VALIDATION-ATB-SSB.md`)
- **Request:** fix every valid issue of the validation report in ATB, rebuild `animated-text-block.zip` in the same layout, keep old users' content, style, behaviour and UI.
- **PHP (`plugin.php`, `uninstall.php`):** prefix `animated_text_block` everywhere: constants `ANIMATED_TEXT_BLOCK_VERSION/_DIR_URL/_DIR_PATH`, class `AnimatedTextBlockPlugin`, methods `registerPostType`, `renderShortcode`, `renderDemoPage`, `saveUninstallOption`; AJAX action and nonce `animated_text_block_save_uninstall_option`; option `animated_text_block_delete_data_on_uninstall` with the old `atbDeleteDataOnUninstall` as fallback (deleted on save and on uninstall); handles `animated-text-block-view` and `animated-text-block-dashboard`. CPT labels, column titles, "Copy To Clipboard" and the submenu titles through `__()`. `wp_set_script_translations` fixed (path, not URL) and added for `atb-animated-text-editor-script`. Private posts in the shortcode checked with `read_post`. Plugins-row link without inline colour.
- **JS:** `src/Components/Backend/Settings/Settings.js`: all 19 `AdvertiseCard`s, the empty "Animation Control" panels and empty fragments removed (controls unchanged). New `src/utils/googleFonts.js` (`setGoogleFonts(true)`, imported first in `src/index.js` and `src/view.js`) so picked Google fonts load as before bpl-tools v2.0.0. `dashboard/App.js` ajaxAction renamed; `dashboard/utils/data.js` 1.3.0 changelog lines.
- **Build:** `build-tools/bpl-tools-i18n-loader.js` (adds the text domain to every gettext call of src/, dashboard/ and bpl-tools; rewords 3 upsell strings), `build-tools/stub-video-player.js` (no YouTube iframe); both registered in `webpack.config.js`. Rebuilt with bpl-tools v2.0.0 (not edited). `languages/` regenerated (pot, en_US po/mo, 2 JSON).
- **Readme:** other-plugins list removed; Pro screenshots labelled "(Pro plugin only)"; Source section (all of `build/` = bpl-tools v2.0.0, release-tag claim removed); JS library credits; 3 changelog lines.
- **Removed:** stale nested copy `animated-text-block/animated-text-block/`.
- **Zip:** `animated-text-block.zip` rebuilt (top folder `animated-text-block/`, 70 files).
- **Tests:** Plugin Check (`--include-experimental`) on the extracted new zip: 0 errors, 0 warnings. PHP lint 7.1/7.4/8.2/8.3: 0 errors. UI capture `hr/cap5` vs `cap3` (4f63ee3 build) and `cap4` (v2.0.0 build before these fixes): only the intended differences (no upgrade cards, plain Plugins-row links, 3 reworded dashboard strings, renamed asset handle ids); frontend identical. Settings test (Playwright): an old user with the legacy option on sees the toggle on; saving through the UI uses the new AJAX action, writes the new option and deletes the legacy one; a bad nonce gets 403. Translations attached to the editor and dashboard scripts; demo/checkout test passes; no new debug.log lines.
- **Clean install** (new zip; WP 6.5.15 and 7.1.5; PHP 7.1/7.4/8.3; WP_DEBUG on; activate, old content, editor, delete through the UI): all clean, no debug.log.
- **Google font test:** page with Roboto: new build loads it exactly like the 4f63ee3 build (1 @import, 2 Google requests).
- **Docs updated:** CLAUDE.md, README.md, docs/02, 03, 06, 07, 08, 09, 10.

## 2026-12-07: Re-test follow-up (PARTIAL / not-testable items closed)
- **Request:** fix every remaining item of the external re-test report (`ATB-retest-report.md`) without changing old users' content, style, behaviour or UI; test everything, final report.
- **Code:** `dashboard/utils/data.js` changelog typo `1.8.0` → `1.1.8`; new `build-tools/strip-unused-css-rules-plugin.js` registered in `webpack.config.js` (removes the dead bpl-tools `.labelPro` rules).
- **Build:** `build/index.css` + `index.asset.php` from a scratch build with bpl-tools 4f63ee3 (proved byte-identical first, then the new CSS = old CSS minus exactly the 2 `.labelPro` rules; `index.js`, `view.js`, `view.css` unchanged); `build/dashboard.js` + `.asset.php` from the v2.0.0 dashboard build (only the typo differs). No `.map`.
- **Clean-install tests** (fresh WordPress, `WP_DEBUG` on, activation and delete through the UI, old page 5 content): WP 6.5.15 + PHP 7.1.33, WP 7.1.5 + PHP 7.4.33, WP 7.1.5 + PHP 8.3.37 → all clean (no output, no redirect, 0 PHP errors, 0 console errors, empty debug.log, uninstall clean).
- **Release prepared (not committed):** `D:/Local/close-plugins/release/animated-text-block-1.3.0.zip` and SVN working copy `D:/Local/close-plugins/release/svn/animated-text-block` (trunk mirrored, `tags/1.3.0` staged).
- **Docs updated:** docs/09.

## 2026-12-07: High-risk audit issues fixed (version 1.3.0)
- **Request:** fix only the high-risk issues of `wporg-audit-reports/ATB-animated-text-block-WPORG-AUDIT.md` (demo iframe loading bblockswp.com + captcha.mysitearea.com; no version bump after removing the deal page) without changing old users' content, style, behaviour or UI; pull bpl-tools, do not edit it.
- **bpl-tools:** not edited. `git pull` fast-forward 4f63ee3 → d50071e (v2.0.0), which already contains the fix: demo cards are new-tab links (no iframe, so bblockswp.com and captcha.mysitearea.com are never loaded inside wp-admin) and buy buttons are `checkout.freemius.com` hosted-checkout links in a new tab (no Freemius Checkout JS).
- **Build:** release build to scratch; only the dashboard bundle copied into `build/` (`dashboard.{js,css,asset.php}`). Every block editor/frontend file in `build/` is byte-identical to the pre-task snapshot (still built with 4f63ee3), so old posts, fonts and CSS do not change. No `.map` files.
- **Version:** 1.2.9 → 1.3.0 in `plugin.php` header + `ATB_VERSION`, readme Stable tag; new 1.3.0 changelog in `readme.txt` and `dashboard/utils/data.js`. Readme Source Code / External services / Third-party texts updated (new-tab demos, hosted checkout, Freemius Checkout JS credit removed).
- **Verification:** Playwright demo/checkout test: 0 iframes, 0 requests to bblockswp/mysitearea/freemius on load, every card `target=_blank rel=noopener noreferrer`, click opens a new tab and the dashboard stays put, 3 checkout links, no Freemius script, 0 console errors. PHP lint clean. Plugin Check (staged package): no errors. UI baseline compare: editor/frontend values identical except the known renamed asset ids and Plugin Check's plugins-row link; dashboard diffs only the intended ones (version badge, 1.3.0 changelog, "Open demo ↗" cards, new-tab subtitle, buy buttons as links) plus a font-family fallback list added by bpl-tools v2 after Roboto (Roboto still renders). Pixel diffs on editor/frontend are animation timing only (bundles byte-identical).
- **Docs updated:** README, docs/03, 08, 09.

## 2026-12-06: WordPress.org compliance checklist (Google Doc) fixes
- **Request:** check the plugin against the team's compliance checklist doc, fix what applies without changing style, functionality or old users. Report: [COMPLIANCE-CHECKLIST-REPORT.md](COMPLIANCE-CHECKLIST-REPORT.md).
- **Changed:** `plugin.php` (License header `GPLv3 or later` + https URI; handles `animate`/`textillate`/`fontAwesome`/`shortcode-style`/`shortcode-js` → `animated-text-block-*`), `src/block.json` + `build/block.json` (handle names), `readme.txt` (duplicate tag removed, `== External services ==` heading, https license URI), `src/utils/data.js` (unused ps.w.org `animatedIcon` deleted), `webpack.config.js` + new `build-tools/stub-custom-code-editor.js` (Ace stub). Build: `index.js` (1.22 MB → 319 KB), `index.asset.php`, `block.json`.
- **Verified:** Plugin Check no errors; frontend HTML identical except the 2 renamed tag ids; UI baseline only renamed asset ids + Plugin Check's link; screenshots only known noise.
- **Docs updated:** docs/02, 03, 04, 09, 10.

## 2026-12-06: Plugin Check (PCP 2.2.0) issues fixed
- **Request:** check the plugin with Plugin Check, fix the issues, re-test, report; no other code change. Report: [PLUGIN-CHECK-REPORT.md](PLUGIN-CHECK-REPORT.md).
- **Code:** `plugin.php` action-link callback renamed `atbpluginActionLinks` → `animated_text_block_plugin_action_links`; `uninstall.php` function and multisite loop variables renamed to the `animated_text_block_` prefix (Plugin Check detects `animated_text`). Behaviour unchanged.
- **Packaging:** new `.distignore` (dev files, zips, `.claude`, `.eslintrc.js`, `readme.md` excluded from the release package; dev files not deleted).
- **Result:** release package and runtime checks: no errors. UI baseline: only Plugin Check's own plugins-row link differs; frontend HTML of pages 5 and 241 byte-identical. No build change.
- **Docs updated:** docs/03-php-backend.md, PLUGIN-CHECK-REPORT.md (new).

## 2026-12-06: WP.org review-sheet fixes (F1-F12) implemented
- **Request:** Implement `WPORG-SHEET-ISSUES-PLAN.md` without changing any style, functionality or old users' content; prove it. Decisions Q1-Q8 given by the user (see the plan, section 0). No version bump, no commit/tag/zip (F13 left as a note). bpl-tools untouched (clean at `4f63ee3`).
- **Security:**
  - F1 (#18) `public/js/jquery.textillate.min.js`: Lettering `injector` escapes `& < >` of each piece before building the span HTML (+ comment line at the top).
  - F2 (#37) `src/Components/Common/Style.js`: local `css()` helper (strings only: control chars → space, `{ } < > ; \` removed) around alignment, textAlignment, textAlign, color, prefixColor, suffixColor and the text-shadow value.
- **PHP (`plugin.php`):** F3 `displayContent()` renders the first top-level `atb/animated-text` block or `''`; unused `renderTemplate()` removed; CPT `template_lock` removed (`template` kept). F6 `ATB_VERSION` always `'1.2.9'`. F9 `animate` style registered with `ATB_VERSION` (was a wrong `4.1.1`). F5 `data-info` gets `pluginUrl`; F12 `licenseActiveNonce` removed. `uninstall.php` (F11): Pro check via `dirname( __DIR__ )`. `index.php` (F10): ABSPATH guard.
- **Build config:** new `build-tools/strip-admin-remote-css.js` (pre-loader for `bpl-tools/Admin/style.scss`: drops the Google Fonts `@import` and the `.notice … {display:none!important}` rule, warns if not found); `webpack.config.js` registers it and adds the inline `AtbAssetPhpGuard` plugin (ABSPATH guard in every generated `*.asset.php`).
- **Dashboard:** `dashboard/fonts.scss` (new; 13 @font-face rules copied from Google's CSS with local URLs) imported first in `dashboard/admin.js`; fonts in `assets/webfonts/` (`lato-*`, `roboto-100-900-*`, `Lato-OFL.txt`, `Roboto-OFL.txt`). `dashboard/utils/data.js`: logo/Pricing logo → `assets/images/logo.png` (already shipped; byte-identical to what Chromium gets from ps.w.org), thumbnail → new `assets/images/animated-text-block.png` (byte-identical to the bplugins.com image), unused `banner` dropped, `pricingInfo` is now `pricingInfo(pluginUrl)` (`dashboard/App.js`), `pluginUrl` passed through.
- **Editor:** F8 `src/utils/panel/ThemeSwitcher.js` (default label translated with `animated-text-block`, renders `{buttonLabel}`), `Settings.js` (`__('More Styles', 'animated-text-block')`). F12 `Settings.js` imports `AdvertiseCard` from `bpl-tools/ProControls/AdvertiseCard`; `src/utils/panel/style.scss` lost the unused `.locked` and `-labelPro` rules.
- **Other files:** `public/css/animate.min.css` licence header after `@charset` (rules byte-identical, checked); `package.json` i18n scripts → `animated-text-block`; deleted `languages/animated-text.pot`, `animated-text-en_US.po/.mo`, `animated-text-en_US-1b98….json`, `animated-text-block-animated-text-en_US-1b98….json`.
- **readme.txt:** "Out Effect" typo; Shortcode / Prefix & Suffix / Multiple Animated Sentences moved from Pro to Features; bpl-tools commit pinned; versions for Textillate 0.4.1, Lettering 0.6.1, Animate.css (2012 edition), Lato/Roboto credited; bPlugins API "When/Data Sent" corrected; WordPress.org 404 Terms line removed; new external-service entries Google Fonts (block typography only) and bBlocks demo site (bPlugins Terms/Privacy). ~1,550 words in Description + Source + Third-Party/Services. Changelog not touched (no version bump).
- **Build (`npm run build`, production, no `.map`):** changed `dashboard.{js,css,asset.php}`, `index.{js,css,asset.php}`, `view.{js,asset.php}`, `shortcode-js.asset.php`, `shortcode-style.asset.php` (guard only); added 13 `build/fonts/{lato,roboto}-*.woff2`. `view.css`, `block.json`, `render.php`, `bpl-icons-*`, `shortcode-*.{js,css}` unchanged. `index.css` lost only Pro-control rules (`.bplProModal`, `.bplProIdentifier`, `.bPlProAds`, `.bPlPremiumPanel`, `.bplProGroupBtn`, `.bPlFrontShortCode`, `.radioControlRadioControlPro`, `.bplAboutProModal`, `.bplOpacity50/75`, `.locked`, `-labelPro`), none used by free markup. `dashboard.css`: Google `@import` and notice rule → 13 local @font-face.
- **Verification:**
  - Pre-fix capture vs `baseline/baseline.json`: 0 diffs. Final capture: **1 diff, intended** (`admin.cptNew.templateLock` `all` → `false`, Q1); all generated CSS (26 editor + 26 synthetic states, pages 5/241 × 3 viewports), DOM trees, computed styles, inspector, assets, admin headings identical. `baseline.json` then patched for that one field only (3 bytes), so compare gives 0 diffs. Screenshots: 46/108 pixel-identical (same as the pre-fix run); the rest are animated text frames at noise level, the dashboard header logo (animated APNG frame, 0.002-0.011 %, same as pre-fix) and one inspector shot shifted 2 px by scroll (198 px after re-aligning; the previous run of the same editor code gave 0.000 %).
  - XSS (page 5 HTML intercepted, nothing saved): payload `Hello <img/src/onerror=…>` fired with the old Textillate, not with the new; text shown literally. CSS payload `red;} body{background:lime} .x{`: old build turned the body lime, new keeps it inside `color:` (`red bodybackground:lime .x`); `red;}</style><img …>` → `red/styleimg …`. Unit test old vs new Lettering on 10 strings: byte-identical HTML for normal text, `&`, `<3`, quotes, emoji, Bangla; differs only for real tags and `&amp;`-style entities (now shown as typed).
  - Shortcode (in-memory posts via wp eval): template-like post and ATB + paragraph identical to old; paragraph-first now renders the ATB block; empty/classic posts give `''` (old: PHP warning / raw HTML).
  - Network: dashboard tabs no longer request fonts.googleapis.com, fonts.gstatic.com, ps.w.org or bplugins.com images (local `logo.png`, `animated-text-block.png`, `build/fonts/*` instead); api.bplugins.com (Pricing) and the bblockswp.com demo iframe unchanged; frontend page 5/241, CPT list, plugins.php, WP dashboard, editor: no ATB request changes (page 241's Manrope request disappeared because of b-chart-free's parallel fix, not ATB). Dashboard fonts loaded: Lato 900 + Roboto 100-900, same as before. An injected `.notice` is now visible (was `display:none`); the site has no pending notices, so the dashboard looks the same.
  - No page errors on any tested screen; debug.log unchanged (43,881 lines before and after); `php -l` clean on all plugin PHP files (8.2; no syntax newer than 7.1 added).
  - Cleanup: auto-drafts 268, 269, 272, 273, 274, 277 (mine) deleted; temporary session destroyed (verified: cookie now redirects to login).
- **Docs updated:** `WPORG-SHEET-ISSUES-PLAN.md` (section 0 status per issue + F13 note), README, docs/03, 09, 10, 13, this changelog.

## 2026-12-06: UI baseline recorded (docs only)
- **Request:** Record a read-only UI / style / functionality baseline so future fixes can be checked against it. No plugin code changes.
- **Source changes:** none. Saved content and settings untouched (no Save/Publish, autosave disabled; frontend states rendered by intercepting page 5's HTML in the browser).
- **Added:** `docs/13-ui-baseline.md`; `baseline/` with `baseline.json` (26 editor states, inspector controls per theme, pages 5 and 241 at 3 viewports, 26 synthetic frontend states (6 also at tablet/mobile), admin screens), 108 screenshots, `capture.cjs` (re-runnable) and `compare.cjs` (diff against the baseline). Two runs on unchanged code: 0 diffs.
- **Observed (not fixed):** default-theme tablet/mobile width ignored (known issue 2; 375 px + 50 % width breaks text one char per line); bare `align` wrapper class; Pro selectors in generated CSS; docs/06 Pro-card counts differ from measured; only a core global-styles iframe warning in the editor console, no frontend errors.
- **Docs updated:** README (index line), this changelog.

## 2026-12-06: Black Friday Deal page and promo banner removed
- **Request:** Safely remove all promo banner and Deal page code from the 3 plugins; change nothing else and never touch bpl-tools (bpl-tools still clean at 4f63ee3).
- **Deleted:** `includes/admin/Deal.php` (+ empty `includes/admin/`), `includes/class-atb-promo-banner.php`, `assets/images/icon.svg` (used only by the banner).
- **Code:** `plugin.php`: the two requires; the dashboard enqueue screen list keeps only `animated-text-block_page_atb_demo_page`; `atbpluginActionLinks()` lost the BFCM deal branch, so it always shows "Upgrade to Pro" (the link users got whenever no sale ran). `dashboard/admin.js`: `DealPage` import and `#atbDeal` mount. `dashboard/utils/data.js`: `dealPageInfo` and the now-unused `@wordpress/i18n` import. Old changelog strings about the deal/banner are kept (release history).
- **readme.txt:** Freemius Checkout disclosure now says "Pricing or Feature Comparison page" (no deal page). Changelog history unchanged.
- **Build:** current sources were first rebuilt to scratch: byte-identical to the committed build (no bpl-tools drift). Release build to scratch; copied only `build/dashboard.{js,css,asset.php}`; removed the DealPage images `build/images/save-45/60` (+ empty folder). CSS diff = DealPage rules + its `dealFloat` keyframes only.
- **Verification (Playwright, temporary auth cookie destroyed afterwards; compared with the capture taken after the Freemius removal):** the only differences are the banner text on plugin screens, the "Black Friday 45% OFF" submenu, and the action link ("Upgrade to Pro" instead of the BFCM link). Old Deal URLs now show WordPress's standard "not allowed" page. Pricing Buy still opens `checkout.freemius.com`. Editors (3) and frontend pages (8, incl. legacy `[bchart]`) are identical. No JS errors, no PHP errors in debug.log, PHP lint clean.
- **Docs updated:** README, docs/01, 02, 03, 07, 08, 09, 10.

## 2026-12-06: Freemius-lite SDK and Freemius code removed
- **Request:** Safely remove freemius-lite and all Freemius-related code/readme text; old users, style and functionality unchanged; no change in bpl-tools.
- **User decisions:** keep the Pricing/Compare/Deal Freemius Checkout (comes from bpl-tools) with its product/plan ids and readme disclosure; uninstall keeps NO Freemius cleanup (old SDK options / `fs_lite_accounts` stay in existing databases).
- **Code:** `plugin.php`: removed `@fs_free_only` header tag, `atb_fs()` init (id 17879) and the `set_basename` branch; added a Pro guard (no load when `animated-text-block-pro/plugin.php` is active, single or network); removed the `fs` script (`assets/js/fs.js`, deleted with the empty `assets/js/`) and the `'fs'` dashboard dep (the bundle already sets `window.FS`). `uninstall.php`: removed the SDK uninstall event, the 4 SDK option deletes and the `fs_lite_accounts` edit. `vendor/` (freemius-lite) deleted. `dashboard/admin.js` comment; `dashboard/utils/data.js` changelog line "Freemius SDK updated". `package.json`/`package-lock.json`: `gulp-freemius-deploy` removed (`npm uninstall --package-lock-only`, no gulpfile used it).
- **readme.txt:** freemius-lite source link removed; Checkout JS source/credit now point to `build/dashboard.js` (bundled via bpl-tools); "Freemius API" (licence/telemetry) section replaced by a "Freemius Checkout" disclosure; Freemius changelog lines removed (versions whose only line it was now say "Updated the bundled SDK").
- **Build:** `npm run build` to a scratch folder; only `build/dashboard.js` + `dashboard.asset.php` copied (token diff = the one changelog string).
- **Verification (Playwright, admin via a temporary auth cookie, destroyed afterwards; before/after capture of 23 admin screens, 3 editors, 8 frontend pages incl. legacy):** identical except the expected items: plugins.php lost the "Opt In" link (and hidden SDK notice elements); Deal pages differ only in the live countdown. Pricing Buy still opens `checkout.freemius.com` (window.FS from the bundled bpl-tools lib). No new JS or PHP errors. Pro guard tested with a faked `active_plugins` entry (free code not loaded only when its Pro is active). PHP lint clean. **bpl-tools not touched** (clean at 4f63ee3).
- **Docs updated:** README, docs/02, 03, 08, 09, 10.

## 2026-12-06: Reverted: Demos load in the iframe modal again
- **Request:** Undo the "Demos open in a new tab" change below. Clicking a demo must work exactly as before (iframe preview modal). Nothing else changed.
- **Change:** `../bpl-tools/Admin/Demos/index.js`, `style.scss`, `readme.md` and `bpl-tools/readme.md` restored with `git checkout` (bpl-tools is clean again at commit 4f63ee3). The `build/` dashboard files were restored from the backup taken before the change (byte-identical to the earlier build; the running `npm start` watcher's dev rebuild was overwritten).
- **Verification (Playwright):** cards are `<button>` again; click opens the modal with the demo `<iframe>`, no new tab; ArrowRight/Escape work; card DOM and computed styles identical to the capture taken before the change; no JS errors.
- **Docs:** the notes added by the entry below were removed again.

## 2026-12-06: Demos open in a new tab instead of an iframe
- **Request:** On the Demos page, clicking a demo loaded it in an iframe modal. WordPress.org does not allow that, so a click must open the demo in a new page. Nothing else changed.
- **Change (shared, `../bpl-tools/Admin/Demos`):** `index.js` renders `type: 'iframe'` cards as `<a className='card' href target='_blank' rel='noopener noreferrer'>` (same children). The modal is kept only for `type: 'image'` demos; its prev/next/keys/"x of y" walk the image demos only. The `<iframe>` element is removed from the component. `style.scss`: `.card:is(a)` gets `align-items: flex-start; color: inherit; text-decoration: none`, and the WP admin `a:focus` ring is dropped after a mouse click (`:focus:not(:focus-visible):not(:hover)`), so keyboard focus still shows it. Demo data (`demoInfo`) is unchanged.
- **Build:** `npm run build`: only `build/dashboard.{js,css,asset.php}` changed.
- **Verification (Playwright, admin via a temporary auth cookie, destroyed afterwards):** all cards are now `<a>` with the demo URL, `_blank`, `noopener noreferrer`. Click and keyboard Enter open a new tab at the demo URL; the dashboard stays on `#/demos` with no modal and no iframe. Category chips and search work. Before/after: every card child has identical position, size and computed style, and the screenshots match (the only pixel diffs are the animated promo-banner icon and hover-transition timing, which also differ between two runs of the same build). No JS errors. In the built bundle the only remaining `createElement("iframe")` is the Welcome YouTube video player (not changed).
- **Docs updated:** this changelog, the admin dashboard doc; bpl-tools `Admin/Demos/readme.md` and `readme.md` (external resources table).

## 2026-12-05: Licence check removed from Deal::isActive()
- **Request:** Remove the `atb_fs()->can_use_premium_code()` condition and hard-code the free behaviour, without affecting old users (same change as in services-section). Nothing else changed.
- **File:** `includes/admin/Deal.php`. `isActive()` is now `return time() <= self::endTime();`. The sale end date (2026-12-07 23:59 UTC) stays; it is the promotion's time limit, not a licence check.
- **Behaviour:** Unchanged. In freemius-lite `$lc` is always `null`, so `can_use_premium_code()` was always `false`.
- **Verification:**
  - PHP lint is clean, and `Deal::isActive()` returns `true`.
  - The plugins screen shows the BFCM action link.
  - The promo banner shows on the ATB opt-in and deal screens.
  - There are no PHP errors, and the frontend returns 200.
  - No licence or plan API call is left in the plugin's own code (outside `vendor/`).
- **Docs updated:** docs/03-php-backend.md.

## 2026-12-05 — readme Source Code section made WP.org-standard
- **Request:** Add the suggested Source Code block to `readme.txt`. Change nothing else.
- **Files changed:** `readme.txt` only, in the `== Source Code ==` intro and links. "How to build" is unchanged. It now lists the source of every compiled file:
  - plugin `build/` → https://github.com/bPlugins/animated-text-block-wp, plus "each release is tagged with its version number"
  - bpl-tools → https://github.com/bPlugins/bpl-tools
  - `vendor/freemius-lite/build/` → https://github.com/bPlugins/freemius-lite. Verified public: logged-out fetch, repo has `src/` and `package.json`.
  - `assets/js/fs.js` → https://github.com/Freemius/freemius-checkout-js
- No version number was written, because the version isn't bumped yet.
- **Still needed (by the user):** push the current source to GitHub and create the release tag, so the readme claim is true.
- **Docs updated:**
  - `docs/10-known-issues.md`: the freemius-lite link is moved to Resolved, and the open item is now the GitHub push/tag.
  - `docs/09-build-dependencies.md`

## 2026-12-05 — Leftovers fixed: Plugin Check items, bpl-tools editor CSS, uninstall-data option (and folder rename)
- **Request:** Complete the items left open by the technical-issues fix:
  - the promo banner Offloading ERROR and 3 nonce warnings
  - the readme/header name mismatch
  - the bpl-tools global editor CSS
  - the "delete data on uninstall" setting that did nothing
- **Folder rename (done by the user):** `animated-text-block-wp` → `animated-text-block`.
  - The Local site's `active_plugins` still pointed at the old path, so it was updated to `animated-text-block/plugin.php`. The plugin stays active and no activation hooks ran.
  - Docs paths were updated. The GitHub repo name `animated-text-block-wp` in the readme is unchanged.
- **Files changed (plugin):**
  - `includes/class-atb-promo-banner.php`: new `current_page()` reads the `$plugin_page` global instead of `$_GET['page']` (2 places). The icon comes from `ATB_DIR_URL . 'assets/images/icon.svg'` and is output with `esc_url`.
  - New `assets/images/icon.svg`: the plugin's own WP.org icon artwork, downloaded once and checked (SVG + CSS only, no script or links).
  - `readme.txt`: title `=== Animated Text Block ===`.
  - New `uninstall.php`: SDK uninstall event (opted-in only, guarded), plus data deletion when `atbDeleteDataOnUninstall` is on and Pro isn't installed; multisite-aware.
  - New `build-tools/strip-global-editor-css.js`, and `webpack.config.js` has a `pre` loader rule for `bpl-tools/Components/style.scss`.
  - `build/`: a **production `npm run build`**. The 3 global rules are absent from `index.css` and the utility classes are kept. `render.php`, `block.json` and the font are the same. The dev build was backed up in the scratchpad (`build-backup-dev`).
- **Bug found during testing and fixed before finishing:** with `post_status => 'any'`, uninstall skipped trashed and auto-draft shortcode posts. It now uses all statuses.
- **Verified:**
  - **Plugin Check** on the release layout: **"No errors found"** (0 errors, 0 warnings).
  - **Lint:** PHP 7.1, 7.4 and 8.4 clean (7.0: only the 2 SDK files fail to parse, and they are never loaded).
  - **PHPCompatibilityWP:** unchanged. **WPCS:** `uninstall.php` clean; the banner nonce findings are gone.
  - **Clean WP** (WP 6.5/PHP 7.1, WP 7.1.5/PHP 7.4, 8.2, 8.4): 33/33 each, debug.log empty.
  - **Banner:** 8/8 on 7.1 and 8.4. The local icon renders with 200, there's no ps.w.org request, it's shown and hidden on the same screens as before, and dismiss persists.
  - **Uninstall:** 4 scenarios on 7.1 and 8.4.
    - Setting off: everything kept.
    - Pro installed: everything kept.
    - Setting on: all CPT posts (publish/draft/trash/auto-draft) plus meta, the options and the own SDK entries are deleted. Posts with the block, other products' SDK data and `unique_id` are kept.
    - On + opted-in: also sends the event.
  - **Dashboard toggle (typed DELETE) → delete:** end-to-end OK.
  - **Local site:** full 58/58, font 15/15. The editor CSS probe found 0 of the 3 rules in ATB's CSS, and there were no new debug lines.
- **Note:** page 5 on the Local site was saved at 05:53 UTC, outside the tests (the tests only open it read-only).
- **Cleanup:**
  - Local test posts 53, 55, 57, 59, 60, 62 and 64 were deleted and the session was destroyed.
  - The scratch servers and MariaDB were stopped.
- **Docs updated:**
  - `README.md`
  - `docs/02-architecture.md`, `03-php-backend.md`, `07-styles-css.md`, `08-admin-dashboard.md`, `09-build-dependencies.md`, `10-known-issues.md`
  - audit report, section 9 and the summary

## 2026-12-05 — Technical issues fix: minimum WP, direct access, PHP compatibility, activation, admin assets and CSS scope
- **Request:** Technical Issues Fix (4, 6, 7, 8, 9), Steps 1–6: min WP version, ABSPATH guards, Requires PHP and the PHP 7.0 fatal, clean activation test with WP_DEBUG, admin asset and CSS scope, final verification (Plugin Check, PHPCS/WPCS, PHPCompatibility, admin, frontend, activation and deactivation). Old users, old styles and animations must stay as before; change nothing else.
- **Step 1:** Already correct and verified. Header and readme both say `Requires at least: 6.5` and `Requires PHP: 7.1`; there is no "6.5+" anywhere. Real test on WP 6.5 with PHP 7.1 passes 33/33.
- **Files changed (plugin):**
  - `plugin.php`: PHP < 7.1 guard (escaped admin notice, then `return`) after the ABSPATH check.
  - `src/render.php`: ABSPATH guard. The watcher copied it to `build/render.php`, which is identical.
  - `vendor/freemius-lite/start.php`: ABSPATH guard; `throw $th;`.
  - `vendor/freemius-lite/inc/Base/FS_Lite.php`: ABSPATH guard.
  - `vendor/freemius-lite/inc/Base/Freemius_Lite.php`: ABSPATH guard; `private $api_endpoint;`.
  - `vendor/freemius-lite/inc/Base/FSActivate.php`:
    - ABSPATH guard
    - `get_pending_notice()`; the notice box and `admin-notice.js` only when a notice is pending
    - opt-in inline script only when `bsdk-opt-in` is enqueued
    - `self::FS_VERSION` (2 places)
    - static `_uninstall_plugin()` plus `uninstall_event()` and the `$uninstall_instances` registry
- **Bugs found by the clean-install tests and fixed:**
  - On PHP 7.0, an already-active plugin gave `Parse error … FS_Lite.php line 4`. It now shows an admin notice instead.
  - Opted-in deactivation gave the notice `Undefined property FSActivate::$fs_version`.
  - **Deleting the plugin on an opted-in site was a fatal error** (`Using $this when not in object context`); the AJAX delete returned 500 and the files remained.
- **Not changed (reported):**
  - Plugin Check items outside these steps: promo-banner NonceVerification warnings at 45, 47 and 73, the `ps.w.org` Offloading ERROR at 387, and the readme `mismatched_plugin_name` warning.
  - The bpl-tools editor-only global CSS rules (shared library).
  - The promo banner's inline style and script.
  - The uninstall-data option.
- **Verified:**
  - **Lint:** PHP 7.1, 7.4, 8.2 and 8.4 report 0 errors in 20 files. On PHP 7.0 only the two SDK files fail to parse, and they are never loaded because of the guard.
  - **PHPCompatibilityWP 7.1-:** same single benign warning as before.
  - **WPCS:**
    - security sniffs: same 10 pre-existing findings as before, none new
    - full WordPress standard: only formatting counts changed, because the new lines follow the vendor's existing style
  - **Plugin Check:** the `build/render.php` `missing_direct_file_access_protection` ERROR is gone.
  - **Clean WP, real browser, `WP_DEBUG_LOG`, scratch MariaDB:**
    - WP 6.5 on PHP 7.1, and WP 7.1.5 on PHP 7.4, 8.2 and 8.4: **33/33 each**. Covers activation via plugins.php, 12 admin screens, editor (4 blocks), frontend hydration, type4 animation, deactivation, re-activation, and generic screens with 0 plugin assets, 0 notice box and 0 external requests. debug.log was empty on every version.
    - PHP 7.0 on WP 6.5: WP shows "Cannot Activate", and the forced-active guard passes 9/9.
    - Freemius paths on PHP 7.1 and 8.4: 9/9 each.
    - Delete on an opted-in site: OK on 7.1 and 8.4.
    - WP-CLI activate/deactivate: 0 extra output.
    - Direct HTTP request to all 19 PHP files: 0 bytes each.
    - Computed-style diff: the plugin CSS changes 0 core admin elements.
  - **Local site regression:** full 58/58 and font 15/15. No new debug.log lines.
- **Cleanup:**
  - Local test posts 45, 47, 48 and 50 were deleted and the session was destroyed. Page 5 was untouched.
  - The scratch PHP servers and MariaDB were stopped. Scratch sites stay in the session scratchpad.
- **Docs updated:** `docs/03-php-backend.md`, `docs/04-block.md`, `docs/10-known-issues.md`, and audit report sections 6–9, A10 and the summary.
- **Release note:** `build/` is still a dev build from `npm start`. Run `npm run build` before release.

## 2026-12-05 — Fix external font loading (S3 `ETCAnybodyPB.woff2` → local)
- **Request:** Remove the Amazon S3 font dependency and load the font locally, without any problem for old users or old styles and functionality. Test everything; 0 bugs.
- **Findings:**
  - The font was used only by `.type7` (a Pro theme; free renders no text for it).
  - The original URL returned **403 AccessDenied**, and CodePen's newer host returned 404. No local copy exists, so the original file can't be obtained.
- **Font used:** the official open-source release of the same typeface.
  - Source: Etcetera-Type-Co/Anybody `old/variable/Anybody[slnt,wdth,wght].woff2`, v1.110, SIL OFL 1.1, sha256 `5cea846c…a25f`.
  - It's a single variable file with wght 100–900, wdth 50–150 and slnt −10–0, which matches the existing `font-style: normal italic` / `font-weight: 100 900` descriptors.
  - Validated with fontTools: name, license and axes.
- **Files changed (plugin):**
  - New `assets/webfonts/Anybody-VF.woff2` and `assets/webfonts/Anybody-OFL.txt`.
  - `src/Components/Common/Style.js`: removed the inline `@font-face` with the S3 URL.
  - `src/style.scss`: the same `@font-face` (same family `"Anybody"` and the same display/style/weight/stretch descriptors), with `src: url("../assets/webfonts/Anybody-VF.woff2")`.
  - `readme.txt`: credit line under Third-Party Libraries.
  - The `npm start` watcher rebuilt `build/` and emitted `build/fonts/Anybody-VF.8bf196a4.woff2`.
- **Why not import the font from JS:** that would add webpack's auto-publicPath runtime to `view.js` (it isn't there today), a new failure mode for old sites.
- **Verified (real Chromium on WP 7.1.5):**
  - Font test, 15/15:
    - The font loads with 200 from `/wp-content/plugins/animated-text-block-wp/build/fonts/` in the editor iframe and on the frontend (WP-inlined `view.css` resolves the URL correctly).
    - `.type7` text renders in Anybody, and the width (176 → 862 px) and weight axes work.
    - It isn't downloaded on a fresh visit unless needed. Later visits reuse Chrome's memory cache.
    - 0 S3 or CodePen requests and 0 external font requests from the block.
  - Full regression, 58/58:
    - all previous checks, plus 0 S3 requests and 0 external font requests from the block
    - 0 page errors, and no warnings except the core global-styles one
- **Out of scope, still open:** the Google Fonts Lato/Roboto `@import` in `bpl-tools/Admin/style.scss:3` (plugin Dashboard page only), and the old release zips in the plugin folder.
- **Cleanup:**
  - Test posts 28, 30, 32, 34, 36, 37, 39, 41 and 42 and auto-draft 27 were deleted, and the session was destroyed.
  - Page 5 was untouched.
- **Docs updated:**
  - `docs/02-architecture.md`, `07-styles-css.md`, `09-build-dependencies.md`, `10-known-issues.md`
  - audit report, issue 5
- **Harness:** scratchpad `atb-api3/font-test.cjs`, `full-test.cjs`

## 2026-12-05 — Fix the 3 test FAILs and 2 console warnings, then retest
- **Request:** Fix the 3 fails and the 2 console warnings without breaking anything for old users, then test again and report.
- **3 FAILs:** they were test mistakes, not plugin bugs, so the test was fixed and nothing in the plugin changed for them.
  - The CSS check now accepts WP's inlined `atb-animated-text-style-inline-css`.
  - Loop is turned off and back on, so later checks sample a looping block.
  - A new check confirms that `loop=false` plays once and stops.
- **Warning 1, the toolbar deprecation (plugin):** fixed.
  - The probe showed the alignment dropdown and the 4 theme buttons had no `data-toolbar-item`.
  - `src/Components/Backend/Settings/Settings.js`: import and tag `DropdownMenu` → `ToolbarDropdownMenu` (same icon, label and controls).
  - `src/utils/panel/ThemeSwitcher.js`: the theme `Button` and the "More Styles" `Button` → `ToolbarItem as={Button}` (same className, onClick and props), and `ToolbarItem` was added to the import.
  - The `npm start` watcher rebuilt `build/index.js`.
- **Warning 2, global-styles (WordPress core):** not changed.
  - It's core's own handle and appears on an empty post with no ATB block.
  - Changing it from the plugin would risk breaking theme colours in the editor.
- **Retest:** 56/56 PASS, 0 page errors, 0 toolbar warnings, 0 other warnings. The only warning left is the core one.
  - New checks:
    - every toolbar control is a real toolbar item
    - the toolbar theme buttons switch themes (Zoom → type3 → Default)
    - ArrowRight moves focus between the theme buttons
  - The toolbar screenshot looks unchanged.
  - Test posts 22, 24 and 25 and auto-draft 21 were deleted, the session was destroyed, and page 5 was untouched.
- **Old users:** no attribute, saved-markup or frontend change. Only the editor toolbar internals changed.
- **Docs updated:** `docs/10-known-issues.md`

## 2026-12-05 — Full regression test after apiVersion 3 (no code changes)
- **Request:** With version 3, test whether anything in the plugin's frontend or editor is broken, and report whether everything works as before. Change no code.
- **Result:** Everything works. 47 automated checks were run in real Chromium (Playwright) on WP 7.1.5 + Twenty Twenty-Five. There were 0 JS page errors.
  - 44 checks passed on the first run.
  - The other 3 were test mistakes:
    - Two sampled a block whose Loop the test had turned off. It plays once and stops. A recheck showed it animates on Tablet, Mobile and Desktop, and replays on "Replay".
    - One expected a `<link>` to `view.css`. WordPress inlines it as `atb-animated-text-style-inline-css`, while `animate.css` is linked.
- **Covered:**
  - Old content: page 5 (type4, saved before the change) is valid in the editor, isn't marked dirty, animates in the iframe, and animates for a logged-out visitor.
  - Default-theme settings: prefix, suffix, content, In Effect (`flipInX`), Animate in = Word, Loop, Text Alignment.
  - Toolbar: Replay remounts the animation; the alignment dropdown sets `justify-content`.
  - Styles inside the iframe: color, font-size and background; `alignfull`.
  - Device preview: font size 40/30/20 px.
  - type2/3/4 through the UI with edited content.
  - Block operations: duplicate (unique ids), undo/redo, transforms paragraph/heading ↔ block, inserter preview.
  - Save/reload: identical attributes, all valid.
  - Frontend: saved styles and Word mode applied, no leftover `data-attributes`.
  - Shortcode: CPT editor template, list column, and `[animated-text id]` on a page.
  - Site editor iframe.
  - Plugin dashboard.
- **Console:** only 2 warnings, both pre-existing and not errors:
  - core/theme `global-styles-css-custom-properties` "added to the iframe incorrectly"
  - the `DropdownMenu`-in-`ToolbarGroup` 5.6 deprecation from `Settings.js`
- **Cleanup:**
  - All test posts (IDs 15, 17, 18) and the auto-draft (ID 20) were deleted, and the temporary session was destroyed.
  - Page 5 was not modified.
- **Files changed:** none in the plugin. Docs: this entry plus `docs/07-styles-css.md` (view.css inlining note).
- **Harness:** scratchpad `atb-api3/full-test.cjs`, `device-test.cjs`

## 2026-12-05 — Fix audit issue 4: block apiVersion 3
- **Request:** Change the block to `apiVersion: 3`. Check carefully that every animation still works in the editor (iframe) and on the frontend, and make it bug free.
- **Files changed:**
  - `src/block.json`: `"apiVersion": 2` → `3`.
  - `build/block.json` was updated by the user's own running `npm start` watcher (copy), not by hand.
  - No other code changed. The code was already iframe-safe (ownerDocument everywhere; textillate falls back to the parent jQuery).
- **Verified:**
  - Real Chromium via Playwright on the local site (WP 7.1.5, Twenty Twenty-Five), logged in with a temporary session cookie.
  - Baseline run with v2, then a run with v3. Each run:
    - inserted default/type2/type3/type4 through the real "Animation Styles" select
    - sampled the DOM for 8 s inside the editor iframe
    - saved, reloaded and compared attributes
    - opened the frontend preview
  - v3 results: every theme animates in the editor, after reload and on the frontend. Attributes are identical, all blocks are valid, and there are no page errors. The apiVersion deprecation warning is gone.
  - The test posts (IDs 10 and 12) were deleted afterwards and the temporary session was destroyed.
- **Not changed (pre-existing, unrelated):**
  - the unguarded `select('core/editor')` in `Settings.js:419`
  - the unused `wp-api` deps
  - the `DropdownMenu`-in-`ToolbarGroup` deprecation warning
- **Docs updated:**
  - `docs/04-block.md`
  - `docs/10-known-issues.md`
  - audit report, issue 4
- **Test harness:** scratchpad `atb-api3/editor-test.cjs`

## 2026-12-05 — Fix audit issue 3: minimum WordPress version
- **Request:** Fix "Requires at least" (`6.5+` is invalid). Use the same plain version in `readme.txt` and the main plugin header. Keep old users and old behaviour as they are, and change nothing else.
- **Files changed:**
  - `plugin.php` header only: added ` * Requires at least: 6.5` and ` * Requires PHP: 7.1` after `Version`.
  - `readme.txt` already had `Requires at least: 6.5` and `Requires PHP: 7.1`, so it was not touched.
  - No code, version or behaviour change.
- **Verified:**
  - `php -l plugin.php` (Local's PHP 8.2.29) reports no errors.
  - A copy of WordPress core's `get_file_data()` header regex reads `6.5` / `7.1` from both files.
- **Not verified:** Plugin Check is not installed on the site, so run it in WP admin.
- **Docs updated:**
  - audit report, issue 3
  - `docs/03-php-backend.md`
  - `docs/10-known-issues.md` (moved to Resolved)

## 2026-12-05 — Remove GSAP, replace with a local engine (100/100 parity)
- **Request:** If the GSAP animations can be reproduced exactly (100/100), remove GSAP and do it; otherwise leave GSAP in. Change nothing else.
- **Result:** Done. GSAP was replaced by a clean-room engine that reproduces GSAP 3.12.7's ticker, root timeline, timeline/tween/stagger rendering, CSS/transform writer and eases for exactly what the three themes use. No GSAP code was copied.
- **Files changed (plugin):**
  - New `src/utils/motion.js` (engine).
  - New `src/utils/themeAnimations.js` (`waveReveal`, `zoomWords`, `swaying`).
  - `src/Components/Common/Themes/TypeTwo.js`, `TypeThree.js` and `TypeFour.js`: import plus the `useEffect` body only. The commented-out old block at the top of TypeTwo was left untouched.
  - `package.json` / `package-lock.json`: `npm uninstall gsap`.
  - `readme.txt`: removed the GSAP line under Third-Party Libraries. The historical changelog line "GSAP updated to 3.15" was left as history.
- **Verified:**
  - 43 scenarios ran with GSAP 3.12.7 and with the new engine in jsdom, using a fake clock and seeded `Math.random`. The DOM text and inline styles matched exactly on every frame in all 43.
  - Scenarios covered:
    - every TypeTwo effect, every TypeThree option and TypeFour edge cases
    - multi-block pages, remount storms, sleep/wake and hidden tabs
    - 120/240 Hz and frame jitter, `offsetParent`, and a 130 s run
  - The final run used the exact production `src/utils` files.
  - A production build into the scratchpad contains no GSAP code.
- **Not done (on purpose):**
  - `build/` was not regenerated; run `npm run build`.
  - No version bump and no readme changelog entry.
  - The `gsapAnimation` attribute key was kept so saved blocks keep working.
- **Docs updated:**
  - `README.md`
  - `docs/02-architecture.md`, `04-block.md`, `05-themes.md`, `07-styles-css.md`, `09-build-dependencies.md`, `10-known-issues.md`
  - `ANIMATED-TEXT-BLOCK-PLUGIN-REVIEW-AUDIT.md` (Issue 2)

## 2026-12-05 — Feasibility: replace GSAP with custom code, same result
- **Request:** Can GSAP be removed and its animations reproduced exactly with custom code? Explore and report; no code changes.
- **Result:** Yes, with the native Web Animations API plus `linear()` easing sampled from GSAP's formulas. Hidden GSAP behaviours were found and documented (Zoom's `slow` ease falls back to `power1.out`; TypeFour's second tween never runs and its chars fade 0↔1; Wave Reveal `back` = 1.70158).
- **Files changed:** documentation only (`ANIMATED-TEXT-BLOCK-PLUGIN-REVIEW-AUDIT.md`, "Exact-parity findings").

## 2026-12-05 — Stop generating build/*.js.LICENSE.txt
- **Request:** Make the build stop producing `build/view.js.LICENSE.txt` automatically. Change nothing else.
- **Files changed:** `webpack.config.js` only. `optimization: {}` → `optimization.minimizer = [new TerserPlugin({ extractComments: false, terserOptions: { format: { comments: /@license|@preserve|^!/i } } })]`. License comments are kept inline in the JS (required by the GSAP, MIT and BSD terms), only the separate file is gone.
- **Verified:** production build into the scratchpad (`--output-path`): no `*.LICENSE.txt`; `GSAP 3.12.7` and `RequireJS text` notices are inline; view.js 88 KB and index.js 1.27 MB minified. The plugin's `build/` folder was not rebuilt or touched.
- **Docs updated:** `docs/09-build-dependencies.md`.
- **Note:** this does NOT fix audit issue 2 (GSAP license); GSAP is still bundled.

## 2026-12-05 — Issue 2 (GSAP) status check + fix plan
- **Request:** Is the GSAP license issue fixed? If not, give a way to fix it. No code changes.
- **Result:** NOT fixed (GSAP 3.12.7 still in TypeTwo/TypeThree/TypeFour, package.json, build, readme).
- **Files changed:** documentation only. Added "Issue 2 — current status & fix plan" to `ANIMATED-TEXT-BLOCK-PLUGIN-REVIEW-AUDIT.md`: replace GSAP with the native Web Animations API, mapped per theme, plus cleanup rules, steps and a test checklist.

## 2026-12-05 — readme Third-Party Libraries: credit Freemius Checkout JS
- **Request:** Add whatever applies from a pasted readme template (taken from a video-player plugin) to `readme.txt`. Change nothing else.
- **Files changed:** `readme.txt` only. Added the line `* [Freemius Checkout JS](https://github.com/Freemius/freemius-checkout-js) - MIT License (bundled at assets/js/fs.js …)`.
- **Not added:** plyr and the Sprite Fight sample video (not bundled in this plugin). The bpl-tools and service sections were already identical.
- **Docs updated:** audit report issue 1, `docs/10-known-issues.md`.

## 2026-12-05 — Fix audit issue 1: source code link in readme
- **Request:** Add the public source repo link to resolve "Source code availability". Change nothing else.
- **Files changed:** `readme.txt` only. Added a `== Source Code ==` section (repo URLs for animated-text-block-wp and bpl-tools, plus "How to build" steps) before `== Third-Party Libraries ==`. No code changed.
- **Verified:** the repo is the git `origin`, it's public, and it tracks `src/`, `dashboard/`, `package.json` and `webpack.config.js` at `2eadd30`.
- **Docs updated:** `ANIMATED-TEXT-BLOCK-PLUGIN-REVIEW-AUDIT.md` (issue 1 resolution note), `docs/10-known-issues.md` (moved to Resolved), `docs/09-build-dependencies.md` (release note).
- **Still open under issue 1:** credit Freemius Checkout JS (`assets/js/fs.js`) and link the freemius-lite build source.

## 2026-12-05 — WordPress.org review compliance audit (read-only)
- **Request:** Verify 10 WordPress.org review issues (source availability, GSAP license, min WP version, apiVersion, external files, direct access, PHP version, activation, dev standards, overall compliance) and report. No code changes allowed.
- **Source changes:** none. A stubbed PHP harness was run from the session scratchpad only.
- **Docs created:** `ANIMATED-TEXT-BLOCK-PLUGIN-REVIEW-AUDIT.md`. **Docs updated:** `README.md` (index), `docs/10-known-issues.md` (compliance section).
- **Key results:** GSAP 3.12.7 under a non-GPL license (Critical). Source/build instructions not shipped or linked. CodePen-hosted font. `render.php` and Freemius-lite files lack ABSPATH guards. apiVersion 2. `Requires at least: 6.5+` format. Freemius-lite assets load on every admin page. The uninstall option does nothing.
- **Observed:** the working-tree `build/` is a dev rebuild that differs from git HEAD (not made by Claude).

## 2026-12-05 — Initial exploration & documentation
- **Request:** Explore the whole plugin and create a permanent knowledge base in `.claude/`.
- **Source changes:** none (documentation only).
- **Docs created:** `CLAUDE.md`, `README.md`, `CHANGELOG.md`, `docs/01-overview.md` … `docs/10-known-issues.md`.
- **State documented:** plugin v1.2.9, git HEAD `2eadd30` ("Version 1.2.9: Add Black Friday deal page").
