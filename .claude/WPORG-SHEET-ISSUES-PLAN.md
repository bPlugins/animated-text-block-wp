# ATB: WordPress.org review-sheet issues, audit and fix plan (2026-12-06)

**Source:** two Google Sheet tabs (gid 1350001 and gid 1869602010), read 2026-12-06. They were de-duplicated into 57 issues in `C:/Users/shiha/AppData/Local/Temp/claude/s/059460121661/scratchpad/ISSUES-UNIQUE.md`. The issues come from WP.org review emails for many bPlugins plugins, so each one was checked against **Animated Text Block 1.2.9** (working tree of 2026-12-06, after the Freemius, Deal and banner removal).

**Audit mode:** read-only. No plugin or bpl-tools code changed, nothing was built, and no posts or settings were saved. The checks used:
- grep of the plugin (without node_modules) and of `build/`
- wp-cli (WP 7.1.5, PHP 8.2.29, `WP_DEBUG` on; Plugin Check is not installed)
- Playwright network logging on the frontend (pages 5 and 241), the dashboard tabs, the CPT list, plugins.php, the WP dashboard and the editor of page 5
- a browser-only injection test that intercepts page 5's HTML and swaps the `data-attributes` JSON; nothing was saved
- `curl` of every readme link and `git ls-remote` of both GitHub repos

Scratch scripts are in `.../scratchpad/plan-atb/` (`net.cjs`, `net.json`, `xss.cjs`).

Status key:
- **Applies:** needs a fix.
- **Already fixed:** verified in code.
- **N/A:** the feature or pattern does not exist in ATB.
- **Verify:** recheck at release time.
- **Blocked-bpl-tools:** only fixable in bpl-tools, so the user decides.

## 0. Implementation status (2026-12-06)

Implemented on 2026-12-06 with the user's decisions (Q1 remove `template_lock`, render the first ATB block; Q2 readme only; Q3 drop the notice rule plugin-side; Q4 bPlugins terms/privacy for bblockswp.com; Q5 keep Font Awesome and the Animate.css rules, header + version string only; Q6 minimal; Q7 readme text only; Q8 Pro out of scope, no version bump, no commit/tag/zip). bpl-tools untouched (clean at `4f63ee3`). Details and verification: CHANGELOG 2026-12-06 "WP.org review-sheet fixes".

