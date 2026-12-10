# 10 — Known Issues, Quirks & Dead Code

Found during the initial exploration (2026-12-05). Fix only when asked, then move the item to "Resolved" (struck-through items below are fixed; see Resolved).

## Functional bugs
1. ~~Delete-data-on-uninstall does nothing~~ → fixed 2026-12-05 with `uninstall.php` (see Resolved).
2. **Responsive size CSS** (`Style.js`): the mobile breakpoint outputs `height` using `animatedSize.width.mobile`; the "mobile height" rule for type1 sits in the tablet breakpoint; the default theme is missing from tablet/mobile width rules.
3. **block.json typos:** `"defalut"` in `extraOptions` and `suffixColor` → these have no defaults (suffix color falls back to inherited color until a theme preset sets `#000`/`#fff`).
4. **Theme switch overwrites content**: `themeSwitch()` replaces `content` (and all styling) with preset text whenever the style changes.
5. **Sentence separators differ**: Wave Reveal (`type2`) splits on `" | "` (spaces required), Zoom (`type3`) splits on `"|"`.
6. **TypeThree color**: reads `color` from `gsapAnimation` (normally undefined) instead of `attributes.color`; works only because the color is inherited from `.content` CSS.
7. **TypeFour** splits by characters via `innerText`, so spaces collapse (UI shows a warning).
8. ~~"Anybody" @font-face always emitted with an external CodePen S3 URL~~ → fixed 2026-12-05 (see Resolved).
9. ~~**Hardcoded `/wp-admin/...` upsell links** (`pricingPage` in utils/data.js; the `AdvertiseCard` links were removed on 2026-12-07) break on sub-directory WordPress installs.~~ → fixed 2026-12-10 (see Resolved).
10. ~~Shortcode renders block `[0]` unchecked~~ → fixed 2026-12-06: it renders the first `atb/animated-text` block only, `''` otherwise (see Resolved).
11. Editor note "Loop will not work instantly in editor! you have to refresh the page." is outdated — the preview remounts on change since 1.2.6.

## Mismatches / cosmetic
- (Resolved 2026-12-05) Readme claimed GSAP 3.15; GSAP is now removed entirely and the readme line deleted. Old changelog entries (readme + `dashboard/utils/data.js`) still mention "GSAP updated to 3.15" as history.
- Readme lists Highlight / Text Scroll / Modern Effects / Trigger & Playback and "14 styles"; none exist in the free source (Pro only).
- Demo descriptions in `dashboard/utils/data.js` are copied from a video-player plugin ("Clean player with basic controls", …).
- Demo labels vs URLs: "Typewriter" → theme-7, "Stretch Wave" → theme-8 while CSS suggests type7 = Stretch Wave, type8 = Typewriter.
- ~~`ThemeSwitcher` uses text domain `counters-block`~~ and ~~i18n npm scripts generate `animated-text` domain files~~ → fixed 2026-12-06 (see Resolved).
- `textAlign` attribute has no UI control (only set via transforms).
- ~~Settings.js destructuring defaults for `gsapAnimation` differ from block.json (e.g. perspectiveDepth 800 vs 500, scaleY 0.5 vs 0.2, animateType 'wave' vs 'glitch'); they're unused in free.~~ Unused names removed 2026-12-09; only `randomColor` and `animateType = 'wave'` (both used) remain. The `alert*` states in Settings.js are never set, so their notices never show (kept as is).

