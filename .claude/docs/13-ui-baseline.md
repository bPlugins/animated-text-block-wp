# 13 — UI / Style / Behaviour Baseline (recorded 2026-12-06)

Read-only snapshot of how ATB **1.2.9** looks and behaves today, so later fixes can be checked against it. Rule: a fix must not change any existing style, behaviour or UI for old users (see the old-user compatibility rules). No plugin code was changed to record it.

Environment: WordPress 7.1.5, theme Twenty Twenty-Five (body font Manrope 300, color `#111`), Chromium (Playwright), site `http://close-plugins.local`. Active plugins: animated-text-block 1.2.9, b-chart-free 2.0.1, services-section 1.5.0.

Files (in `.claude/baseline/`):
| File | What |
|---|---|
| `baseline.json` | Machine-readable record: per editor state / frontend page / synthetic state / admin screen → attributes, DOM tree (tags, classes, ids, data-/aria- attribute names), computed styles of the key elements, the block's generated `<style>` CSS, animation samples at 250/1000/2000/3500/5500 ms, console messages |
| `capture.cjs` | The capture script (re-runnable, takes an output folder) |
| `compare.cjs` | Diffs a new capture against `baseline.json` (ignores values that change while animating) |
| `*.png` | 108 screenshots: `editor-*` (26 states, inspector panels per theme, full editor, inserter preview), `front-page5-*` / `front-page241-*` (3 viewports, full page + block), `front-synth-*` (every state rendered by the real frontend bundle; 6 key states also at tablet/mobile), `admin-*` |

Block screenshots are taken 2000 ms after the animation (re)started, so the same moment is compared between runs. Animated frames are never pixel-identical; compare them by eye.

## How to re-run the check
Commands (Git Bash). `SCR` = the session scratchpad that holds `wp.sh` and `cookie.php` (wp-cli wrapper and a cookie printer; see below if they are gone).
```bash
cd "$SCR"
./wp.sh post list --post_type=any --post_status=any --orderby=ID --order=DESC --posts_per_page=1 --field=ID   # note max ID
./wp.sh eval-file cookie.php > atb-cookies.json         # auth cookies for user 1 (creates a session token)
BL="D:/Local/close-plugins/app/public/wp-content/plugins/animated-text-block/.claude/baseline"
node "$BL/capture.cjs" "$SCR/atb-new" "$SCR/atb-cookies.json"            # ~8 min; add --no-shots to skip PNGs
node "$BL/compare.cjs" "$BL/baseline.json" "$SCR/atb-new/baseline.json"   # exit 0 = no differences
# partial: --only=editor | --only=frontend,admin (synthetic states need the editor phase or an existing baseline.json in the out folder)
# cleanup: delete the auto-drafts the run created (IDs above the noted max; the editor run makes one 'post', the admin run one 'animated-text-block')
./wp.sh post list --post_type=any --post_status=auto-draft --fields=ID,post_type
./wp.sh post delete <id> --force
# destroy the session: token = 3rd '|' field of the wordpress_logged_in_* cookie value
./wp.sh eval 'WP_Session_Tokens::get_instance(1)->destroy("<token>");'
```
`cookie.php` = `WP_Session_Tokens::get_instance(1)->create($exp)` + `wp_generate_auth_cookie(1,$exp,'logged_in'|'auth',$token)`, printed as `[{name,value}]` for `LOGGED_IN_COOKIE` and `AUTH_COOKIE`. Playwright comes from `animated-text-block/node_modules/playwright`.

The script never saves: it inserts the block into `post-new.php` (auto-draft), turns autosave off, changes attributes in the editor store only, and for the frontend it **intercepts page 5's HTML in the browser** and swaps the `data-attributes` JSON, so every theme/option is rendered by the real `view.js` without touching saved content.

Noise check: two full runs on the unchanged plugin gave **0 diffs** (only timing notes: char opacity/transform mid-animation, random colours, sample texts).

2026-12-06 WP.org-sheet fixes: re-checked with this baseline (pre-fix run 0 diffs; after the fixes only the intended `templateLock` diff, then patched as noted under Admin). The dashboard now loads Lato/Roboto and its logo/thumbnail from the plugin instead of Google Fonts / ps.w.org / bplugins.com (same files, pixel-identical), and other plugins' admin notices are no longer hidden on it (none exist on this site, so the screenshots are unchanged). `compare.cjs` has no pixel check: compare PNGs separately (a small PIL script was used; the dashboard logo is an animated PNG, so its 42×42 box differs by up to ~0.01 % between runs).

