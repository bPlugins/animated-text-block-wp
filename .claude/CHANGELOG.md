# Knowledge-base changelog

Record every task done on the plugin here (newest first): date, request summary, files changed, docs updated.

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
