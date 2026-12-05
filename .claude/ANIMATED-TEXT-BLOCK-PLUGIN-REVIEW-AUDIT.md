# Animated Text Block — WordPress.org Review Audit

| | |
|---|---|
| Plugin / slug | Animated Text Block / `animated-text-block` |
| Version audited | 1.2.9 (`plugin.php`, `readme.txt` Stable tag). The release archive `animated-text-block.zip` in the repo contains **1.2.8** |
| Audit date | 2026-12-05 |
| Audit type | Read-only investigation. **No plugin files, settings, database rows or dependencies were changed.** Nothing was committed or pushed |
| Environment | Local site: WordPress 7.1.5 (bundled React 18.3.1), `WP_DEBUG`/`WP_DEBUG_LOG` on, PHP 8.2.29 CLI (Local lightning-services) |
| Closure email | Not provided to the auditor. "Is the WordPress.org report correct?" is judged against the issue as worded in the audit request |

> **Working-tree note:** `git status` shows that every `build/*` file is modified compared with git HEAD. The current build is a non-minified dev build with `.map` files, and `build/index.js.LICENSE.txt` and `build/view.js.LICENSE.txt` are deleted. These changes were already there before this audit (file times 08:15); the auditor did not make them. The audit covers all three copies: the working tree, git HEAD and `animated-text-block.zip`. Every finding below applies to all three unless stated otherwise.

## How it was tested
- Read every first-party PHP, JS, SCSS and JSON file, plus the `vendor/freemius-lite` SDK.
- Ran `php -l` with PHP 8.2 on all 12 PHP files. Result: no syntax errors.
- Grepped all PHP files for syntax that needs a newer PHP: `void`, nullable types, `fn`, `match`, `?->`, typed properties, `str_contains`, const visibility.
- Simulated direct HTTP access by running each unguarded PHP file standalone in the PHP CLI.
- Ran a stubbed-WordPress PHP harness (kept in the scratchpad, not in the project). It loaded `plugin.php` with `E_ALL` and ran the activation callback, recording output, options and HTTP calls.
- Listed the npm packages bundled into each build file from the webpack module paths, and read each package's license from its `package.json`.
- Read the GSAP license header in the build (`view.js:4380-4386`) and in the committed `*.LICENSE.txt` files. Fetched the current official license at https://gsap.com/standard-license.
- Grepped every source and build file for remote URLs.
- Checked which repositories are public on GitHub (`bPlugins/animated-text-block-wp`, `bPlugins/bpl-tools`, `Freemius/freemius-checkout-js`).
- Fetched the live WordPress.org `trunk/readme.txt`.

---

## 1. Source code availability (human-readable code / Guideline 4)
**Status: FAIL** · **WordPress.org report correct: YES** · **Risk: High**