## Dead / unused code
- ~~`AnimatedTextBlockPlugin::renderTemplate()`~~ → removed 2026-12-06.
- `animated-text-block-view` script & style registered on every admin page; only the `animated-text-block-view` style is used (as dependency of dashboard css). (`animated-text-block-font-awesome` was removed 2026-12-10.)
- Settings.js: `alertAnimationSpeed/alertRandomColor/alertShadow` state, unused imports (`PanelRow` used; `withSelect` props `device`, `siteURL` unused), commented-out `ProModal` (removed 2026-12-10 with `pricingPage`).
- `src/utils/options.js`: `FeaturesPro`, `splitText`, `animateTypeOptions`, `proFeatures` unused (`helpfulLinks` deleted 2026-12-10).
- `src/utils/data.js`: `siteURL`, `dashPrefix` unused (`pricingPage` deleted 2026-12-10) (`animatedIcon`, a remote ps.w.org URL, was deleted 2026-12-06) (except via imports in Settings: `pluginSlug`, `animatedTextDocs`).
- Commented-out old TypeTwo implementation at top of `TypeTwo.js`.
- `src/utils/proModal.zip` (archived component), repo zips. (The 6 unused marketing GIFs in `assets/images/` were deleted on 2026-12-08; see Resolved.)
- `.bPlAdminDetails` CSS. (The `dashboard/post.js` `#ttbCopyBtn` handler was removed on 2026-12-10; see Resolved.)
- Pro theme CSS (`type1`, `type5`–`type10`) shipped in free bundle (the presets were removed on 2026-12-08; see Resolved).
- `.eslintrc.js` globals for Swiper/Lottie/Plyr/Chart (template leftovers).

## WordPress.org compliance (from the 2026-12-05 audit; full details in `../ANIMATED-TEXT-BLOCK-PLUGIN-REVIEW-AUDIT.md`)
- Before the next WP.org review, GitHub must match the release: push the current source to `bPlugins/animated-text-block-wp` and create a tag with the release version. The readme's Source Code section says each release is tagged. The GitHub repo still has the old GSAP code and lacks the new files. (All Source Code links are in the readme now; see Resolved.)
- ~~`dashboard.css` @imports Google Fonts; admin images from bplugins.com and ps.w.org~~ → fixed 2026-12-06 (local fonts and images; see Resolved). The Pricing/Compare tabs still fetch `api.bplugins.com` and the Demos tab iframes `bblockswp.com` on click (both disclosed in the readme).
- ~~`public/css/animate.min.css` is the 2012 Animate.css shipped with Textillate, with a global `body{-webkit-backface-visibility:hidden}` rule~~ → replaced by Animate.css 4.1.1 compat on 2026-12-10 (WP.org review LIB-1; see Resolved).
- Block typography can load a user-picked Google font from fonts.googleapis.com (bpl-tools `getTypoCSS().googleFontLink`); disclosed in the readme only (decision Q2).
- 2026-12-08 review of the "Animated Text Block — WordPress.org Compliance Audit" doc: kept on purpose (not guideline violations, or a change would alter old users' sites): the Google font load above (editor-picked font with the per-block "Load Google Font" switch; a site-wide off-by-default switch would drop fonts on existing sites); the theme-preset values `animationSpeed`/`repeatDelay`/`autoRepeat`/`textShadow`/`randomColor` read by `view.js` (the free themes need them and the free editor has no locked controls for them); the `atb/animated-text` block name, `atb_demo_page` slug, `atbDashboard` id and `[animated-text]` shortcode (legacy names, renaming breaks saved content or links); Textillate/Lettering/2012 Animate.css (MIT, working; replacing them would change the Default theme's animation). Later, on 2026-12-10, the WP.org review (LIB-1) asked for current versions: Animate.css and Lettering were updated (see Resolved); Textillate 0.4.1 is still its latest release; the review's LIB-2 then flagged Textillate/Lettering as unmaintained, and both were replaced by own code the same day (see Resolved). The audit's "`languages/` does not ship" was wrong (it is in the zip), and `assets/images/animated-text-block.png` is used (dashboard thumbnail).

