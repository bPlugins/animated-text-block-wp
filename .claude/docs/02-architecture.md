# 02 — Architecture & Project Structure

## Folder tree (excluding node_modules, .git)
```
animated-text-block/             # (local folder renamed from animated-text-block-wp on 2026-12-05)
├── plugin.php                  # Main plugin file: header, Pro guard, constants, Animated_Text_Block_Plugin class, action links
├── index.php                   # "Silent is golden"
├── build-tools/strip-global-editor-css.js  # Webpack pre-loader: drops 3 unscoped editor-wide rules of bpl-tools/Components/style.scss from this build (dev only, not shipped)
├── readme.txt                  # WP.org readme (features, changelog, 3rd-party/external services disclosure)
├── readme.md                   # One-line title only
├── package.json / package-lock.json
├── webpack.config.js           # Extends wp-scripts config: adds dashboard / shortcode entries, removes RTL plugin, adds ESLint
├── .eslintrc.js / .gitignore   # gitignore = node_modules only (build/ IS committed)
├── animated-text-block.zip, animated-text-block(old).zip   # Release archives committed in repo (not used at runtime)
├── src/                        # Block source (wp-scripts default entry discovery via block.json)
│   ├── block.json              # Block metadata + attributes (copied to build/)
│   ├── index.js                # registerBlockType: icon, transforms, edit, save=null  → build/index.js
│   ├── view.js                 # Frontend React hydration                              → build/view.js
│   ├── render.php              # Server render (copied to build/render.php)
│   ├── style.scss              # Frontend+editor styles (imported by view.js)          → build/view.css
│   ├── editor.scss             # Editor-only (only a comment)                          → build/index.css (+ bpl-tools CSS)
│   ├── Components/
│   │   ├── Backend/Edit.js                 # Block edit: Settings + toolbar Replay + Style + theme switch
│   │   ├── Backend/Settings/Settings.js    # InspectorControls (General/Style tabs) + BlockControls
│   │   ├── Backend/Themes/Default.js       # Default theme, runs utils/defaultAnimation.js (used in editor AND frontend)
│   │   ├── Common/Style.js                 # Generates scoped <style> CSS from attributes
│   │   ├── Common/Themes/TypeTwo.js        # Wave Reveal (themeAnimations.js)
│   │   ├── Common/Themes/TypeThree.js      # Zoom (themeAnimations.js)
│   │   ├── Common/Themes/TypeFour.js       # Swaying (themeAnimations.js)
│   │   └── Frontend/Themes/ThemeSwitch.js  # Frontend theme switch
│   └── utils/
│       ├── config.js           # defaultAnimationOptions() (textillateConfig() until 2026-12-10), themeSwitch() presets (immer)
│       ├── defaultAnimation.js # Default theme animation (word/letter spans + Animate.css classes; replaced Textillate + Lettering 2026-12-10)
│       ├── data.js             # prefix 'atbAnimatedText', slugs, doc/pricing URLs
│       ├── options.js          # Tabs, effect lists, sequences, pro feature texts, helper splitText
│       ├── icons.js            # Block icon SVG (animationIcon)
│       ├── animationKit.js     # Shared rAF loop (onFrame), easing, colour mix, transform/opacity writers (2026-12-10)
│       ├── themeAnimations.js  # waveReveal() / zoomWords() / swaying(): type2/3/4 looks computed from elapsed time
│       ├── panel/ThemeSwitcher.js + style.scss   # Toolbar quick theme picker
│       └── proModal.zip        # Archived ProModal component (unused, not imported)
├── dashboard/                  # Admin React app sources
│   ├── admin.js                # Entry → build/dashboard.js; mounts #atbDashboard (App)
│   ├── App.js                  # HashRouter routes
│   ├── Layout/Layout.js        # Header + nav + Outlet
│   ├── utils/data.js           # dashboardInfo, welcomeInfo (+changelog), demoInfo, pricingInfo(pluginUrl)
│   ├── post.js                 # → build/shortcode-js.js: copy-shortcode helper for CPT list table
│   └── post.scss               # imported by post.js → build/shortcode-js.css (build/shortcode-style.css until 2026-12-10): shortcode pill + tooltip
├── includes/
├── public/
│   └── css/animate.min.css     # Animate.css 4.1.1 (handle 'animated-text-block-animate'; was 'animate' until 2026-12-06)
│                               # (public/js/jquery.textillate.min.js, handle 'animated-text-block-textillate', was removed 2026-12-10)
├── assets/
│   ├── webfonts/               # OFL licence files + webpack font sources (Font Awesome css/fonts removed 2026-12-10, WP.org review LIB-4: no screen used it)
│   │   webfonts/Anybody-VF.woff2 + Anybody-OFL.txt  # "Anybody" variable font (OFL) for .type7; built into build/fonts/
│   └── images/*.gif, logo.png  # Marketing images (not referenced by code)
├── languages/                  # .pot/.po/.mo/.json for 'animated-text-block' and legacy 'animated-text'
└── build/                      # Compiled output (committed). Also contains bpl-icons-*.js chunks pulled in from bpl-tools
```
Sibling dependency: `../bpl-tools/` (Components, ProControls, Admin, utils). See [09-build-dependencies.md](09-build-dependencies.md).

## Runtime data flow
```
Editor (build/index.js)
  Edit.js ─ Settings.js (controls) ─ setAttributes → block attributes (JSON in post_content comment)
        └ Style.js (<style> scoped to #atbAnimatedText-{clientId})
        └ SwitchTheme → Default / TypeTwo / TypeThree / TypeFour  (live animated preview)
save() returns null → only the block comment with attributes is stored.

Frontend request
  register_block_type(build/) → render.php
     outputs: <noscript> with the plain content (no-JS fallback; was a display:none aria-hidden div until 2026-12-08)
              <div class="wp-block-atb-animated-text" id="atbAnimatedText-N" data-attributes='{json}'>
  Enqueued via block.json: view.js, view.css + animate.css (no jQuery since 2026-12-10; textillate + jquery before)
  view.js on DOMContentLoaded: for each .wp-block-atb-animated-text
     parse data-attributes → createRoot(el).render(<Style/> + <div class="atbAnimatedText {theme}"><ThemeSwitch/></div>)
     remove data-attributes

Shortcode [animated-text id=X]
  Animated_Text_Block_Plugin::renderShortcode → permission checks → parse_blocks(post_content)[0] → render_block()
  → same render.php path → block assets are enqueued by render_block.
```

## Editor vs frontend IDs
- Editor: `id = atbAnimatedText-{clientId}` (Edit.js).
- Frontend: `wp_unique_id('atbAnimatedText-')` in render.php → e.g. `atbAnimatedText-1`. Style.js scopes all CSS to `#{id}`.

## Component sharing
`Default.js` lives under `Backend/Themes` but is also imported by the frontend `ThemeSwitch.js`. `Common/Themes/*` and `Common/Style.js` are shared by both bundles. Hence `view.js` bundles the type2/3/4 animation code (`themeAnimations.js` + `animationKit.js`; view.js ≈23 KB since 2026-12-10).