`compare.cjs` checks strictly: block type + attribute defaults, toolbar buttons, inspector tabs/panels/text/controls/Pro cards per theme, the attributes each state produces (theme presets), DOM trees, generated CSS, computed styles (except opacity/visibility/transform/rect and the size of animated elements), `animates` flag + animation class vocabulary, new console messages, server markup, enqueued assets, admin action links/menus/dashboard nav and headings. Rect changes are notes (`--strict` makes non-animated rect changes > 2 px diffs).

## Editor

### Block & toolbar
- Block `atb/animated-text`, title "Animated Text", category `widgets`, apiVersion 3, supports `align: [wide, full]`, `html: false`. Inserter shows "Animated Text" with a live preview.
- Block toolbar (left → right): block icon "Animated Text" · **Align** (core wide/full) · **Text Alignment** dropdown (box alignment, `alignment`) · theme buttons **Default** (active = purple `#4527a4`, class `bpl_theme_picker-btn active`) · **Wave Reveal** · **Zoom** · **Swaying** · **Replay** (icon `controls-repeat`, label "Replay animation") · Options. No "More Styles" button (only 4 themes ≤ visibleCount 5).
- Replay remounts the preview; the animation restarts.

### Inspector (all controls; `bPlTabPanel`, tabs **General** / **Style**; panels behave as an accordion)
General tab:
1. **Help** (HelpPanel): Read Documentation / Contact Support / Rate Plugin / Other Plugins.
2. **Animation Options:** (open) — `ANIMATION STYLES:` select (Default, Wave Reveal, Zoom, Swaying; default `default`) · `TEXT ALIGNMENT` select (Left/Center/Right; default `center`) · 1 AdvertiseCard ("RECOMMENDED / Go for Pro Plan / Remove barriers and unlock premium features. / Get Pro Access").
3. **Animated Text Settings** — `Prefix Text:` input (placeholder "Type your prefix content", empty) · `Animate text:` textarea ("Animated text for animation") · then per theme:
   - Default: `Loop` toggle (on) + note "Loop will not work instantly in editor! you have to refresh the page." · `Animate in:` Char (active) / Word · `In Effect:` select (30 options, `fadeInLeftBig`) · `In Sequence:` (Default/Sync/Shuffle/Reverse, `default`) · `Out Effect:` (31 options, `rollOut`) · `Out Sequence:` (`shuffle`). Out controls only while Loop is on. 0 Pro cards in this panel.
   - Wave Reveal / Zoom: help "Add multiple sentence, Separate texts using ( | ) to animate them one by one." · nested panel **Animation Control** with 1 AdvertiseCard (Zoom: +1 more card in the panel).
   - Swaying: warning "Not working here white space for this animate" + 1 AdvertiseCard.
   - `Suffix Text:` input (placeholder "Type your suffix content").
Style tab — panel **Animated Text**: `Background:` · (`Prefix Color:` + `Prefix Typography:` only when prefix text is set) · `Animated Typography:` · `Animate Text Color:` (not for Zoom; Zoom shows `Color:` after a Pro card) · (`Sufix Typography:` [sic] + `Suffix Text Color:` only when suffix text is set) · Pro card(s) · `Padding:` (Top Bottom 15 px, Left Right 15 px; units px/%/em/rem) · `Border:`.
Pro cards in the Style panel: Default 1, Wave Reveal 1, Zoom 3, Swaying 2 (shadow is on in the Zoom/Swaying presets, which adds a card).