| # | Status | How |
|---|---|---|
| 2, 52, 56 | **Fixed** (F5) | Dashboard logo/Pricing logo → existing `assets/images/logo.png` (same bytes Chromium got from ps.w.org), Welcome thumbnail → new `assets/images/animated-text-block.png`; unused `media.banner` dropped; `pluginUrl` added to `data-info` |
| 3 | **Fixed (readme)** / release part deferred | bpl-tools commit `4f63ee3` pinned in `== Source Code ==`. The "each release is tagged" sentence becomes true only when the 1.3.0 tag is created (F13, out of scope) |
| 4, 10 | **Fixed** (F4a) + readme (F4b) | `build-tools/strip-admin-remote-css.js` removes the Google Fonts `@import`; `dashboard/fonts.scss` serves the same 13 Lato/Roboto woff2 files (Google's own @font-face/unicode-range) from `assets/webfonts/`. Block typography Google Fonts: disclosed in the readme (Q2) |
| 8 | **Fixed (readme)** | bPlugins API "When"/"Data Sent" corrected (product ID 17879, IP, UA, referrer). Fetch-on-click needs bpl-tools (Blocked, Q7) |
| 9 | **Fixed (readme)** | Shortcode, Prefix/Suffix, Multiple Animated Sentences moved from Pro to Features; "Our Effect" → "Out Effect" |
| 14 | **Fixed** (F11) | `uninstall.php`: `dirname( __DIR__ ) . '/animated-text-block-pro/plugin.php'` |
| 15, 20 | **Fixed** (F8) | ThemeSwitcher default label `__('More Themes','animated-text-block')`, renders `{buttonLabel}`; Settings passes `__('More Styles','animated-text-block')`; 5 legacy/misnamed language files deleted; i18n scripts use `animated-text-block`. bpl-tools strings without domain: Blocked-bpl-tools |
| 18 | **Fixed** (F1) | `public/js/jquery.textillate.min.js`: Lettering injector escapes `& < >`; normal text byte-identical |
| 24 | **Fixed (minimal, Q5)** | Animate.css: licence header added (rules byte-identical), registered with `ATB_VERSION` instead of the wrong `4.1.1`; readme versions (Textillate 0.4.1, Lettering 0.6.1, Animate.css 2012 edition, FA 6.4.2). Font Awesome unchanged (Q5) |
| 25 | **Fixed (readme)** | New entries: Google Fonts (block typography), bBlocks demo site; Lato/Roboto credited |
| 31 | **Fixed** (F10) | Inline webpack plugin adds `if ( ! defined( 'ABSPATH' ) ) { exit; }` to all 5 `build/*.asset.php`; `index.php` guarded |
| 35 | **Fixed** (F6) | Notice-hiding rule removed by the same loader; `ATB_VERSION` is always `'1.2.9'` (localhost `time()` branch removed). No activation redirect existed |
| 37 | **Fixed** (F2) | `Style.js` local `css()` helper on alignment/textAlignment/textAlign/color/prefixColor/suffixColor/text-shadow |
| 38 | **Fixed** (F3) | `displayContent()` renders the first top-level `atb/animated-text` block or `''`; `renderTemplate()` removed |
| 43 | **Fixed (readme)** | bblockswp.com demo iframe disclosed with bPlugins Terms/Privacy (bblockswp.com is the bPlugins demo site, Q4) |
| 44 | **Fixed (readme)** | WordPress.org `about/tos/` (404) line removed; new Service URLs are pages that answer 200 |
| 46 | **Deferred** (F13) | Version bump 1.3.0, commit/push/tag, zip, SVN upload and review reply are out of scope (Q8) |
| 48 | **Fixed** (F3, Q1) | `template_lock` removed, `template` kept |
| 50 | **Fixed (minimal, Q6)** | `AdvertiseCard` imported from `ProControls/AdvertiseCard` (drops unused Pro-control CSS from `build/index.css`), `.locked`/`-labelPro` rules removed, `licenseActiveNonce` removed. Pro theme CSS/presets and Anybody font kept (Q6 minimal) |

F13 release note (not done): bump 1.2.9 → 1.3.0 (plugin header, `ATB_VERSION`, readme Stable tag, `dashboard/utils/data.js` changelog), add readme changelog lines ("Security: escaped animated text in the Default style (Textillate/Lettering)", "Security: sanitized style values in the block CSS", "Shortcode renders only the Animated Text block", "Dashboard: fonts and images bundled, no Google Fonts/remote images; other admin notices are no longer hidden", "Readme: external services and libraries documented"), `npm run build`, commit + push, create tag `1.3.0` (the readme says releases are tagged), zip without dev files (include `assets/webfonts/*` incl. the new Lato/Roboto files and OFL texts, `assets/images/logo.png` and `animated-text-block.png`), Plugin Check, PHP 7.1 lint, SVN, reply to the review email.

## 1. All 57 issues

| # | Short title | Status | Evidence |
|---|---|---|---|
| 1 | Block apiVersion < 3 | Already fixed | `src/block.json:2` and `build/block.json:2` have `"apiVersion": 3` |
| 2 | Remote media (images/video from 3rd-party servers) | **Applies** | Dashboard Welcome and Pricing load `https://ps.w.org/animated-text-block/assets/icon-128x128.png` and `https://bplugins.com/wp-content/themes/b-technologies/assets/images/products/animated-text-block.png` (runtime, `net.json` dash/dash-welcome). Source: `dashboard/utils/data.js:20-22` (media.logo/banner/thumbnail) and `:392` (pricingInfo.logo). The demo iframes are covered in #43. No remote media in the block, editor or frontend (page 5: 0 external requests) |
| 3 | Source code / public repo, tags | **Applies** (release process) | readme `== Source Code ==` (readme.txt:153-168) says "each release is tagged", but `git ls-remote origin` shows **no tags**. GitHub `main` = local HEAD `c6a7a31`, but the working tree has uncommitted changes (Freemius, Deal and banner removal). bpl-tools GitHub `main` (0a0ada4) has moved past the bundled commit `4f63ee3` (still in its history), and the readme does not pin it |
| 4 | Google Fonts loaded without consent and not in readme (closure reason) | **Applies** | (a) Admin: `build/dashboard.css:1` has `@import url(https://fonts.googleapis.com/css2?family=Lato…Roboto…)`, from `../bpl-tools/Admin/style.scss:3` (imported by `dashboard/admin.js:2`). Runtime: the dashboard loads fonts.googleapis.com and 4 fonts.gstatic.com files. (b) Block: `src/Components/Common/Style.js:53` outputs `getTypoCSS('', typography).googleFontLink`, from `bpl-tools/utils/getCSS.js:186-190`: `@import url(https://fonts.googleapis.com/css2?family=…)`. This happens on the frontend (`build/view.js`) and in the editor (`build/index.js`) whenever an editor picks a font family; the "Load Google Font" toggle (`bpl-tools/Components/Typography/Typography.js:89`) defaults to on. Default blocks set no family, so page 5 makes 0 Google requests. The readme does not mention Google Fonts |
| 5 | TikTok embed.js everywhere | N/A | No TikTok code ("tiktok" in build = icon names only) |
| 6 | Non-GPL libraries (GSAP, Fancybox) | Already fixed | GSAP removed 2026-12-05; `greensock`, `gsap.com`, `fancybox` and `magnific` occur 0 times in build/public/assets |
| 7 | Readme features missing from SVN / files not committed | N/A (see release checklist) | All features are in the plugin. At release, check that the zip has `uninstall.php`, `build/fonts/`, `languages/` and `public/` |
| 8 | Phoning home without consent | **Applies** (readme accuracy; decision) | No template library. The Pricing and Feature Comparison tabs fetch `https://api.bplugins.com/wp-json/bpl/v1/products/17879` when opened (runtime `dash-pricing`; bpl-tools Pricing/FeatureCompare). The browser sends the admin IP and the site origin as Referer. readme.txt:192 says "Only the plugin slug is transmitted; no personal or site data", which is inaccurate: the request carries the product ID 17879, the IP and the referrer origin |
| 9 | Trialware / locked features | N/A for code; **Applies** (readme) | The free code has no locked controls: `Settings.js` shows `AdvertiseCard` upsells only, and the frontend `ThemeSwitch.js` renders only default/type2/type3/type4. But readme "Pro Features" (readme.txt:37-58) lists things that work in free: **Shortcode Support** (`[animated-text]`, plugin.php:67), **Prefix/Suffix Content** and **Multiple Animated Sentences** (Settings.js prefix/suffix inputs; type2/type3 "\|" sentences). The issue text names this exact pattern ("the shortcode … called Pro in the readme") |
| 10 | Remote files / CDNs (Font Awesome, WebFont, Google webfonts) | **Applies** (same as #4a) | Only the Google Fonts @import in `build/dashboard.css`. Font Awesome is local (`assets/css/font-awesome.min.css`). The `cdnjs` html5shiv string in `build/index.js` is a code-editor snippet text inside a bpl-tools/Ace dependency and is never loaded (0 cdnjs requests in the editor) |
| 11 | bfields library path | N/A | No bfields |
| 12 | Analytics/report caps | N/A | No analytics |
| 13 | Review link with 5-star filter | N/A (already correct) | All review links are `https://wordpress.org/support/plugin/animated-text-block/reviews/#new-post` (`src/utils/options.js:199`, `build/index.js`, `build/dashboard.js`); no `filter=5` |
| 14 | WP_PLUGIN_DIR / WP_PLUGIN_URL used | **Applies** (S) | `uninstall.php:47` uses `file_exists( WP_PLUGIN_DIR . '/animated-text-block-pro/plugin.php' )`. Nothing else uses it (plugin.php uses `plugin_dir_url/path`) |
| 15 | Text domain ≠ slug, old language files | **Applies** | `src/utils/panel/ThemeSwitcher.js:57` uses `__(buttonLabel, "counters-block")`. `languages/` still has 4 legacy `animated-text-*` files (`animated-text.pot`, `animated-text-en_US.po/.mo`, `animated-text-en_US-1b98….json`) and the misnamed `animated-text-block-animated-text-en_US-1b98….json`. `package.json` i18n scripts still write the `animated-text` domain. Every other call uses `animated-text-block` (103 calls). bpl-tools strings in the build (e.g. "Join Now →", "Leave a Review") have **no domain**, so the Blocked-bpl-tools part is listed in §4 |
| 16 | Requires at least invalid / header mismatch | Already fixed | plugin.php:7-8 has `Requires at least: 6.5` and `Requires PHP: 7.1`; readme.txt:5-8 has `6.5`, `Tested up to: 7.1` and `7.1`; no "6.5+" anywhere |
| 17 | AJAX dynamic-method recursion | N/A | The only AJAX handler is `atbSaveUninstallOption` (plugin.php:239), which is fixed-purpose |
| 18 | Output not escaped | **Applies** (new related finding) | The shortcode and column output are escaped (plugin.php:89-92, render.php:9-10). **But there is a stored XSS:** `public/js/jquery.textillate.min.js` (Lettering.js 0.6.1 `injector`) builds `'<span …>'+item+'</span>'` from `t.text()` (decoded text) and `.append()`s it as HTML. A Contributor who types `Hello <img/src/onerror=…>` as the animated text (default theme) runs script in visitors' and editors' browsers. Proven in the browser: the payload fired twice (`xss.cjs`) |
| 19 | Unmaintained Magnific Popup | N/A | Not used. Note: Textillate and Lettering.js are also unmaintained (see #24 and §4) |
| 20 | gettext with variable / missing domain | **Applies** | `ThemeSwitcher.js:57` passes the variable `buttonLabel` (default "More Themes" at :10; Settings.js:396 passes "More Styles") |
| 21 | Capability checks on saves | Already fixed | plugin.php:242-248 checks the nonce and then `manage_options`. No settings API, transients, import or reset |
| 22 | Deactivates other plugins / YouTube iframe | N/A | No `deactivate_plugins`. The Pro guard (plugin.php:38) only stops loading the free plugin. The Welcome video is commented out (`dashboard/utils/data.js:23-24`), so no YouTube iframe |
| 23 | Public cache key/expiry | N/A | No transients or cache |
| 24 | Outdated 3rd-party libraries | **Applies** (decision) | `public/css/animate.min.css` is Animate.css **3.x** (no `animate__` classes, global `body{-webkit-backface-visibility:hidden}`, no licence header) but is registered as `4.1.1` (plugin.php:193). `assets/css/font-awesome.min.css` is FA **6.4.2** (current 6.7.x/7.x). Lettering.js 0.6.1 / Textillate (2015) have no version in the readme. The readme Third-Party list has no versions except FA |
| 25 | Undocumented external services | **Applies** | Readme lists bPlugins API, WP.org API and Freemius Checkout. **Missing:** Google Fonts (admin dashboard and block typography), bblockswp.com demo iframes (#43), ps.w.org and bplugins.com images (#2/#56). The bPlugins API "Data Sent" is wrong (#8) |
| 26 | Direct core file loading | N/A | No `require`/`include` of core files |
| 27 | Form-block user registration | N/A | |
| 28 | register_setting without sanitize | N/A | No register_setting |
| 29 | Unclosed ob_start | N/A | No ob_start |
| 30 | High admin menu position | N/A | `register_post_type` has no `menu_position` (plugin.php:163-186), so WP places it after Comments |
| 31 | Missing ABSPATH guard | **Applies** (S, precaution) | Guarded: plugin.php:17, src/build `render.php:2`, uninstall.php:11 (`WP_UNINSTALL_PLUGIN`). **Unguarded:** the 5 generated `build/*.asset.php` (`dashboard`, `index`, `shortcode-js`, `shortcode-style`, `view`) and `index.php` ("Silence is golden"). They print nothing, but the issue says "every PHP file" |
| 32 | HEREDOC | N/A | |
| 33 | Freemius SDK collision | Already fixed | `vendor/` removed 2026-12-06; no SDK loaded |
| 34 | Option prefix overwrite | N/A | |
| 35 | Activation redirect / hidden notices / admin assets everywhere | **Applies** (part) | No activation redirect. Assets are scoped: plugins.php and index.php load **0** ATB files (runtime); CPT screens load only shortcode-style/js. **But:** `build/dashboard.css` contains bpl-tools `Admin/style.scss:5-22` `.notice, .fs-notice, … {display:none!important; …}`, which hides every other plugin's notices on the ATB dashboard. Also `ATB_VERSION` is `time()` when `HTTP_HOST === 'localhost'` (plugin.php:39), so the asset version changes on every load there |
| 36 | Shortcode shows draft/private/password posts | Already fixed | plugin.php:96-148 checks post type, password, status and capability (1.2.7) |
| 37 | CSS injection into `<style>` | **Applies** | `Style.js` puts raw attribute values into the `<style>`: `alignment` (l.78), `textAlignment` (l.81, 103, 107, 122, 132, 180), `textAlign` (l.84), `color` (l.102, 135, 138, 147), `prefixColor`/`suffixColor` (l.90-173). `getMultiShadowCSS` (bpl-tools getCSS.js:104-114) does not sanitize. Browser proof: `color: 'red;}</style><img …>'` lands verbatim in the block `<style>`. React's textContent stops the `</style>` breakout, but arbitrary CSS injection (`red;} body{…}`) works for anyone with `edit_posts` |
| 38 | Shortcode renders first block unchecked | **Applies** | `displayContent()` (plugin.php:150-154) does `render_block( parse_blocks(...)[0] )` with no `blockName` check (and gives null/whitespace for an empty post). The duplicate `renderTemplate()` (l.214-218) is unused |
| 39 | Requires PHP missing / newer syntax | Already fixed | plugin.php:8 and readme.txt:8 say 7.1; the PHP < 7.1 guard is at plugin.php:22-35; no 7.4/8.0-only syntax in plugin PHP |
| 40 | Activation clean with WP_DEBUG | Already fixed (re-verify at release) | Clean-install tests 2026-12-05 (WP 6.5/PHP 7.1 … 8.4, 33/33, debug.log empty). No ATB lines in the current debug.log. Re-run after this round, because the SDK was removed afterwards |
| 41 | SweetAlert2 remote call | N/A | Not bundled (0 matches) |
| 42 | Unquoted uniqueId attribute | N/A (already correct) | render.php:10 has `id='<?php echo esc_attr( $id ); ?>'` (quoted; esc_attr encodes `'`) |
| 43 | Dashboard demo iframes from bblockswp.com not in readme | **Applies** | `dashboard/utils/data.js:281-384`: 16 `https://bblockswp.com/demo/…` URLs, `type: 'iframe'`. Runtime: clicking a card opens an `<iframe src="https://bblockswp.com/demo/animated-text-default/">`. Not in the readme. (The new-tab variant was reverted by the user on 2026-12-06, so the iframe stays) |
| 44 | Readme links 404 | **Applies** (S) | `https://wordpress.org/about/tos/` gives **404** (readme.txt:200). The other links give 200, or 403 to bots only (gnu.org gives 200 with a browser UA; buymeacoffee blocks bots). `https://bblockswp.com/privacy-policy/` gives 404, which matters for #43 |
| 45 | dash.js SOAP schema URL | N/A | Not bundled |
| 46 | Resubmission (new version + reply in 60 days) | **Applies** (process) | Bump to 1.3.0, build, zip, upload, reply to the email (see §3) |
| 47 | Analytics collector poisoning | N/A | |
| 48 | CPT template_lock restricts core blocks | **Applies** (decision) | plugin.php:183-184 has `'template' => [['atb/animated-text']], 'template_lock' => 'all'` on the `animated-text-block` CPT |
| 49 | Readme / library call Pro templates "locked" | N/A | No "locked" wording in readme.txt or `dashboard/utils/data.js` (grep) |
| 50 | Unused Pro-lock code in free | **Applies** (decision on scope) | `build/index.css`: `.bplProIdentifier` ×7 (from `bpl-tools/ProControls/BControlPro`/`RadioControlPro` scss, pulled in because `Settings.js:8` imports the ProControls **index**), `labelPro` ×18 and `.locked` ×2 (plugin's own `src/utils/panel/style.scss:41,112-133`). Pro-theme CSS/presets for type1, type5-10 sit in `build/view.css` (type10 ×11 …), `Style.js` selectors and `config.js`. The Anybody font is used only by `.type7`, a Pro theme the free plugin never renders. The `licenseActiveNonce` (`bPlLicenseActivation`) printed by plugin.php:227 is passed through `dashboard/utils/data.js` but unused (no Activation route) |
| 51 | googleusercontent images vs readme | N/A | |
| 52 | Readme says "administrators" but page open to edit_posts; Pricing logo from ps.w.org | **Applies** (logo part) | The Help & Demos cap is `manage_options` (plugin.php:208), so the readme is consistent. `pricingInfo.logo` is ps.w.org (`dashboard/utils/data.js:392`), same fix as #2 |
| 53 | Readme links free Codestar edition | N/A | No Codestar |
| 54 | Readme near 2,500-word cap | N/A (ok) | Description 683 + Source Code 137 + Third-Party 340 = ~1,160 words; the planned additions (~250) keep it under 1,500 |
| 55 | Fixes only in free | Decision | The Pro plugin (not in this folder) likely shares the Textillate XSS, Style.js CSS and shortcode code, so the same fixes should be ported (see §4) |
| 56 | Dashboard logo from ps.w.org; Freemius pricing GA/remote script | **Applies** (images) | Same as #2. Freemius Checkout JS is bundled (no remote script on load; the Pricing tab only fetches api.bplugins.com) and documented (readme.txt:203-208) |
| 57 | Podcast feed SSRF / SSL verify | N/A | |

**Counts (57):** **Applies 23** (2, 3, 4, 8, 9, 10, 14, 15, 18, 20, 24, 25, 31, 35, 37, 38, 43, 44, 46, 48, 50, 52, 56) · **Already fixed 8** (1, 6, 16, 21, 33, 36, 39, 40) · **N/A 25** (5, 7, 11, 12, 13, 17, 19, 22, 23, 26, 27, 28, 29, 30, 32, 34, 41, 42, 45, 47, 49, 51, 53, 54, 57) · **Decision 1** (55) · **Blocked-bpl-tools:** only sub-parts (§4), never a whole issue. Several issues share one fix, giving **13 fix items** (F1-F13).

## 2. Fix plan (de-duplicated), in suggested order

Priority: closure reasons and security first, then mandatory technical items, readme, cleanup.
Common verification for every code fix (old-user rule):
1. Before any change, run a fresh baseline check with `node .claude/baseline/capture.cjs <out> <cookies>` and `compare.cjs .claude/baseline/baseline.json <out>/baseline.json`. It must give 0 diffs on the unchanged code.
2. After the change and `npm run build` (ATB has no watcher), run it again. Allowed diffs are listed per fix.
3. Check `git -C ../bpl-tools status` is clean (still `4f63ee3`).
4. Clean up afterwards: delete the auto-drafts the capture made, and destroy the session.

The release build happens once at the end (F13). Fixes that touch `src/`/`dashboard/` are marked **[build]**.

### F1: Stored XSS through Textillate/Lettering (#18), Effort S, Risk low, Priority 1
- **File:** `public/js/jquery.textillate.min.js` (static third-party file, not built).
- **Change:** in Lettering's `injector`, replace `inject+='<span class="'+klass+(i+1)+'">'+item+'</span>'+after` with an escaped item: `String(item).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')`.
  - Add a one-line comment `/* ATB: text escaped before HTML injection */` at the top.
  - Do this in the free and the Pro copy.
- **Old users:** normal text gives the same text nodes in the same `span.charN`/`span.wordN` structure, so the rendered output is identical. Only content that literally contains `<`, `>` or `&` changes:
  - Before: it was interpreted as HTML (it vanished or broke).
  - After: it shows as typed.
  - This is a bug fix.
- **Rebuild:** no; the static file is versioned by `ATB_VERSION`, so the 1.3.0 bump busts the cache.
- **Readme:** the Third-Party line for Textillate/Lettering notes "patched locally to escape text"; changelog "Security: escaped animated text in the Default style".
- **Verify:**
  - Rerun `plan-atb/xss.cjs`; it must show 0 `content-xss` hits.
  - capture/compare must show 0 diffs (DOM trees and animation-class vocabulary are compared).
  - Manual: content `Tom & Jerry <3` renders literally.

### F2: CSS injection in Style.js (#37), Effort S, Risk low, Priority 1 **[build]**
- **File:** `src/Components/Common/Style.js`.
- **Change:**
  - Add a local helper `const css = v => 'string' === typeof v ? v.replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/[{}<>;\\]/g, '') : v;`. Non-strings pass through unchanged, so `undefined` still prints `undefined` exactly as today and the generated CSS stays byte-identical.
  - Wrap every raw interpolation in `css(...)`: `alignment`, `textAlignment`, `textAlign`, `color`, `prefixColor`, `suffixColor`, and the `getMultiShadowCSS(textShadow,'text')` result.
  - Do **not** change bpl-tools (its `isValidCSS`/`getTypoCSS` already sanitize).
- **Old users:** valid saved values (hex/rgb/var()/keywords) contain none of the stripped characters, so the CSS is identical.
- **Verify:**
  - compare.cjs "generated CSS" must have 0 diffs on all 26 editor states, 26 synthetic states, and pages 5 and 241.
  - Rerun `xss.cjs`: the injected `red;}</style>…` must appear stripped (`red/style…`).
- **Changelog:** "Security: sanitized style values in the block CSS".

### F3: Shortcode renders only an ATB block (#38) and the template lock decision (#48), Effort S, Risk low, Priority 2
- **File:** `plugin.php`.
- **Change #38:**
  - `displayContent($post)`: `$blocks = parse_blocks( $post->post_content ); if ( empty( $blocks[0]['blockName'] ) || 'atb/animated-text' !== $blocks[0]['blockName'] ) { return ''; } return render_block( $blocks[0] );`
  - Delete the unused `renderTemplate()`.
- **Change #48 (decision Q1):**
  - Recommended narrow option: remove `'template_lock' => 'all'` and keep `'template' => [['atb/animated-text']]` (new posts still start with the block). The shortcode keeps rendering the first ATB block (strict check above), so other blocks a user adds are ignored, as today.
  - Alternative option: render the whole post with `do_blocks()` for this CPT, after the existing status and permission checks, so core blocks work in shortcodes too.
  - For old posts (one block) both options give identical output.
- **Old users:** posts created through the template start with `<!-- wp:atb/animated-text`, so the output is identical. Posts whose first block is something else (only possible by hand-editing) now render `''` instead of that block.
- **Rebuild:** no.
- **Verify:**
  - Frontend `[animated-text id=…]` on existing CPT posts gives the same HTML as before (curl diff).
  - A temporary CPT post with a core/paragraph first renders '' (create via wp-cli, then delete).
  - Admin "Add New ShortCode" still inserts the block. Without the lock, the inserter becomes available: an expected UI diff in compare.cjs admin-cpt-add-new.

### F4: Google Fonts (#4, #10) and their disclosure (#25), Effort M, Risk medium, Priority 1
**F4a (admin dashboard, Lato/Roboto), plugin-side, bpl-tools untouched [build]:**
- New pre-loader `build-tools/strip-admin-remote-css.js` (same pattern as `strip-global-editor-css.js`), registered in `webpack.config.js` with `test: /bpl-tools[\\/]Admin[\\/]style\.scss$/, enforce: 'pre'`.
  - It replaces the `@import url('https://fonts.googleapis.com/…Lato…Roboto…')` line with a comment.
  - It warns if the line is not found.
  - The same loader also handles F6 (notice rule).
- Self-host the same fonts:
  - Add `dashboard/fonts.scss` (imported first in `dashboard/admin.js`) with `@font-face` for **Lato 700, Lato 900, Roboto variable 100-900** (normal style), `font-display: swap`, pointing at `../assets/fonts/*.woff2`.
  - Get the files from `@fontsource/lato` and `@fontsource-variable/roboto` (devDependencies) or from the Google Fonts download. Include the latin and latin-ext subsets with Google's `unicode-range`. Both fonts are SIL OFL 1.1; put the licence text in `assets/fonts/`.
  - css-loader emits them to `build/fonts/` (like Anybody).
- **Old users / UI:** same family names (`"Roboto"`, `"Lato"`) and the same font data, so the dashboard looks identical.
  - Verify with compare.cjs (admin screens: headings, nav, computed font-family) and the `admin-dashboard-*` screenshots, pixel-compared by eye.
  - Network log: 0 requests to fonts.googleapis.com / fonts.gstatic.com on all dashboard tabs.
- Allowed diff: the dashboard.css text and the new font files in the enqueued-assets list.

**F4b (block typography, visitor-side) (decision Q2):**
- Recommended (no code change, old users identical): disclose in the readme. Google Fonts is loaded only when a site editor picks a font family in the block's Typography with "Load Google Font" on. The visitor's browser then requests the CSS and font files from fonts.googleapis.com / fonts.gstatic.com and sends IP, user agent and referrer. Add Terms (https://policies.google.com/terms) and Privacy (https://policies.google.com/privacy). Also tell users how to avoid it: turn "Load Google Font" off and use a locally installed font.
- Optional stronger options (user decision):
  - (i) A site-wide setting "Allow Google Fonts" in Dashboard > Settings, default **on** for existing installs to keep their fonts and **off** for new installs; Style.js skips `googleFontLink` when off. This changes nothing for old users but needs a new option and new PHP/JS wiring (M).
  - (ii) Download the chosen Google font to the site and serve it locally (L).
  - Changing the Typography default toggle needs a bpl-tools change (`defaults || defaultVal` cannot express `false`), so it is **blocked**.
- **Rebuild:** F4a yes; F4b readme only.

### F5: Remote images on the dashboard (#2, #52, #56), Effort S, Risk low, Priority 2 **[build]**
- **Files:** `plugin.php` (`atb_render_demo_page` data-info gets `'pluginUrl' => ATB_DIR_URL`), `dashboard/utils/data.js`, `dashboard/App.js`.
- **Change:**
  - Download once, and check, the current `ps.w.org/animated-text-block/assets/icon-128x128.png` (and `banner-772x250.png`) plus the bplugins.com product thumbnail into `assets/images/` (own artwork).
  - `dashboardInfo(info)` sets `media.logo/banner/thumbnail` to `${pluginUrl}assets/images/...`.
  - Turn `pricingInfo` into `pricingInfo(pluginUrl)` (App.js passes `props.pluginUrl`) with a local logo.
- **Old users / UI:** the same image bytes give identical pixels. Verify the Welcome and Pricing screenshots and compare.cjs admin, and check 0 requests to ps.w.org / bplugins.com/wp-content in the network log.
- **Readme:** nothing to disclose after the fix.

### F6: Dashboard hides other plugins' notices (#35), and the dev version string, Effort S, Risk low, Priority 2 **[build]**
- **Change:** the F4a pre-loader also removes the `.notice, .fs-notice, .fs-has-title, .fs_notice_board, div.fs-notice.* { … display:none … }` block from `bpl-tools/Admin/style.scss` (ATB has no Freemius any more).
  - **Decision Q3:** keep notices hidden only for Freemius classes, or show all. Recommended: show all; that is what the reviewer asked for.
- `plugin.php:39`: `define('ATB_VERSION', '1.3.0')` (drop the `localhost` → `time()` branch).
- **UI:** the dashboard is identical when no notices exist (baseline). With a pending notice, it now appears above the dashboard, which is intended.
- **Verify:** compare.cjs admin; one manual check with a temporary notice from a mu-plugin in the scratch folder (remove it after).

### F7: Readme fixes (#8, #9, #25, #43, #44, #24 list, #3 pin), Effort S, Risk none, Priority 1 (closure-related text)
- **External services** (under the existing bpl-tools section, or a new `== External Services ==`):
  - **Google Fonts** (F4a: after F4a only block typography remains; text from F4b).
  - **bBlocks demo site** (bblockswp.com): the Help & Demos > Demos page loads the selected demo in an iframe only when an administrator clicks a demo card. The browser sends IP, user agent and referrer. Terms/Privacy: the bPlugins pages (https://bplugins.com/terms-of-service/, https://bplugins.com/privacy-policy/); bblockswp.com/privacy-policy/ is 404, see decision Q4.
  - **bPlugins API:** correct "Data Sent" to: "The product ID (17879) in the request URL. Your browser also sends your IP address and the site address (referrer). It runs when an administrator opens the Pricing or Feature Comparison tab."
  - WordPress.org API Terms link: replace the 404 `https://wordpress.org/about/tos/` with `https://wordpress.org/about/privacy/` only, or drop the entry (WP.org API is exempt).
- **Pro Features list:** remove "Shortcode Support", "Prefix Content", "Suffix Content" and "Multiple Animated Sentences" (or move them to Free "Features"), because they work in free. Also fix the typo "Our Effect" → "Out Effect". This is optional: "Multiple Themes" in Pro means more than the 4 free styles.
- **Third-Party Libraries:** add versions: Lettering.js 0.6.1, Textillate.js (version per decision Q5), Animate.css (actual version), Font Awesome 6.4.2 (or the new version after F9), Lato/Roboto (OFL) after F4a.
- **Source Code:** pin bpl-tools: "built with bpl-tools commit 4f63ee3 (or tag X)". Keep "each release is tagged" only if F12 creates the tag.
- **Changelog** 1.3.0 entry (security and compliance lines).
- **Verify:**
  - curl every readme link (all 200 with a browser UA).
  - Word count stays < 1,500 for Description + External + Third-Party.
  - Run Plugin Check's readme checks if available.

### F8: Text domain and gettext (#15, #20), Effort S, Risk none, Priority 3 **[build]**
- `src/utils/panel/ThemeSwitcher.js`:
  - Render `{buttonLabel}`.
  - Default `buttonLabel = __('More Themes', 'animated-text-block')`.
- `Settings.js:396`: `buttonLabel={__('More Styles', 'animated-text-block')}`.
- Delete the legacy `languages/animated-text.pot`, `animated-text-en_US.po`, `animated-text-en_US.mo`, `animated-text-en_US-1b98….json` and the misnamed `animated-text-block-animated-text-en_US-1b98….json`.
  - WP never loads them: the domain is `animated-text-block`.
  - Keep `animated-text-block*`.
- `package.json` i18n scripts: `animated-text` → `animated-text-block`.
- **UI:** the button does not show in free (4 styles ≤ visibleCount 5), so nothing changes visually.
- **Verify:** compare.cjs editor shows 0 diffs; `grep -rn "counters-block" src build` returns nothing.

### F9: Outdated libraries (#24), Effort S-M, Risk medium (animation look), Priority 3 (decision Q5)
- Minimum (no visual risk):
  - Register `animate` with its real version.
  - Add the MIT licence header comment to `animate.min.css`.
  - List the versions in the readme (F7).
- Font Awesome 6.4.2: the dashboard bundle uses no `fa-` classes (grep of `build/dashboard.js`). The `fontAwesome` style is only a dependency of `atb-view` on the dashboard.
  - Option A: remove the dependency and `assets/css/font-awesome.min.css` + `assets/webfonts/fa-*`.
  - Option B: update to the latest 6.x.
  - With A, verify that compare.cjs admin shows no visual diff (enqueued-assets diff expected).
- Animate.css 3.x → 4.1.1 `animate.compat.css` (non-prefixed classes that Textillate needs). Keyframes and timings differ slightly, so check that the editor/frontend animation samples in compare.cjs stay within tolerance. Recommend **not** upgrading unless a reviewer names it.

### F10: ABSPATH guards on generated asset.php files (#31), Effort S, Risk none, Priority 3 **[build]**
- `webpack.config.js`: add a small inline plugin.
  - At `processAssets` stage `PROCESS_ASSETS_STAGE_REPORT`, prefix every `*.asset.php` asset with `<?php if ( ! defined( 'ABSPATH' ) ) { exit; } ` (the replacement of the leading `<?php`).
  - WordPress includes these files with ABSPATH defined, so they still return the same array.
- `index.php`: add the guard.
- **Verify:**
  - `register_block_type` still works: the editor loads and compare.cjs shows 0 diffs.
  - curl `build/index.asset.php` returns 0 bytes.

### F11: Uninstall path (#14), Effort S, Risk low, Priority 3
- `uninstall.php:47`: `file_exists( dirname( __DIR__ ) . '/animated-text-block-pro/plugin.php' )`, i.e. the plugins folder this plugin lives in, with no WP_PLUGIN_DIR.
- **Verify:** php lint; on a scratch site, the 4 uninstall scenarios from 2026-12-05 (off / pro / on).

### F12: Unused Pro-lock code (#50), Effort S (minimal) to M (full), Risk low-medium, Priority 4 (decision Q6) **[build]**
- Minimal, no visible change:
  - `Settings.js:8`: import `AdvertiseCard` from `'../../../../../bpl-tools/ProControls/AdvertiseCard'` instead of the ProControls index. This drops the BControlPro/RadioControlPro scss (`.bplProIdentifier`) from `build/index.css`.
  - Remove the `.locked` / `&-labelPro` rules from `src/utils/panel/style.scss` (never used by free markup).
  - Remove `licenseActiveNonce` from plugin.php:227 and `dashboard/utils/data.js` (dead "license activation" nonce).
  - Verify with compare.cjs: the editor computed styles show 0 diffs, and the AdvertiseCard look is unchanged.
- Full (optional): remove the Pro theme CSS/presets/selectors (type1, type5-10) from `style.scss`, `Style.js` and `config.js`, and the Anybody font (only `.type7`).
  - The generated CSS text changes (expected compare.cjs "generated CSS" diffs, no visual diff for free themes).
  - Saved blocks with Pro theme ids already render nothing in free (ThemeSwitch returns null), so their visible output is unchanged.
  - Decide whether to keep these to soften a Pro → free downgrade.

### F13: Release (#3, #46, #40, #7), Effort S, Priority last
1. Bump 1.2.9 → **1.3.0** in plugin.php (header + `ATB_VERSION`), readme Stable tag + changelog, and `dashboard/utils/data.js` changelogs.
2. `npm run build` (production). Check that `git -C ../bpl-tools rev-parse HEAD` = `4f63ee3` and that it is clean.
3. Full capture/compare against `.claude/baseline/baseline.json`; only the allowed diffs listed above.
4. Plugin Check on the release layout (install Plugin Check on a scratch site); php lint on 7.1/7.4/8.x. Run the clean-install activation with WP_DEBUG (#40) on WP 6.5/PHP 7.1 and on the latest WP/PHP; debug.log must stay empty.
5. Commit and push to `bPlugins/animated-text-block-wp`, then create tag `1.3.0` (and optionally tag bpl-tools `4f63ee3`), so that the readme claim in #3 is true.
6. Zip (without `src/`, `dashboard/`, `build-tools/`, `.claude/`, dotfiles, old zips, `node_modules/`), upload to SVN and reply to the review email within 60 days (#46).

Effort summary: F1 S, F2 S, F3 S, F4 M, F5 S, F6 S, F7 S, F8 S, F9 S-M, F10 S, F11 S, F12 S/M, F13 S. Suggested order: **F1 → F2 → F4a → F7 → F5 → F6 → F3 → F8 → F10 → F11 → F9 → F12 → F13**. Do all builds once at the end, or one build per batch with a compare after each.

## 3. Release-time checks (not code)
- #7: the zip contains every file the readme mentions (`uninstall.php`, `build/fonts/*`, `languages/animated-text-block*`, `public/`, `assets/` that is still used).
- #40: activation with WP_DEBUG on a clean site.
- #3: the GitHub tag exists and matches the zip's `build/`.

## 4. Open questions / decisions for the user
1. **Q1 (#48):** remove `template_lock` and keep "render first ATB block only" (narrow, recommended), or also render all blocks with `do_blocks()`?
2. **Q2 (#4b):** block-typography Google Fonts: readme disclosure only (recommended, no old-user change), or also a site setting "Allow Google Fonts" (on for existing, off for new installs), or self-hosting?
3. **Q3 (#35):** unhide all notices on the ATB dashboard (recommended), or keep hiding the old Freemius-only classes?
4. **Q4 (#43):** which Terms/Privacy pages cover bblockswp.com? (`bblockswp.com/privacy-policy/` is 404.) Use the bplugins.com pages, or publish one on bblockswp.com.
5. **Q5 (#24):** Font Awesome: remove (unused by the dashboard) or update? Animate.css: keep 3.x with correct version and header (recommended) or move to 4.1.1 compat? Textillate/Lettering are unmaintained (2015/2014); a full replacement is L effort with old-user risk, so it is not recommended now.
6. **Q6 (#50):** minimal Pro-lock cleanup only, or also remove the Pro theme CSS/presets and the Anybody font?
7. **Q7 (#8):** is the auto-fetch of `api.bplugins.com` on opening Pricing/Compare acceptable with corrected readme text, or should those tabs fetch only after a click? That needs a bpl-tools change (**Blocked-bpl-tools**) or dropping the routes (UI change).
8. **Blocked-bpl-tools sub-parts:**
   - bpl-tools JS strings without a text domain (#15)
   - `getMultiShadowCSS` not sanitizing (handled plugin-side in F2)
   - the Typography "Load Google Font" default (#4b)
   - the Pricing fetch Referer (#8)
   The plugin-side workarounds above cover what the review needs; changing bpl-tools itself is the user's call.
9. **Q8 (#55):** port F1/F2/F3 (and the readme changes) to Animated Text Block Pro as well?