| Compiled file | Original source | Source included in the release zip? |
|---|---|---|
| `build/index.js`, `build/index.css` | `src/index.js`, `src/editor.scss`, `src/Components/**`, `src/utils/**`, plus `../bpl-tools/{Components,ProControls,utils}` | ❌ No `src/`. bpl-tools is linked in the readme |
| `build/view.js`, `build/view.css` | `src/view.js`, `src/style.scss`, the shared components | ❌ |
| `build/dashboard.js`, `build/dashboard.css` | `dashboard/admin.js`, `App.js`, `Layout/Layout.js`, `utils/data.js`, plus `../bpl-tools/Admin/**` | ❌ No `dashboard/` |
| `build/shortcode-js.js` | `dashboard/post.js` | ❌ |
| `build/shortcode-style.css` (+ an empty `shortcode-style.js`) | `dashboard/post.scss` | ❌ |
| `build/bpl-icons-*.js` (working tree only) | `../bpl-tools/Components/IconLibrary` | ❌ (not in the zip) |
| `build/block.json`, `build/render.php` | `src/block.json`, `src/render.php` (straight copies) | n/a (readable) |
| `assets/js/fs.js` (13 KB, a single minified line) | Freemius Checkout JS `checkout.global.js` (`sourceMappingURL=checkout.global.js.map`, `assets/js/fs.js:2`). Public MIT project https://github.com/Freemius/freemius-checkout-js | ❌ No map, no license header, and the readme does not mention it. It is also not an npm dependency, so it can't be rebuilt from `package.json` |
| `vendor/freemius-lite/build/*.js` | Not in the repo (bPlugins' Freemius-lite SDK) | ❌ |
| `public/js/jquery.textillate.min.js`, `public/css/animate.min.css`, `assets/css/font-awesome.min.css` | Well-known public libraries, credited in the readme | ✅ Acceptable (credited, public) |

Evidence:
- `unzip -l animated-text-block.zip` shows 0 entries for `src/`, `dashboard/`, `package.json` or `webpack.config.js`. The zip's `build/*.js` files are production-minified.
- `readme.txt:153-171` gives a repository URL **only for bpl-tools** (`readme.txt:163`). It has **no URL for this plugin's own source**, even though https://github.com/bPlugins/animated-text-block-wp is public (verified).
- No build instructions exist anywhere in the plugin. `readme.md` is a single title line, and `readme.txt` has no "Development/Source" section. The build also needs the sibling folder `../bpl-tools`, and that isn't documented either.

> **Resolution (2026-12-05, readme only):** `readme.txt` now has a `== Source Code ==` section. It links https://github.com/bPlugins/animated-text-block-wp and https://github.com/bPlugins/bpl-tools, and adds a "How to build" subsection: clone both side by side, `npm install`, `npm run build`. Verified: the repo is public and is this plugin's git `origin`, and it tracks `src/`, `dashboard/`, `package.json` and `webpack.config.js` at the released commit `2eadd30`. **Status for the plugin's own source: RESOLVED.** Freemius Checkout JS (`assets/js/fs.js`) is now also credited in `readme.txt` Third-Party Libraries (MIT, repo link). Still open: linking the `vendor/freemius-lite/build` sources (point 3 below).

**Recommended fix:**
1. Ship `src/`, `dashboard/`, `package.json`, `package-lock.json` and `webpack.config.js` in the release, **or** add a "Source Code" section to `readme.txt` with the public repo URL, the bpl-tools repo URL, and build steps (clone both side by side, `npm install`, `npm run build`).
2. Credit Freemius Checkout JS (MIT) in the readme with its repo URL. Better: add `@freemius/checkout` to `package.json` and build `fs.js` from it.
3. Also document or link the source of `vendor/freemius-lite/build/*.js`.

## 2. GSAP licence / GPL compatibility (Guidelines 1 & 2)
**Status: FAIL** · **WordPress.org report correct: YES**. The finding is about the license text itself; it is not just a gsap.com string match. · **Risk: Critical** (closure blocker)

> **Update 2026-12-05: FIXED in `src/` (pending rebuild).** GSAP was removed and replaced by a clean-room local engine (`src/utils/motion.js` + `src/utils/themeAnimations.js`; no GSAP code copied). Output was compared frame by frame against GSAP 3.12.7 in 43 scenarios and matched exactly in all 43. `gsap` was uninstalled from `package.json` and the GSAP line was removed from `readme.txt`. **`build/` still contains the old GSAP bundle until `npm run build` is run.** After the rebuild, check that `grep -ri "greensock\|GSAP 3" build/` returns nothing. Details: `docs/05-themes.md` → "Animation engine for type2/3/4". The analysis below is kept for history.

**Exact version:** GSAP **3.12.7**. Evidence:
- `build/view.js:4380` and `build/index.js:18759`: ` * GSAP 3.12.7`
- Committed `build/view.js.LICENSE.txt` and `build/index.js.LICENSE.txt` (git HEAD and the zip)
- `node_modules/gsap/package.json` version 3.12.7, `package.json:36` `"gsap": "^3.12.7"`

License header bundled in the build (`build/view.js:4380-4386`):
```
 * GSAP 3.12.7
 * @license Copyright 2008-2025, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license or for
 * Club GSAP members, the agreement issued with that membership.
```
`node_modules/gsap/package.json` license field: `"Standard 'no charge' license: https://gsap.com/standard-license … Why GreenSock doesn't employ an MIT license: https://gsap.com/why-license/"`.

Official license text at https://gsap.com/standard-license (fetched 2026-12-05): titled *Standard "No Charge" GSAP License*, effective April 30, 2025, © Webflow.
- The grant covers only *"use, reproduce, display, and implement GSAP Products solely for Permitted Uses"*. It gives **no right to modify, distribute or sublicense**.
- It defines **Prohibited Uses**: use *"in tools that allow users to build visual animations without code … that competes with Webflow's visual animation building capabilities"*. It also bans reverse engineering to build Competitive Products.
- It can be terminated: *"you must cease all use … and destroy all copies"*.
- It does not mention GPL or open source.
- For older versions it says previous versions stay under *"the applicable terms licensed to you"*. 3.12.7 shipped under GreenSock's earlier "Standard No Charge" license, which was also proprietary and not GPL.

**Assessment:**
- GPL-2.0-or-later and GPL-3.0 require that recipients can freely copy, modify and redistribute the code, and they forbid adding further restrictions. A proprietary license that is use-only, field-restricted and revocable cannot meet that.
- This is true for 3.12.7 and also for 3.13+. Moving to a newer GSAP (it's "free" since 3.13) does **not** fix it, because the license is the same non-GPL Standard License.
- `readme.txt:157` declares the license honestly, but per Guideline 2 that doesn't make it acceptable.

**Other bundled code: all GPL-compatible**

| Package | Version | License | Bundled in |
|---|---|---|---|
| react-dom (client shim) | 18.3.1 | MIT | view.js |
| immer | 10.1.1 | MIT | view.js, index.js |
| ace-builds | 1.45.2 | BSD-3-Clause | index.js (pulled in by the bpl-tools barrel import) |
| react-ace | 15.0.0 | MIT | index.js |
| diff-match-patch | 1.0.5 | Apache-2.0 (GPLv3-compatible; the plugin is GPLv3) | index.js |
| @dnd-kit/* | 6.3.1 / 10 / 9 / 3.2.2 / 3.1.1 | MIT | index.js |
| prop-types, react-is, object-assign, select-pure, fast-equals | – | MIT | index.js |
| react-router 7.1.5, cookie, set-cookie-parser | – | MIT | dashboard.js |
| turbo-stream 2.4.0 | – | ISC | dashboard.js |
| RequireJS text (from ace) | 0.25.0 | MIT/BSD | index.js |
| Textillate + Lettering.js | – | MIT | public/js |
| Animate.css | **3.x** (file uses the 3.x `.animated` class and vendor prefixes, although it is registered as `'4.1.1'` at `plugin.php:227`) | MIT. The file has **no license header** | public/css |
| Font Awesome Free | 6.4.2 | CC BY 4.0 / OFL 1.1 / MIT | assets |
| Freemius Checkout JS | – | MIT | assets/js/fs.js |
| bpl-tools | 1.0.1 | GPL-2.0-or-later | build |

**GSAP is the only incompatible license.**

**Recommended fix:**
- Remove GSAP from the WordPress.org free build. GSAP is imported only in `src/Components/Common/Themes/TypeTwo.js`, `TypeThree.js` and `TypeFour.js`.
- Re-implement these three animations with a GPL-compatible option: CSS keyframes, the Web Animations API (`element.animate()`), or an MIT library such as anime.js or Motion. All three are simple timeline/stagger effects.
- Keep GSAP only in the Pro plugin, which is distributed outside WordPress.org.
- Then fix `readme.txt:157`. It also claims 3.15 + SplitText/ScrambleText, which is untrue for this build.

### Issue 2 — current status & fix plan (checked 2026-12-05)
**Status: NOT FIXED.** GSAP is still:
- imported in `src/Components/Common/Themes/TypeTwo.js:127`, `TypeThree.js:2` and `TypeFour.js:2`
- a dependency in `package.json:36` (`"gsap": "^3.12.7"`)
- bundled in `build/view.js` and `build/index.js` (`GSAP 3.12.7` header)
- listed at `readme.txt:174`

**Chosen approach: replace GSAP with the browser's native Web Animations API (`element.animate()`).**
- It is built into every modern browser, so there's no new library, no license to declare, and no new dependency.
- It works on elements inside the iframed editor (each element uses its own document's timeline).
- It removes about 70 KB min+gzip of GSAP from `view.js`.
- (Alternatives: anime.js or Motion, both MIT. They're fine, but they add a dependency.)

Only 3 files need code changes. Block attributes stay the same (including the `gsapAnimation` attribute *name*, which is just a key; renaming it would break saved blocks), so existing content keeps working.

| File | Current GSAP behaviour | Native replacement |
|---|---|---|
| `TypeTwo.js` (Wave Reveal) | Timeline per sentence: render char spans, `gsap.from(chars, {opacity 0, scale 0, y 80, rotationX 180, ease back, stagger 0.03})` plus fade/zoom/rotate/slide variants; pause `animationSpeed+0.5`; repeat if `autoRepeat` after `repeatDelay` | For each char: `char.animate([fromFrame, {opacity:1, transform:'none'}], {duration: animationSpeed*1000, delay: i*30 (50 for the variants), easing, fill:'both'})`. `fromFrame` per effect, e.g. default `{opacity:0, transform:'translateY(80px) scale(0) rotateX(180deg)'}` with `char.style.transformOrigin='0% 50% -50px'`. Easing `back` ≈ `cubic-bezier(0.34,1.56,0.64,1)`, power1.inOut ≈ `ease-in-out`, power2/3.out ≈ `cubic-bezier(0.33,1,0.68,1)` / `cubic-bezier(0.22,1,0.36,1)`. Move to the next sentence with a `setTimeout` (duration + stagger + 500 ms); after the last sentence wait `repeatDelay` and restart if `autoRepeat` |
| `TypeThree.js` (Zoom) | Per word: zoom to scale 1.2 / autoAlpha 1, then zoom out to 0 (ease `slow(0.25,0.9,true)`), overlap 0.05 s, 0.6 s sentence pause, timeline `repeat: repeatBehavior` | Keep the same time calculation. Per word: `word.animate([{opacity:0,transform:'translateY(-50%) scale(0)'},{opacity:1,transform:'translateY(-50%) scale(1.1)',offset:0.25},{opacity:1,transform:'translateY(-50%) scale(1.2)',offset:0.5},{opacity:0,transform:'translateY(-50%) scale(0)'}], {duration: 2*duration*1000, delay: time*1000, easing:'linear', fill:'both'})`. The middle keyframes copy the "slow" ease's fast-in, hold, fast-out shape. Random color: set `word.style.color` before animating. Repeat: restart the loop after the total time + `repeatDelay` (infinite when `repeatBehavior === -1`) |
| `TypeFour.js` (Swaying) | Chars yoyo infinite: `fontStretch → value`, `x = sin(i*0.5)*waveEffect`, `sine.inOut`, stagger 0.2; container fade-in 4 s | Per char: `char.animate([{fontStretch:'100%',transform:'translateX(0)'},{fontStretch, transform:`translateX(${Math.sin(i*0.5)*waveEffect}px)`}], {duration: animationDuration*1000, delay: i*200, iterations: Infinity, direction:'alternate', easing:'ease-in-out', fill:'both'})`. Container: `rootEl.animate([{opacity:0},{opacity:1}], {duration:4000, fill:'forwards'})`. `font-stretch` is animatable |

**Exact-parity findings (verified in Node with the bundled GSAP 3.12.7, 2026-12-05). These correct the table above:**
- **Zoom's `ease: "slow(0.25, 0.9, true)"` is never applied.** The `slow` ease is in GSAP's EasePack plugin, which isn't bundled (`gsap.parseEase('slow…')` → `undefined`). GSAP silently uses its default **`power1.out`** (a tween at 30% gives 0.5100 for both). An exact copy must use `power1.out`, not a "slow" keyframe shape.
- **Wave Reveal `ease: "back"`** = `back.out(1.70158)` (GSAP default overshoot); the "zoom" variant uses `back.out(1.7)`. They're slightly different.
- **Swaying (TypeFour):** because of `stagger: { repeat: -1 }`, the inner timeline lasts 10,000,000,000 s. So the second tween (`fontStretch: "100%"`, 0.3 s) **never runs**, and the outer `yoyo` timeline never reverses. `.seek(6)` starts the chars 6 s into their loop. `opacity: 1` is part of the yo-yo tween, so **chars fade 0 ↔ 1 continuously** (CSS starts `.char` at opacity 0). The container fade-in (4 s, linear) is a separate tween and is not seeked.
- **Zoom overlap:** the out-tween starts 0.05 s before the in-tween ends and wins (rendered later), starting from the current values. WAAPI gets the same result with an implicit "from" keyframe on a later-created animation. Timeline length = end of the last word's out-tween (the trailing 0.6 s sentence pause is *not* included), then `repeatDelay`.
- **Zoom words** keep `translateY(-50%)` (GSAP folds it into `yPercent:-50`), so every keyframe must include `translateY(-50%)`. `color` is undefined unless `randomColor`. Random colours are picked once per word, not per loop.
- **Wave Reveal timing:** the next sentence starts `animationSpeed + 0.5` s after the previous one, even when the char stagger hasn't finished. Long sentences get cut off today, and an exact copy must do the same.
- **Exact easing:** use the CSS `linear()` easing function in `element.animate()`, sampled from GSAP's own ease formulas (power1/2/3, sine, back). It matches within sampling error. Use `cubic-bezier()` as a fallback for browsers without `linear()` (Safari < 17.2).
- **Known non-identical edge case:** in a hidden browser tab, WAAPI's document timeline keeps advancing, while GSAP's rAF ticker pauses. Visible behaviour is unaffected.

**Cleanup (must match today's behaviour so Replay and the editor remount still work):** in each `useEffect` cleanup, keep every `Animation` object and timer, call `anim.cancel()` and `clearTimeout()` on each, then restore the original child nodes as the code does now.

**Steps:**
1. Rewrite the 3 theme files as above; remove `import { gsap } from "gsap"`. Also delete the commented-out GSAP block at the top of `TypeTwo.js:1-124`.
2. `npm uninstall gsap` (removes it from `package.json` / `package-lock.json`).
3. `npm run build` (production). Verify `grep -ri "greensock\|GSAP 3" build/` returns nothing. The only "gsap" left is the attribute key `gsapAnimation`.
4. `readme.txt`: delete the GSAP line (`:174`). Add a changelog entry like "Replaced GSAP with the native Web Animations API (no third-party animation library)". Correct the 1.2.6 claim "GSAP updated to 3.15", or leave it as history.
5. Test Default, Wave Reveal, Zoom and Swaying on the front end, in the post editor (iframe), and in the shortcode CPT, including the Replay button and live settings changes.
6. Pro plugin (sold outside WordPress.org) can keep GSAP, but **nothing GSAP-based may ship in the WordPress.org free build**.

**Why upgrading GSAP is not a fix:** GSAP 3.13+ is "free", but it still uses the same proprietary Standard License (use-only, field-of-use restriction, revocable), which is not GPL-compatible.

## 3. WordPress minimum version
**Status: FAIL** (format and header) · **WordPress.org report correct: YES** · **Risk: Low**
- `readme.txt:5` reads `Requires at least: 6.5+`. The trailing `+` is not a valid version string; WordPress.org readme fields must be plain versions like `6.5`.
- The `plugin.php:3-13` header has **no** `Requires at least` and **no** `Requires PHP`. The two places therefore cannot "match", and core's `validate_plugin_requirements()` falls back to readme values only.
- The actual minimum, verified from the code, is **6.5**:
  - `select('core/editor').getDeviceType()` (Settings.js:419) needs 6.5.
  - block.json `render: file:` and asset arrays need 6.1.
  - `react-dom/client` `createRoot` (React 18) needs 6.2.
  - The build doesn't depend on `react-jsx-runtime`, so 6.6 isn't required.
  - So 6.5 is the correct value; only the format and the missing header are wrong.

> **Update during the audit:** at 08:35:04 (local time), while this audit was running, `readme.txt:5` was changed to `Requires at least: 6.5`. The auditor did not make that change; it came from outside this session. The git HEAD version and `animated-text-block.zip` still contain `6.5+`, and the plugin header still has neither field.

**Recommended fix:** Set `Requires at least: 6.5` in `readme.txt`, and add `Requires at least: 6.5` and `Requires PHP: 7.1` to the `plugin.php` header.

> **Update 2026-12-05: FIXED.**
> - `readme.txt:5` reads `Requires at least: 6.5` and `readme.txt:8` reads `Requires PHP: 7.1`.
> - `plugin.php:7-8` now has ` * Requires at least: 6.5` and ` * Requires PHP: 7.1`.
> - Checked with PHP 8.2: `php -l plugin.php` reports no errors. A copy of core's `get_file_data()` regex reads `6.5` / `7.1` from both files.
> - Plugin Check is not installed on this site, so run it once in WordPress to confirm.
> - Old users are unaffected: their sites already needed WP 6.5 and PHP 7.1 for the block to work.

## 4. Block API version / iframe editor
**Status: FAIL** (apiVersion) and **NOT VERIFIED** (runtime in the iframed editor) · **WordPress.org report correct: YES** · **Risk: Medium**
- Exactly one block is registered: `atb/animated-text`, via `register_block_type(__DIR__.'/build')` at `plugin.php:233`. `build/block.json:2` and `src/block.json:2` both have `"apiVersion": 2`.
- With apiVersion < 3, WordPress logs a deprecation for the non-iframed editor fallback. WordPress.org now asks for `apiVersion: 3`.
- Code readiness for the iframe is mostly good:
  - All theme components use `element.ownerDocument`.
  - GSAP calls are scoped (`gsap.context(…, rootEl)`).
  - Styles render inside the block.
  - `animate`/`view.css` are block `style` assets, so they load inside the iframe.
- Iframe concerns to test after the bump:
  - (a) The `textillate` jQuery plugin is an `editorScript`, so it loads in the parent document, not the iframe. `Default.js:15-17` deliberately falls back to the parent window's jQuery acting on iframe nodes. This works, but test it.
  - (b) `editorScript` also pulls in the heavy `wp-api` and `wp-api-request` (`block.json:207-212`), which the block never uses.
  - (c) `select('core/editor')` (Settings.js:419) is destructured without a guard. In the block-based Widgets editor or Customizer, where `core/editor` isn't loaded, this can throw. Not run-tested.
  - (d) `example.attributes.preview` refers to an attribute that doesn't exist (harmless).

> **Update 2026-12-05: FIXED (apiVersion) and VERIFIED (runtime).**
> - `src/block.json` → `"apiVersion": 3`. The `npm start` watcher copied it to `build/block.json`.
> - Real-browser test (Playwright/Chromium, WP 7.1.5, Twenty Twenty-Five):
>   - All 4 free themes were inserted through the real "Animation Styles" select. All animate inside the `editor-canvas` iframe: Default uses `fadeInLeftBig`/`rollOut` keyframes, type2 shows both sentences, type3 cycles words, type4 sways chars.
>   - Saved, reloaded: attributes are identical (sorted-key compare), all blocks are valid, and there are no block warnings.
>   - The frontend preview animates all 4, and `data-attributes` is removed.
>   - There are no page errors. The "API version 2 … deprecated since 6.9" warning is gone.
> - Concern (a), textillate: it works (parent jQuery on iframe nodes).
> - Still open, unrelated to apiVersion: (b) unused `wp-api` deps; (c) the unguarded `core/editor` select, which wasn't testable on this block-theme site; (d) harmless. The 5.6 toolbar deprecation warning from `Settings.js`/`ThemeSwitcher.js` was fixed the same day (`ToolbarDropdownMenu` / `ToolbarItem`).
> - Test posts were deleted after the run.

**Recommended fix:** Change `apiVersion` to `3` in `src/block.json` and rebuild. Test the Default theme in the iframed post editor and the site editor. Guard `select('core/editor')?.getDeviceType?.()`. Drop `wp-api` and `wp-api-request`.

## 5. External file loading (Guideline 8)
**Status: FAIL** · **WordPress.org report correct: YES** for the ETC font · **Risk: High**

| Remote resource | File:line | Type | Permitted? | Local alternative? |
|---|---|---|---|---|
| `https://s3-us-west-2.amazonaws.com/s.cdpn.io/61488/ETCAnybodyPB.woff2` | `src/Components/Common/Style.js:182-190` (`@font-face`); built into `build/view.js:478` and `build/index.js:1090` (and the zip) | Font from a CodePen user's S3 bucket | ❌ Not a service; a static asset hotlinked from a third party | ❌ None bundled. The "Anybody" typeface (Etcetera Type Co.) is OFL and could be bundled. **In the free build the only rule using it (`.type7`) never renders, so the declaration can simply be removed.** It is printed for every block because the condition `${typeSevenSl ? …}` is always truthy |
| `https://fonts.googleapis.com/css2?family=Lato…&family=Roboto…` | `build/dashboard.css:4` (from `../bpl-tools/Admin/style.scss:3`) | Admin font @import | ⚠ Not service-related; reviewers usually ask for fonts to be local (and privacy/GDPR) | ❌ |
| `https://fonts.googleapis.com/css2?family=…` (user-selected font) | `../bpl-tools/utils/getCSS.js:190` → `Style.js:53`, build view.js/index.js | Only when the user picks a Google font in Typography | ⚠ Commonly accepted as a user-chosen service; should be disclosed in the readme | n/a |
| `https://ps.w.org/animated-text-block/assets/icon.svg` | `includes/class-atb-promo-banner.php:387` | Admin image | ⚠ WordPress.org's own CDN; low risk, but a local copy exists (`assets/images/logo.png`) | ✅ `assets/images/logo.png` |
| `https://ps.w.org/…/icon-128x128.png`, `banner-772x250.png` | `dashboard/utils/data.js:21-22,395`, `src/utils/data.js:11` (unused) | Admin images | ⚠ same as above | Partly |
| `https://bplugins.com/wp-content/themes/…/products/animated-text-block.png` | `dashboard/utils/data.js:23` | Admin image from the vendor site | ⚠ Undisclosed tracking-capable request; should be local | ❌ |
| Demo iframes `https://bblockswp.com/demo/animated-text-*/` (15) | `dashboard/utils/data.js:284-387` → dashboard.js | Admin iframes of demos | ✅ Generally OK as user-initiated demos | n/a |
| `https://api.bplugins.com/wp-json/bpl/v1/products/`, `https://api.wordpress.org/plugins/info/1.2/` | build/dashboard.js (bpl-tools) | Service API | ✅ Service, disclosed (`readme.txt:170-185`) | n/a |
| `https://checkout.freemius.com` | `assets/js/fs.js` | Payment service | ✅ Service, disclosed | n/a |
| `https://api.bplugins.com/wp-json/freemius/v1/middleware/`, `…/data/v1/accept-data`, `https://wp.freemius.com/action/service/user/install/` | `vendor/freemius-lite/inc/Base/Freemius_Lite.php:7`, `FSActivate.php:6-7` | Telemetry/licensing, opt-in | ✅ After opt-in. The readme discloses Freemius but not the api.bplugins.com middleware endpoints | n/a |
| `cdnjs.cloudflare.com/…/html5shiv…` | build/index.js (inside the ace HTML snippet text) | String in a snippet library, never loaded | ✅ **False positive** | n/a |

> **Update 2026-12-05: ETC font row FIXED.**
> - The S3 file itself was already gone (403).
> - The official OFL "Anybody" variable font is now bundled at `assets/webfonts/Anybody-VF.woff2` (+ `Anybody-OFL.txt`). The `@font-face` moved to `src/style.scss` with the same descriptors and is built to `build/fonts/`.
> - No S3 or CodePen reference is left in `src/` or `build/`.
> - Browser-verified in the editor iframe and on the frontend: the font loads locally with 200, and there are 0 external font requests from the block.
> - The other rows (admin Google Fonts, ps.w.org / bplugins.com images) are unchanged and still open.

**Recommended fix:**
- Delete the `@font-face` block (`Style.js:182-190`), or bundle `Anybody` locally and emit it only for `type7`.
- Bundle Lato/Roboto locally in bpl-tools, or drop them from the admin CSS.
- Use local images instead of `bplugins.com` and `ps.w.org`.
- Disclose the Google Fonts and api.bplugins.com middleware requests in the readme.

## 6. Direct PHP file access
**Status: FAIL** · **WordPress.org report correct: YES** · **Risk: Medium**

| File | Line | Guard | Behaviour on direct request (verified by CLI execution) |
|---|---|---|---|
| `build/render.php` | 2 (`wp_unique_id()`) | ❌ none | **Fatal error `Call to undefined function wp_unique_id()`**, which discloses the full path when display_errors is on. Shipped in the zip |
| `src/render.php` | 2 | ❌ none | Same as above (repo only, not in the zip) |
| `vendor/freemius-lite/inc/Base/FSActivate.php` | 3 (`class FSActivate extends FS_Lite`) | ❌ none | **Fatal `Class "FS_Lite" not found`** (path disclosure) |
| `vendor/freemius-lite/inc/Base/Freemius_Lite.php` | 3 | ❌ none | Only declares a class; no output. Missing guard (PCP flags it) |
| `vendor/freemius-lite/start.php` | 2-5 | indirect | Requires `require.php`, which exits on line 2. Effectively protected, but add a direct guard |
| `build/*.asset.php` (5), `vendor/freemius-lite/build/*.asset.php` (2) | 1 | ❌ | Generated `return array(...)` files; no output. Low |
| `index.php`, `vendor/freemius-lite/index.php` | – | n/a | "Silence is golden" |
| `plugin.php:16`, `includes/admin/Deal.php:4`, `includes/class-atb-promo-banner.php:3`, `vendor/freemius-lite/config.php:3`, `require.php:2`, `FS_Lite.php:39` | – | ✅ | Protected (`FS_Lite.php` guards only at line 39, after the class header) |

**Recommended fix:** Add `if ( ! defined( 'ABSPATH' ) ) { exit; }` at the top of `src/render.php` (so it gets copied into build/), `FSActivate.php`, `Freemius_Lite.php`, `start.php` and `FS_Lite.php` (move it to the top).

**✅ Update 2026-12-05: FIXED.** `if ( ! defined( 'ABSPATH' ) ) { exit; }` is now at the top of `src/render.php` (copied to `build/render.php`), `vendor/freemius-lite/start.php`, `inc/Base/FS_Lite.php`, `FSActivate.php` and `Freemius_Lite.php`. Every one of the 19 shipped PHP files now returns 0 bytes when requested directly over HTTP. Plugin Check no longer reports `missing_direct_file_access_protection`. The `*.asset.php` files are generated `return array()` files; Plugin Check doesn't flag them, so they were left alone.

## 7. PHP version compatibility
**Status: WARNING** · **WordPress.org report correct: PARTLY**. The code needs PHP 7.1, and the readme already says 7.1. The real defect is that the plugin header lacks `Requires PHP`. · **Risk: Low**
- PHP 7.1-only syntax:
  - `void` return types: `includes/class-atb-promo-banner.php:84, 313, 379` and `vendor/freemius-lite/inc/Base/FS_Lite.php:32, 43, 96`.
  - Nullable types `?int`: `FS_Lite.php:56, 118, 157`.
  - Class constant visibility `protected const` / `private const`: `FS_Lite.php:4-6`, `Freemius_Lite.php:6-7`.
  - `: bool`/`: string`/`: array` scalar return types are PHP 7.0.
- No PHP 7.4+/8.x syntax was found (no `fn`, `match`, `?->`, typed properties, or `str_contains`).
- `readme.txt:8` `Requires PHP: 7.1` is **accurate**. On PHP 7.0 the plugin would fail to parse (fatal on activation), and core blocks activation via the readme value. `plugin.php` doesn't declare `Requires PHP`.
- PHP 8.2 issues:
  - `Freemius_Lite.php:17` assigns the undeclared `$this->api_endpoint`, which gives *Deprecated: creation of dynamic property* on 8.2+ whenever the class is instantiated (deactivation telemetry, permission update).
  - `vendor/freemius-lite/start.php:94` does `throw $th->getMessage();`, throwing a string. That is a fatal error whenever the error path runs.
- `php -l` (8.2): all 12 PHP files pass.

**Recommended fix:** Add `Requires PHP: 7.1` to the `plugin.php` header. Declare `private $api_endpoint;` in `Freemius_Lite`. Change `start.php:94` to `throw $th;`.

**✅ Update 2026-12-05: FIXED.**
- The `plugin.php` header now has `Requires PHP: 7.1`, matching `readme.txt`.
- New guard in `plugin.php`, right after the ABSPATH check: when `PHP_VERSION < 7.1` it shows an escaped admin notice ("requires PHP 7.1 … not loaded") to users who can `activate_plugins`, then `return`s before any SDK or `: void` code is loaded. So PHP 7.0 never fatals, even when the plugin was already active and the server PHP was downgraded. On PHP 7.0, WordPress itself also shows "Cannot Activate".
- SDK fixes:
  - `Freemius_Lite` declares `private $api_endpoint;` (no 8.2 dynamic-property deprecation).
  - `start.php` uses `throw $th;`.
- Verified:
  - Lint: PHP 7.1, 7.4, 8.2 and 8.4 are clean. On 7.0 only the two SDK files fail to parse, and the guard means they are never loaded.
  - PHPCompatibilityWP 7.1- reports the same single benign warning as before.
  - Real test on PHP 7.0 with WP 6.5: 9/9, empty debug.log. The old code gave `Parse error … FS_Lite.php line 4` in the same test.

## 8. Plugin activation
**Status: NOT VERIFIED** (on a real clean install) / **PASS** in static and harness tests · **WordPress.org report correct: NOT VERIFIABLE without the email** · **Risk: Low**
- A real clean-install activation was **not** performed. The audit rules forbid changing the site, database or settings, and no throwaway WordPress install was available. The site's `wp-content/debug.log` doesn't exist, so no logged errors were found to examine.
- Stubbed harness (PHP 8.2, `E_ALL`, load `plugin.php` + run the activation callback):
  - **0 bytes output on load, 0 bytes on activation** (no "unexpected output").
  - **0 HTTP requests during activation**. `FSActivate::_activate_plugin_hook()` → `event_hook()` returns early because no Freemius site data or opt-in exists on a clean install.
  - 0 options written during activation.
  - 25 hooks registered, no notices or warnings.
- Things that happen right after activation:
  - `FSActivate::admin_head()` (`FSActivate.php:251-259`) does a **one-time JavaScript redirect** to the opt-in page on the first admin page load (except post.php and post-new.php).
  - `get_plugin_data()` runs on `init` (`FS_Lite.php:43-47`).
- Dependency validation: the plugin needs no PHP extensions. bpl-tools is build-time only, so there's no runtime dependency to validate. A duplicate free/Pro install is handled by `set_basename()` (`plugin.php:20-22`).

**Recommended fix:** Run the real test on a disposable WordPress (wp-env or a new Local site) with `WP_DEBUG_LOG`, on PHP 7.1, 7.4, 8.2 and 8.4, and with Plugin Check. Consider making the opt-in redirect only follow an explicit activation flag (a transient set in the activation hook) rather than the first admin view.

**✅ Update 2026-12-05: VERIFIED on real clean installs.**
- Setups: WP 6.5 on PHP 7.1, and WP 7.1.5 on PHP 7.4, 8.2 and 8.4. MariaDB scratch server; `WP_DEBUG` and `WP_DEBUG_LOG` on; outgoing HTTP logged.
- Activation through plugins.php, 12 admin screens, editor (4 blocks), frontend hydration, type4 animation, deactivation, re-activation and second deactivation: **33/33 on each PHP version, debug.log empty.**
- WP-CLI activate/deactivate on PHP 8.2: no extra output, empty log.
- Freemius paths on PHP 7.1 and 8.4, 9/9 each: pending notice show/dismiss, and opted-in deactivation.
- SDK fixes found by these tests:
  - `FSActivate::_deactivate_plugin_hook()` used the undefined `$this->fs_version`, giving a notice for opted-in sites. It now uses `self::FS_VERSION`.
  - **Deleting the plugin on an opted-in site was a fatal error** ("Using $this when not in object context", and the plugin files were not deleted). `register_uninstall_hook` stores `['FSActivate','_uninstall_plugin']`, which WordPress calls statically. `_uninstall_plugin()` is now `static`: it finds the instance from `current_filter()` and calls the new `uninstall_event()` (the old body).
  - After the fix, delete succeeds on PHP 7.1 and 8.4, the uninstall event is sent and the log is empty.

## 9. WordPress development standards
**Status: WARNING** · **Risk: Medium**

| Check | Result | Evidence |
|---|---|---|
| DB tables / `dbDelta()` / `$wpdb->prefix` / `get_charset_collate()` | **PASS (N/A)** | No custom tables and no direct `$wpdb` use. Data lives in post content and options |
| Plugin's own admin assets scoped | **PASS** | `plugin.php:297-318`: shortcode assets only on `post_type === animated-text-block`; dashboard assets only on `animated-text-block_page_atb_demo_page` / `_atb-deal` |
| Registered-but-unused assets on every admin page | Low | `plugin.php:308-310` registers `atb-view` and `fontAwesome` everywhere (registered, not enqueued) |
| Freemius-lite assets scoped | **FAIL** | `FSActivate.php:298-301` enqueues `bsdk-admin-notice` JS (+ React) on **every** admin page. `FSActivate.php:50-55` prints a notice container on every admin page. `FSActivate.php:237-248` prints an inline `<script>` in every admin footer |
| Inline `<script>`/`<style>` echoed instead of `wp_add_inline_script/style` | **WARNING** | `includes/class-atb-promo-banner.php:84-310` (style), `313-376` (script), only on plugin screens. `FSActivate.php:237-248, 251-259` |
| Global CSS impact | **PASS** (admin) / Low (front) | `dashboard.css` and the banner CSS are scoped (`.bPlDashboard…`, `#atb-promo-banner`). `src/style.scss:4-6` → `view.css` sets `.dashicons{font-family:dashicons !important}` globally wherever the block is present |
| Promo banner (Guideline 11) | **PASS** | Only on plugin screens, only while the sale runs and the site isn't Pro, and dismissible (`class-atb-promo-banner.php:60-78`) |
| AJAX security | **PASS** | `plugin.php:273-295`: nonce + `manage_options` + sanitization. Freemius-lite AJAX checks nonce + cap |
| Shortcode authorization | **PASS** | `plugin.php:130-182`: post-type check, password, status/capability checks |
| Output escaping | Mostly PASS | `src/render.php:6` uses `wp_kses_post(get_block_wrapper_attributes())` (wrong function; the value is already escaped). `FSActivate.php:271` unescaped `href` (`admin_url` value). `TypeFour.js:21-25` writes `innerHTML` from `innerText` (one span per character, so no tag can form; low) |
| User-controlled CSS values in `<style>` | Low / NOT VERIFIED | `Style.js` interpolates attribute values (colors, alignment) without CSS sanitization. Breakout is prevented by `<style>` RAWTEXT parsing, but CSS injection by post authors is possible |
| Uninstall data option honoured | **FIXED 2026-12-05** (`uninstall.php`; was FAIL) | The dashboard saves `atbDeleteDataOnUninstall` (`plugin.php:263, 287`), but there is no `uninstall.php` or uninstall hook that acts on it. The setting misleads users |
| Dependency / PHP extension validation | PASS (none needed) | – |

**Recommended fix:**
- Scope Freemius-lite `enqueue_assets()` to `plugins.php` and the plugin's own screens.
- Move the inline CSS/JS to registered handles with `wp_add_inline_style/script`.
- Add an `uninstall.php` that deletes CPT posts and options when the option is on, or remove the setting.

**✅ Update 2026-12-05: Freemius-lite assets scoped (FIXED).**
- `enqueue_assets()` enqueues `admin-notice.js` only while this plugin has a stored `activation_pending` notice.
- `fs_admin_notice()` prints the `.fs_notice_board` container only when that notice is non-empty.
- `initialize_opt_in()` prints its inline script only when `bsdk-opt-in` is enqueued, which is the only time `bsdkOptInFormHandler` exists.
- The opt-in JS/CSS remain on `plugins.php` and the opt-in page only, as before.

Verified:
- Generic screens (index, edit, page list, upload, users, options, themes, tools) load **no** plugin JS/CSS, print no plugin markup or inline script, and make no external request.
- On generic screens, a computed-style diff of every core element with and without the plugin's stylesheets shows 0 changes. On plugins.php only `#wpwrap` height differs, which comes from the SDK's own hidden modal.
- The opt-in CSS only targets SDK ids and classes (`#fs_connect`, `.fs-modal`, `.button-primary.warn`, …).

Still open: the inline `<style>`/`<script>` in the promo banner (plugin screens only; Plugin Check doesn't flag it).

**✅ Update 2026-12-05 (follow-up): leftovers fixed.**
- Promo banner:
  - The icon is bundled locally at `assets/images/icon.svg`, which fixes the PCP Offloading ERROR.
  - It reads `$plugin_page` instead of `$_GET['page']`, which fixes the 4 NonceVerification warnings.
- `readme.txt` title is `=== Animated Text Block ===`, which fixes `mismatched_plugin_name`.
- The three unscoped bpl-tools editor rules are left out of ATB's build via the webpack pre-loader `build-tools/strip-global-editor-css.js`. bpl-tools is unchanged, and ATB's UI is measured identical.
- New `uninstall.php` honours `atbDeleteDataOnUninstall`. It keeps data when the setting is off or Pro is installed, and keeps the SDK uninstall event for opted-in sites.
- Plugin Check on the release layout: **No errors found**.

## 10. Complete directory compliance — additional findings
| # | Issue | Status | Files / lines | Risk |
|---|---|---|---|---|
| A1 | Readme third-party section is inaccurate: says GSAP **3.15 incl. SplitText & ScrambleText**, but 3.12.7 core only is bundled. The readme feature list advertises Pro-only styles (Highlight, Text Scroll, Modern Effects) as plugin features | FAIL | `readme.txt:157`, `46-49` | Medium |
| A2 | Freemius Checkout JS (`assets/js/fs.js`) is not credited, and its source and map aren't included | FAIL | `assets/js/fs.js:1-2` | Medium |
| A3 | Release zip contains **no** source, build config or LICENSE file | FAIL | `animated-text-block.zip` | High (same as #1) |
| A4 | Pro-only code shipped in the free build: CSS, presets and settings branches for `type1`, `type5`–`type10`, plus upsell `AdvertiseCard`s. Nothing is locked behind a license check (Guideline 5 OK), but it's dead code | WARNING | `src/style.scss:41-56,148-448`, `src/utils/config.js:64-315`, `Settings.js` | Low |
| A5 | Heavy unused bundle: `ace-builds` code editor (~3 MB `build/index.js`) pulled in by the bpl-tools `Components` barrel import | WARNING | `Settings.js:5` | Low (performance) |
| A6 | Hard-coded `/wp-admin/…` upsell URLs break on subdirectory installs | WARNING | `Settings.js:75,79,150-343`, `src/utils/data.js:13` | Low |
| A7 | License wording: header `License: GPLv3` vs readme `GPLv3 or later` | WARNING | `plugin.php:9`, `readme.txt:9` | Low |
| A8 | Working tree `build/` differs from git HEAD and from the zip (dev build, LICENSE.txt deleted, maps added). Rebuild in production mode before release | WARNING | `build/*` | Low |
| A9 | One-time opt-in redirect on the first admin page view (not tied to the activation request) | WARNING | `FSActivate.php:251-259` | Low |
| A10 | `throw` of a string and a PHP 8.2 dynamic property in the SDK | **FIXED 2026-12-05** | `start.php:94`, `Freemius_Lite.php:17` | Low |
| A11 | i18n scripts generate the legacy `animated-text` text domain, but the code uses `animated-text-block` | WARNING | `package.json` scripts | Low |
| A12 | `editorScript` loads `wp-api` and `wp-api-request` unnecessarily | WARNING | `src/block.json:207-212` | Low |
| A13 | `public/css/animate.min.css` is Animate.css 3.x without its MIT header, registered with the wrong version 4.1.1. It contains a **global `body{-webkit-backface-visibility:hidden}`** rule that affects the whole front-end page and editor wherever the block is used. `readme.txt` cites Animate.css with no version | WARNING | `public/css/animate.min.css:1`, `plugin.php:227` | Low |

---

## Summary
| # | Issue | Status | WP.org report correct? | Risk |
|---|---|---|---|---|
| 1 | Source code availability | FAIL | Yes | High |
| 2 | GSAP license / GPL compatibility | FAIL → **FIXED in src 2026-12-05** (needs `npm run build`) | Yes | Critical |
| 3 | WordPress minimum version | FAIL → **FIXED 2026-12-05** | Yes | Low |
| 4 | Block apiVersion / iframe | FAIL → **FIXED 2026-12-05** (runtime verified in iframe + frontend) | Yes | Medium |
| 5 | External file loading | FAIL | Yes | High |
| 6 | Direct PHP file access | FAIL → **FIXED 2026-12-05** (PCP clean for this check) | Yes | Medium |
| 7 | PHP version compatibility | WARNING → **FIXED 2026-12-05** (header `Requires PHP: 7.1`, graceful PHP < 7.1 guard, SDK 8.2 fixes) | Partly | Low |
| 8 | Plugin activation | **VERIFIED PASS 2026-12-05** (clean WP, PHP 7.1/7.4/8.2/8.4, WP_DEBUG; delete fatal on opted-in sites fixed) | Not verifiable | Low |
| 9 | Development standards | WARNING → **FIXED 2026-12-05** (Freemius-lite assets, uninstall option, bpl-tools editor CSS, banner offload/nonce); open: banner inline style/script (not flagged by PCP) | – | Low |
| 10 | Overall directory compliance | FAIL (additional items A1–A12) | – | – |

- **Total issues tested:** 10 categories, plus 13 additional findings.
- **Confirmed issues:** 6 categories FAIL (1, 2, 3, 4, 5, 6). Category 9 has confirmed defects (Freemius-lite unscoped assets, unused uninstall option). The additional FAILs are A1, A2, A3.
- **False positives:**
  - The html5shiv cdnjs URLs in `build/index.js` are snippet text inside ace and are never loaded.
  - Any claim that the code needs a higher PHP than declared would be wrong: readme 7.1 matches the code (only the header is missing).
  - `gsap.com` URLs in the build (forum links in code comments) aren't remote loads by themselves. The GSAP problem is the license, not those URLs.
- **Additional issues discovered:** A1–A13 above, plus the uninstall option that does nothing, and the iframe and Widgets-editor `core/editor` guard.

### Recommended fixing priority
1. **Critical:** Remove GSAP from the free build. Replace the Wave Reveal, Zoom and Swaying animations with CSS, the Web Animations API, or an MIT library. Correct the readme library list.
2. **High:**
   - Include the source, or link the public repo, with build instructions (and bpl-tools). Credit Freemius Checkout JS.
   - Remove the CodePen-hosted `ETCAnybodyPB.woff2` `@font-face`. Bundle the admin Google Fonts locally and use local images.
3. **Medium:**
   - Add ABSPATH guards (`src/render.php` → build, Freemius-lite files).
   - Change `apiVersion` to 3 and test in the iframed editor.
   - Scope Freemius-lite admin assets and move inline scripts/styles to `wp_add_inline_*`.
4. **Low:**
   - `Requires at least: 6.5` (drop the `+`). Add `Requires at least` and `Requires PHP` to the header.
   - Implement or remove uninstall cleanup.
   - Fix the SDK `throw` and the dynamic property.
   - Make the license wording consistent.
   - Rebuild in production mode.
   - Remove dead Pro code and unused dependencies.

### Overall WordPress.org compliance assessment
**Not compliant in its current state.**
- The GSAP license issue alone blocks reinstatement, and no version bump fixes it; GSAP must be removed from the WordPress.org build. *(2026-12-05: removed from `src/` and replaced by a local engine with identical output. `build/` must be regenerated.)*
- Missing source or repository disclosure and the hotlinked third-party font are also clear guideline violations.
- The rest are straightforward fixes: direct-access guards, apiVersion 3, the readme/header version format, and scoping the Freemius-lite assets.
- Once those are done and a real clean-install test with Plugin Check passes, the plugin should be eligible for re-review.