### Look per state (editor; desktop canvas, block width 645 px)
Key computed values of `.atbAnimatedText` (box) and the main text element. All states animate (`animates=true`).
| State | Theme | Box bg | Text color | Text size/weight/transform | Padding / radius | Box size | Animation classes seen |
|---|---|---|---|---|---|---|---|
| default-inserted | default | transparent | `#333` | 22px 300 (theme weight) none | 15/15, 5px | 645×60 | animated fadeInLeftBig rollOut texts current |
| type2-wave-reveal (toolbar) | type2 | `#000` | `#fff` | 26px 400 | 15/15, 5px | 645×65 | (char spans, no classes; inline transforms) |
| type2 multi-sentence / fade / zoom / rotate / slide / no-repeat | type2 | same | same | same | same | 645×65 | same |
| type3-zoom (toolbar) | type3 | `#000` | `#fff` (+green text-shadow) | 30px 600 | 30/15, 5px | 645×102 | align-center animated-wrapper animated-text |
| type3 multi-sentence / random colour | type3 | same | random colours per word when `randomColor` | same | same | 645×102 | same |
| type4-swaying (toolbar) | type4 | `#000` | `#fff` (shadow) | 50px 700 uppercase | 15/15, 5px | 645×80 | wrapper txt char |
| type4-custom (fontStretch 150%, wave 40, dur 2) | type4 | same | same | same | same | 645×80 | same |
| default-via-inspector | default | transparent | `#333` | 22px **400** (preset sets 400) | 15/15 | 645×60 | as default |
| default-prefix-suffix-ui ("Prefix:" / "— suffix") | default | transparent | `#333`; prefix/suffix `#333`-ish preset colours | 22px 400 | 15/15 | 645×61 | + prefix-text suffix-text |
| word + bounceIn + sync | default | | | | | 645×61 | bounceIn |
| fadeInUp/shuffle + hinge/reverse | default | | | | | 645×61 | fadeInUp hinge |
| loop off, flipInX | default | | | | | 645×61 | flipInX (no out effect) |
| textAlignment left / right | default | | | | | 645×61 | text moves inside box |
| alignment left/right + width 50% | default | | | | | 323×92, box left/right (`justify-content`) | |
| colours: text `#e91e63`, prefix `#1565c0`, suffix `#2e7d32`, bg `#fff59d` | default | `#fff59d` | `#e91e63` | | | 645×61 | |
| typography 40/30/20, 700, Roboto, uppercase, italic, 2px, 150% | default | | | 40px 700 uppercase | | 645×150 | |
| padding 40/60 + border 3px dashed `#673ab7` r20 | default | | | | 40/60, 20px | 645×206 | |
| align wide | default | | | | | 1060×146 | |
Exact numbers for every element: `baseline.json → editor.states[]`. Screenshots: `editor-<state>.png`, inspector panels `editor-inspector-<theme>-<tab>-<n>.png`.

The default theme flies characters in from far left (`fadeInLeftBig`), so mid-animation characters are drawn outside the block box (visible in `editor-full-default.png`). This is existing behaviour.

## Frontend

### Server markup (render.php), both pages
```html
<div aria-hidden="true" style="display:none;">Animated text for animation</div>   (2026-12-08: now <noscript>Animated text for animation</noscript>; layout checked identical)
<div class="align wp-block-atb-animated-text" id='atbAnimatedText-{n}' data-attributes='{…json…}'></div>
```
The wrapper carries a bare `align` class (from the empty `align` attribute). After hydration `data-attributes` is removed and the wrapper contains `<style>` + `.atbAnimatedText {theme}`.
Assets enqueued on pages with the block (handles): `animate-css`, `react-js`, `react-dom-js`, `atb-animated-text-view-script-js`, `jquery-core-js`, `jquery-migrate-js`, `textillate-js`; files loaded: `public/css/animate.min.css`, `public/js/jquery.textillate.min.js`, `build/view.js` (view.css is inlined/bundled by WP). No console errors, no failed requests at any viewport.

### Page 5 "Animated Text Block" — Wave Reveal (type2)
DOM: `.atbAnimatedText.type2 > .content > #quote > span (word, inline-block) > span (char)`.
| Viewport | Box (w×h) | Text size | Text color | Box bg | Padding | Radius |
|---|---|---|---|---|---|---|
| 1440 | 645×65 | 26px / lh 35.1px / 400 Manrope | `#fff` | `#000` | 15/15 | 5px |
| 768 | 645×57 | 20px / 27px | | | | |
| 375 | 315×52 | 16px / 21.6px | | | | |
Text is centred; chars animate with inline 3D transforms (wave reveal), sentence repeats every ~4.5 s.

### Page 241 "three plugins" — Default theme
DOM: `.atbAnimatedText.default > .defaultTheme (flex, centred) > p.content > span > span.wordN > span.charN` + `ul.texts > li.current` (Textillate).
| Viewport | Box | Text size | Color | Weight | line-height |
|---|---|---|---|---|---|
| 1440 | 645×60 | 22px | `#333` | 300 (theme) | normal |
| 768 | 645×57 | 20px | | | |
| 375 | 315×54 | 18px | | | |
Chars fly in from the left (`fadeInLeftBig`), then roll out (`rollOut`, shuffle) and loop.

### Synthetic frontend states
Every editor state was also rendered by the real frontend bundle (`front-synth-<state>-desktop.png`); results match the editor values in the table above (same colours, sizes, padding, box sizes) and all animate. Exceptions caused by the test method: `default-align-wide` stays 645 px because the `alignwide` class comes from the server render, not from `data-attributes`.
Tablet / mobile text sizes: default 20/18px, Wave Reveal 20/16, Zoom 26/20, Swaying 42/32, custom typography 30/20.

