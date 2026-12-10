# 07 — Styles & CSS

## Dynamic CSS — `src/Components/Common/Style.js`
Renders `<style dangerouslySetInnerHTML>` (whitespace collapsed) in both editor and frontend. Uses bpl-tools helpers: `getTypoCSS`, `getBackgroundCSS`, `getBorderCSS`, `getSpaceCSS`, `getMultiShadowCSS`, `isValidCSS`, breakpoints `tabBreakpoint` (`max-width: 1024px`) and `mobileBreakpoint` (`max-width: 640px`).
Since 2026-12-06 (WP.org #37) the raw values `alignment`, `textAlignment`, `textAlign`, `color`, `prefixColor`, `suffixColor` and the `getMultiShadowCSS()` text-shadow go through a local `css()` helper: for strings it turns control characters into a space and drops `{ } < > ; \`, so a value cannot close its rule or the `<style>`; non-strings (e.g. `undefined`) pass through, so valid saved values give byte-identical CSS.

Key selectors (`prefix = atbAnimatedText`):
- `mainSl = #id` → `display:flex; justify-content: {alignment}`
- `animatedTextSl = #id .atbAnimatedText` → `text-align: {textAlign}`, background, `padding`, border
- `#id .atbAnimatedText .content` → typography (`getTypoCSS`, font family disabled for type7), `color`, `text-align: {textAlignment}`, text-shadow when `gsapAnimation.isTextShadow`
- Google font `<link>`/@import from `getTypoCSS('', typography).googleFontLink` (only main typography; prefix/suffix families are not loaded). bpl-tools v2.0.0 returns an empty link unless `setGoogleFonts(true)` was called; `src/utils/googleFonts.js` (imported first by `src/index.js` and `src/view.js`) does that, so the behaviour is the same as before v2.0.0. The per-block "Load Google Font" switch (`isUploadFont`) still turns it off.
- Per-theme prefix/suffix selectors get `prefixTypo`/`suffixTypo` + `prefixColor`/`suffixColor`:
  - default: `.default .defaultTheme .prefix-text|.suffix-text`
  - type2–type7, type9: `.typeN .content .prefix-text|.suffix-text`
  - type8: `.type8 .content .stage .type8-line .atb-prefix|.atb-suffix`, cursor `background-color: color`
  - type10: `.type10 .typeTen .prefix-text|.suffix-text`
- `justify-content: {textAlignment}` on `.default .defaultTheme`, `.type2`, `.type4 .content`, `.type5`, `.type6`–`.type10`.
- type4/type5 `.content .wrapper .txt { color }`.
- type6 prefix/suffix margins 20px.
- *(Removed 2026-12-05: the per-block `@font-face "Anybody"` that hotlinked a CodePen S3 URL. It now lives once in `style.scss`, see below.)*
- Width: `animatedSize.width.desktop` on all theme roots; tablet width in tablet breakpoint (not for default); mobile breakpoint writes `height` with the **mobile width** value (bug). Height: type1 only (desktop; tablet; "mobile" height placed in tablet breakpoint — bug).

## Static CSS — `src/style.scss` → `build/view.css` (loaded in editor + front via block.json `style`)
`@font-face "Anybody"` (top of the file, used only by `.type7`): `src: url("../assets/webfonts/Anybody-VF.woff2") format("woff2-variations")`. The descriptors are the same as before (`font-display: block`, `font-style: normal italic`, `font-weight: 100 900`, `font-stretch: 10% 400%`).
- wp-scripts' css-loader copies the font to `build/fonts/Anybody-VF.<hash>.woff2` and rewrites the URL to `fonts/…`.
- When WP inlines `view.css` on the frontend, it turns that relative URL into `/wp-content/plugins/animated-text-block/build/fonts/…`.
- Browsers download the font only when `.type7` text needs it.
On the frontend, WordPress prints `view.css` inline as `<style id="atb-animated-text-style-inline-css">` (block-style inlining). It is not a `<link>`. `animate.css` is linked (`id="animate-css"`). In the editor (apiVersion 3), both load inside the `editor-canvas` iframe. Verified 2026-12-05.
- `.dashicons` font fix; `.wp-block-atb-animated-text * {box-sizing:border-box}`.
- `.atbAnimatedText .content` margin 0, children inherit font props.
- `.default .defaultTheme` flex, center, gap 10px.
- `.type1` overflow hidden, flex center; spans absolute.
- `.type2` flex, gap 10px; `.content` min-width 200px, flex gap 8px.
- `.type3 .content` flex, `.align-left|center|right` justify; `.animated-wrapper` relative, min-width 180px, height 1.4em; words absolute.
- `.type4` overflow hidden; `.content` opacity 0 (the Swaying animation fades it in); `.txt` nowrap; `.char` inline-block opacity 0.
- `.type5`–`.type10`: Pro theme styles (type6 60vh grab cursor; type7 "Anybody" font, `font-stretch:300%`; type8 typing cursor blink keyframes; type9 `.textAnimate`, `.helloSvg`; type10 wave / bounce-text / glitch keyframes inside `@layer components`).
- Brand color variable `$primaryColor: #4527a4` (unused in rules).

## Editor-only — `src/editor.scss` → `build/index.css`
Contains only a comment. `build/index.css` is large because bpl-tools component styles are bundled in.
- Since 2026-12-05, `webpack.config.js` runs `build-tools/strip-global-editor-css.js` as a `pre` loader on `../bpl-tools/Components/style.scss`. It leaves three unscoped rules out of **this plugin's** build:
  - `.edit-post-visual-editor .editor-styles-wrapper{max-width:inherit!important}`
  - `.block-editor-block-list__block[data-align=full], .wp-block[data-align=full]{max-width:100%!important}`
  - `.components-button.has-icon .dashicon{margin:0}`
- They restyled the whole WordPress editor. A browser measurement on WP 7.1.5 showed that removing them changes 0 elements of ATB's toolbar, sidebar and canvas (full/wide blocks included), so ATB doesn't need them. bpl-tools itself is unchanged. If bpl-tools edits one of these rules, the build prints a "rule not found" warning.
- The bpl-tools utility classes (`.mt10`, `.mb5`, `.gap10`, …) stay, because `Settings.js` uses them.

## Toolbar theme switcher — `src/utils/panel/style.scss`
`.bpl_theme_picker` buttons (active purple), `.bpl_theme_picker_popover` 4-column card grid with preview bars and `.theme-name` (the popover never opens in free: 4 themes ≤ `visibleCount` 5). No Pro badge or locked state: the unused `.pro-tag` rule (purple "PRO" pill, no element ever had the class) was removed on 2026-12-10 (WP.org review TRL-4).

## Admin shortcode column — `dashboard/post.scss` → `build/shortcode-js.css` (imported by `dashboard/post.js` since 2026-12-10; `build/shortcode-style.css` before)
`.bPlAdminShortcode input` purple pill, hover tooltip "Copy To Clipboard". `.bPlAdminDetails` leftover classes.