## Resolved
- **2026-12-10 — Unused `.pro-tag` CSS (WP.org review TRL-4):** the purple "PRO" pill rule under `.theme-name` in `src/utils/panel/style.scss` is gone (`build/index.css` −219 bytes, the only build change besides the `index.asset.php` hash). No element ever used the class (the `ThemeSwitcher` renders only the theme label), so the editor looks the same: toolbar screenshots pixel-identical, the same 4 buttons save `default`/`type2`/`type3`/`type4`.
- **2026-12-10 — Unused Font Awesome, empty build file, unused npm deps (WP.org review LIB-4):** Font Awesome CSS + 3 fonts + handle removed (no screen used it), unused `helpfulLinks` deleted, `post.scss` imported by `post.js` so there is no empty `build/shortcode-style.js` any more (the CSS is now `build/shortcode-js.css`, byte-identical), `split-text`/`install`/`gulp` uninstalled. The "stale SVN files" part is a deploy step and was left to the user (SVN not touched): list in CHANGELOG.
- **2026-12-10 — Textillate and Lettering unmaintained (WP.org review LIB-2):** replaced by `src/utils/defaultAnimation.js` (own code, no jQuery). `public/js/jquery.textillate.min.js` and the `animated-text-block-textillate` handle are gone; the front end of a page with the block no longer loads jQuery/jQuery Migrate for ATB. Old vs new tested side by side in Chromium (20 scenarios): same DOM, same order of class/visibility changes, timing within frame noise. Details: docs/05 "default".
- **2026-12-10 — Outdated libraries (WP.org review LIB-1):** Animate.css 2012 → 4.1.1 `animate.compat.css`, Lettering.js 0.6.1 → 0.7.0 (escape patch kept; 0.7.0's aria attributes left out so screen readers still read the text), React Router 7.1.5 → 7.18.7. The 2012 global `body{-webkit-backface-visibility:hidden}` rule is gone. Intended look change (user's choice): 33 of 53 Default-theme effects move differently, 4 run shorter, `shake` is mapped to `shakeX` in `src/utils/config.js` so saved blocks keep working, reduced-motion visitors get no movement. Details: docs/09 "Bundled third-party".
- **2026-12-10 — "Our Plugins" page removed (user request):** route, `OurPlugins` import, `displayOurPlugins`, the header link (build loader) and its CSS; readme External services no longer lists the WordPress.org Plugins API. The dashboard makes no request to api.wordpress.org and has no plugin install/activate code.
- **2026-12-10 — Uninstall routine removed (user request):** `uninstall.php`, the "Delete plugin data on uninstall" Danger Zone (Settings page), its AJAX handler `saveUninstallOption()` and the `deleteDataOnUninstall`/`uninstallNonce` dashboard data. Deleting the plugin keeps all data. The old options stay untouched in the database (the Pro plugin may read `atbDeleteDataOnUninstall`). Item 1 below ("Delete-data-on-uninstall does nothing", fixed 2026-12-05) is no longer applicable: there is no such setting.
- **2026-12-10 — Services Section review list applied (1.3.1):** Pro demos marked "(Pro)" with real descriptions; Danger Zone lists only what uninstall deletes; no `isPremium`/`.planBadge.isPro` in the build; class `Animated_Text_Block_Plugin` without `class_exists` wrapper; no global `window.copyBPlAdminShortcode`, dead `#ttbCopyBtn` handler removed; Font Awesome 7.3.1; empty en_US language files removed; `build/dashboard.js` parseable by `wp i18n make-pot` again. Not done (not code): CI workflow (`.github/`), link checks in a browser (gnu.org, bblockswp.com, Freemius terms/privacy, buymeacoffee), Pro + free activation on TasteWP.
- **2026-12-10 — WP.org automated review (4 issues):** (1) phoning home: Pricing/Feature Comparison use bundled product data (no api.bplugins.com request); Google Fonts behind the "Load Google Fonts" setting, off by default (existing sites that already show a Google font start on). (2) readme select-pure link (GitHub repo deleted, 404) → jsDelivr 0.6.3 source. (3) Welcome Pro card no longer lists looping / multiple lines (free features); readme Pro "Auto Repeat" reworded. (4) `uninstall.php` detects Pro with `get_plugins()` instead of `dirname( __DIR__ )`.
- **2026-12-09 — Build warnings cleared:** `npm run build` had 3 webpack warnings: ESLint (24 = 22 unused variables in `Settings.js` + 2 `console` calls in `dashboard/post.js`) and 2 from `build-tools/strip-admin-remote-css.js` (bpl-tools v2.0.1 removed the Google Fonts `@import` and the notice-hiding rule itself). Now 0 warnings; old-build vs new-build UI capture 0 diffs.
- **2026-12-08 — Compliance-audit doc fixes:** readme "#1 … Trusted by 4000+" line, "Best" wording, the "unlock"/rocket Pro heading and the double space after `Contributors:` fixed; block's hidden `display:none` + `aria-hidden` text div replaced by `<noscript>` (layout proven identical); inline `onclick` removed from the CPT shortcode column (`dashboard/post.js` binds the click); Pro presets `type1`, `type5`–`type10` removed from `themeSwitch` (unreachable from the free picker; the 4 free presets are identical); 6 unused GIFs deleted; duplicate `assets/webfonts/*.woff2` left out of the zip and readme font paths point to `build/fonts/`.
- **2026-12-06 — WP.org review-sheet fixes (see `../WPORG-SHEET-ISSUES-PLAN.md` and CHANGELOG):** Textillate/Lettering stored XSS escaped (#18); Style.js values sanitised with a local `css()` helper (#37); shortcode renders only the first ATB block and `renderTemplate()` removed (#38); CPT `template_lock` removed (#48); dashboard Google Fonts self-hosted and the notice-hiding rule dropped via `build-tools/strip-admin-remote-css.js` (#4, #10, #35); dashboard images bundled (#2, #52, #56); `ANIMATED_TEXT_BLOCK_VERSION` localhost branch removed; text domain `counters-block` and legacy `animated-text*` language files fixed (#15, #20); ABSPATH guard in generated `*.asset.php` and `index.php` (#31); `uninstall.php` without `WP_PLUGIN_DIR` (#14); Animate.css licence header + real version string (#24); minimal Pro-lock CSS cleanup + `licenseActiveNonce` removed (#50); readme disclosures/corrections (#3, #8, #9, #25, #43, #44). All verified identical for old content with the baseline capture.
- **2026-12-06 — Black Friday Deal page and promo banner removed:** `includes/admin/Deal.php`, `includes/class-atb-promo-banner.php`, `assets/images/icon.svg`, the `#atbDeal` mount and `dealPageInfo`; the action link is always "Upgrade to Pro". The banner's inline `<style>`/`<script>` issue is gone with it. See CHANGELOG 2026-12-06.
- **2026-12-06 — Freemius-lite SDK removed:** `vendor/freemius-lite`, the `atb_fs()` init, the opt-in screen/notice/telemetry, `assets/js/fs.js`, the SDK parts of `uninstall.php` and `gulp-freemius-deploy` are gone. The local SDK patches listed below no longer apply. See CHANGELOG 2026-12-06.
- **2026-12-05 — Leftovers of the technical-issues report (Plugin Check, editor CSS, uninstall):**
  - Promo banner:
    - The icon is now bundled at `assets/images/icon.svg`, the same artwork as the WP.org icon. This fixes the Plugin Check `Offloading.OffloadedContent` ERROR.
    - The page slug comes from the `$plugin_page` global instead of `$_GET['page']`, which fixes the 4 NonceVerification warnings.
    - Behaviour is unchanged: it shows on the CPT list, add-new and Help & Demos screens; it is hidden on the deal page and generic screens; dismissal still uses localStorage.
  - `readme.txt` title is now `=== Animated Text Block ===`, matching the plugin header name. This fixes `mismatched_plugin_name`. The tagline "Add Typing and Looping Text Effects" was dropped from the title only.
  - Editor CSS: three unscoped bpl-tools rules (editor wrapper max-width, full-align max-width, `.components-button.has-icon .dashicon{margin:0}`) are left out of this plugin's build by `build-tools/strip-global-editor-css.js`. bpl-tools is unchanged, and ATB's UI is measured identical.
  - Uninstall: `uninstall.php` deletes the plugin's data only when the Dashboard setting is on and Pro isn't installed, and keeps the SDK uninstall event for opted-in sites.
  - Verified:
    - Plugin Check on the release layout: **"No errors found"**.
    - Clean WP on PHP 7.1, 7.4, 8.2 and 8.4: 33/33 each.
    - Banner: 8/8 on 7.1 and 8.4.
    - Uninstall: 4 scenarios (off, pro, on, on + opt-in) on 7.1 and 8.4.
    - Dashboard toggle through delete: end-to-end OK.
    - Local site: 58/58 and font 15/15.
    - debug.log empty.
- **2026-12-05 — Technical issues: direct access, PHP compatibility, activation, admin assets (audit 6, 7, 8, 9):**
  - ABSPATH guard added at the top of:
    - `src/render.php` (copied to `build/render.php`)
    - `vendor/freemius-lite/start.php`
    - `inc/Base/FS_Lite.php`, `FSActivate.php`, `Freemius_Lite.php`
  - `plugin.php` header: `Requires PHP: 7.1`. On PHP < 7.1, `plugin.php` shows an escaped admin notice and returns before loading anything, so PHP 7.0 doesn't fatal.
  - SDK fixes:
    - `private $api_endpoint;` (8.2 deprecation) and `throw $th;`
    - `self::FS_VERSION` instead of the undefined `$this->fs_version` (notice on opted-in deactivation)
    - the static-safe `FSActivate::_uninstall_plugin()`. Deleting the plugin on an opted-in site was a fatal error and the files weren't deleted.
  - Freemius-lite now loads `admin-notice.js`, prints the notice box and prints the opt-in inline script only when needed. Generic admin screens get none of them.
  - Verified on clean WP:
    - WP 6.5 on PHP 7.1, and WP 7.1.5 on PHP 7.4, 8.2 and 8.4: 33/33 each
    - PHP 7.0 guard: 9/9
    - Freemius notice and opt-in deactivation paths: 9/9 on PHP 7.1 and 8.4
    - delete on an opted-in site: OK
    - WP-CLI: clean
    - debug.log empty everywhere
    - Plugin Check: the render.php ERROR is gone
    - the Local site regression still passes, 58/58 and font 15/15
- **2026-12-05 — External font (audit issue 5, S3 `ETCAnybodyPB.woff2`):**
  - The original S3 URL already returned **403 AccessDenied** (and `assets.codepen.io` returned 404), so the font was broken for everyone.
  - Replaced by the official OFL release of the same typeface, Anybody v1.110 (variable wght 100–900, wdth 50–150, slnt −10–0). It's bundled at `assets/webfonts/Anybody-VF.woff2` with `Anybody-OFL.txt`.
  - The `@font-face` moved from `Style.js` (inline per block) to `src/style.scss`, with the same family name and descriptors. No JS-runtime change: an asset import from JS was avoided because it would add webpack's auto-publicPath runtime to `view.js`.
  - Readme Third-Party Libraries now credits the font.
  - Verified in Chromium (15/15 font checks, plus 58/58 regression checks):
    - The font loads from `build/fonts` with 200 in the editor iframe and on the frontend.
    - Text renders in Anybody, and the width and weight axes work.
    - A fresh visit doesn't download the font unless `.type7` text needs it.
    - There are 0 S3 or CodePen requests and 0 external font requests from the block.
  - Old release zips in the plugin folder still contain the old URL; they're artifacts and weren't touched.
- **2026-12-05 — Toolbar deprecation "Using custom components as toolbar controls":**
  - Cause: the plugin's own toolbar controls weren't real toolbar items, so WP dropped the whole block toolbar to its non-accessible fallback and logged the warning.
  - Fixed in `Settings.js` (`DropdownMenu` → `ToolbarDropdownMenu`, same props) and `utils/panel/ThemeSwitcher.js` (theme buttons and the "More Styles" button → `<ToolbarItem as={Button}>`, same classes and props).
  - Result:
    - same look and behaviour
    - arrow-key navigation now works
    - no warning
  - No attribute or saved-content change.
- **Not a plugin issue (left alone): `global-styles-css-custom-properties-inline-css was added to the iframe incorrectly`.**
  - The warning is WordPress core's own: `script-loader.php:3253`, hooked at `default-filters.php:643` on `enqueue_block_editor_assets`.
  - It appears on an empty post before any ATB block is added. It's triggered by the theme's `.wp-block-button` variables.
  - It must not be dequeued from the plugin, because that would break the editor's theme colours.
- **2026-12-05 — Block apiVersion (audit issue 4):** `src/block.json` now has `"apiVersion": 3`; the running `npm start` watcher copied it to `build/block.json`. Tested in a real browser (Playwright/Chromium) on WP 7.1.5 with Twenty Twenty-Five:
  - Editor: the post editor is an iframe even with v2 on WP 7.1. The v2 deprecation warning is gone with v3.
  - Animation: Default (textillate + Animate.css), type2, type3 and type4 all animate inside the iframe and on the frontend. Animate.css keyframes and the `<style>` block apply inside the iframe.
  - Save and reload: attributes are identical, all blocks are valid, there are no invalid-block warnings, and there are no JS errors.
  - Why no code change was needed: `Default.js` uses the iframe document's jQuery, or else the parent one (since 2026-12-10 it uses no jQuery: `defaultAnimation.js` builds nodes with `contentEl.ownerDocument`). `themeAnimations.js` creates nodes with `container.ownerDocument`, and `animationKit.js` reads `el.ownerDocument` (`motion.js` did the same until 2026-12-10).
  - Still open (not caused by apiVersion):
    - `Settings.js:419` reads `select('core/editor')` without a guard. It may throw in the classic-theme Widgets editor or Customizer, where `wp-editor` isn't loaded. Not testable on this block-theme site.
    - `editorScript` still pulls in the unused `wp-api` / `wp-api-request`.
    - ~~The text-alignment toolbar logged a 5.6 deprecation warning~~ fixed the same day (see the next entry).
- **2026-12-05 — Minimum WordPress version (audit issue 3):** `readme.txt` has `Requires at least: 6.5` (no `+`) and `Requires PHP: 7.1`. The `plugin.php` header now has the same two fields. 6.5 is the real minimum the code needs (`core/editor` `getDeviceType()`).
- **2026-12-10 — Hard-coded `wp-admin` URLs (WP.org review STD-5):** dashboard "Start Now" (`dashboard/utils/data.js`) now uses `${adminUrl}` from `admin_url()` (the relative `wp-admin/…` link gave a 404); the unused `pricingPage` (`${location.origin}/wp-admin/…`) export in `src/utils/data.js` and the commented-out `ProModal` block in `Settings.js` that referenced it were deleted. Still open (deploy step): `svn rm trunk/uninstall.php`.
- **2026-12-10 — `motion.js` was a GSAP port (WP.org review LIC-1):** the 2026-12-05 engine reproduced GSAP core internals (ticker constants, Timeline.render, `zTime`/`tTime`) while its header said "Original code". Deleted; type2/3/4 now compute each element's look from elapsed time with `src/utils/animationKit.js` (no timeline engine). Same output as before within 0.0001 on 40 scenarios (jsdom + Chromium); see `docs/05-themes.md`.
- **2026-12-05 — GSAP licence (audit issue 2):** GSAP removed. type2/3/4 run on the plugin's own engine `src/utils/motion.js` + `src/utils/themeAnimations.js`, verified frame-for-frame identical to GSAP 3.12.7 (43 scenarios, see `docs/05-themes.md`). `gsap` uninstalled, readme GSAP line removed. `build/` still needs `npm run build`.
- **2026-12-05 — Source code availability (plugin's own source):** `readme.txt` now has a `== Source Code ==` section (just before `== Third-Party Libraries ==`). It links the public repo https://github.com/bPlugins/animated-text-block-wp and https://github.com/bPlugins/bpl-tools, with build steps.
- **2026-12-05 — `assets/js/fs.js` credited:** `readme.txt` Third-Party Libraries now lists Freemius Checkout JS (MIT, https://github.com/Freemius/freemius-checkout-js).
- **2026-12-05 — freemius-lite source linked:** the readme `== Source Code ==` section now links every compiled file's source:
  - plugin `build/` → `bPlugins/animated-text-block-wp` (with a note that each release is tagged)
  - bpl-tools
  - `vendor/freemius-lite/build/` → https://github.com/bPlugins/freemius-lite (public; checked logged-out, has `src/` and `package.json`)
  - `assets/js/fs.js` → freemius-checkout-js