## Admin
- **plugins.php** row: "Animated Text Block", description "Apply animation on any text.", "Version 1.2.9 | By bPlugins". Action links: Deactivate · **Upgrade to Pro** (red bold `color:#d63638;font-weight:bold;`, `target=_blank`, `https://bplugins.com/products/animated-text-block/pricing/?utm_source=admin&utm_medium=plugins`).
- **Menu** "Animated Text": ShortCode Generator · Add New ShortCode · Help & Demos.
- **CPT list** (`admin-cpt-list.png`): columns Title, ShortCode, Date; no posts on this site → "There is no please add one" (existing wording). `window.copyBPlAdminShortcode` is defined. No CPT post exists, so no shortcode output could be recorded (`[animated-text id=5]` and `[animated-text]` return an empty string, as the handler only renders `animated-text-block` posts).
- **Add New ShortCode** (`admin-cpt-add-new.png`): block editor with one `atb/animated-text` block. Recorded with `templateLock: all`; since 2026-12-06 (WP.org #48, decision Q1) the lock is removed, so `baseline.json → admin.cptNew.templateLock` was patched to `false` (that single field; the screenshot is pixel-identical).
- **Help & Demos** dashboard (`admin-dashboard-*.png`), header "Animated Text Block v1.2.9 · Our Plugins · Upgrade Pro", nav Welcome / Demos / Pricing / Feature Comparison / Settings (active item highlighted), main font Roboto 13px `rgb(60,67,74)`:
  - `#/welcome`: "Welcome to Animated Text Block", buttons Start Now / Read Documentation / View Demos / Upgrade to Pro, Getting Started tabs Gutenberg / Shortcode / Elementor / PHP, changelog.
  - `#/demos`: "See the Animated Text Block in action", filter buttons + 15 demo cards (Default Style … Modern Effect).
  - `#/pricing`: Single Site $29.99, 3 Sites $79.99 (MOST POPULAR), Unlimited; "Buy Now ➜" ×3; FAQ.
  - `#/feature-comparison`: "Free vs Pro at a glance", "14 features are exclusive to Pro", Get Pro buttons.
  - `#/settings`: "Manage plugin preferences", DANGER ZONE "Delete plugin data on uninstall" toggle (off; `atbDeleteDataOnUninstall` option does not exist yet).

## Console messages that already exist (not caused by ATB changes)
- Editor and Add New ShortCode: `[warning] global-styles-css-custom-properties-inline-css was added to the iframe incorrectly…` (WordPress core / theme, not ATB).
- Frontend: none. Dashboard: none besides the above.

## Existing quirks seen while recording (not fixed)
- Responsive width (known issue 2, confirmed visually): for the default theme the tablet/mobile width is ignored; a 50 % desktop width stays 50 % at 768 and 375 px, and at 375 px (158 px box) the default theme breaks the text into one character per line (`front-synth-default-box-align-left-width50-mobile.png`).
- A freshly inserted block uses the theme's font weight (300 here) until a style is picked; picking any style (even Default again) writes `fontWeight: 400` (preset).
- Wrapper class `align` (empty alignment) on the frontend.
- Editor "Loop will not work instantly…" note still shown (known issue 11).
- Generated `<style>` contains Pro selectors (`.type8 … .atb-prefix` etc.) even for free themes (known dead CSS).
- CPT empty-list text "There is no please add one".
- Doc mismatch: docs/06 matrix says Pro upsell cards default 1 / type2 2 / type3 4 / type4 2. Measured with the theme presets (all visible AdvertiseCards, General + Style): default 2, Wave Reveal 3, Zoom 6, Swaying 4; leaving out the always-present "Animation Options" card gives 1 / 2 / 5 / 3. Zoom and Swaying get one extra card because their presets turn the text shadow on.

## 2026-12-07 note: dashboard rebuilt with bpl-tools v2.0.0 (high-risk audit fix)
Only the admin dashboard bundle changed. Intended dashboard differences against this baseline: Demos cards read "Open demo ↗" and open bblockswp.com in a new tab (no iframe/modal; subtitle "click any card to open the live demo in a new tab"); Pricing/Feature Comparison buy buttons are `checkout.freemius.com` links (same look, 1-2 px shift); FAQ "Yes — " became "Yes - " (bpl-tools text); dashboard root font-family has system fallbacks after Roboto (Roboto still renders); version badge and changelog. Editor and frontend bundles are byte-identical to the previous build, so their values must not change. Do not re-record the whole baseline for this; treat these as expected.
