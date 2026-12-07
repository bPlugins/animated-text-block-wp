# WordPress.org Plugin Compliance Checklist report: Animated Text Block

Date: 2026-12-06. Source: the team's "WordPress.org Plugin Compliance Checklist" (Google Doc, parts 1–7). Parts 5–6 (Code of Conduct, forum rules) and the SVN/release-process items are about people and releases, not code, so they are not checked here.

## Found and fixed

| Checklist item | Problem | Fix |
|---|---|---|
| 1 GPL licensing / Part 4 header | Header `License: GPLv3`, readme `GPLv3 or later` | Header now `GPLv3 or later`, License URI `https://www.gnu.org/licenses/gpl-3.0.html` (readme URI also https) |
| 12 No spam in readme | Tag `text animation` listed twice | Duplicate removed (4 tags) |
| 6 External services section | Services were documented, but under "Third-Party Libraries" | Added a `== External services ==` heading above the service entries (text unchanged) |
| 7/8 No remote media, incl. unused scripts | Unused `animatedIcon` constant with a `ps.w.org` URL in `src/utils/data.js`; `build/index.js` contained the Ace editor's snippets with a cdnjs `html5shiv` URL (never used) | Constant deleted; Ace stubbed out at build time (`build-tools/stub-custom-code-editor.js`, `webpack.config.js`); `build/index.js` 1.22 MB → 319 KB |
| Part 3 Code structure: unique prefix on script handles | Generic handles `animate`, `textillate`, `fontAwesome`, `shortcode-style`, `shortcode-js` (collide with other plugins) | Renamed to `animated-text-block-animate`, `-textillate`, `-font-awesome`, `-shortcode` in `plugin.php`, `src/block.json`, `build/block.json` |

## Checked and already compliant
ABSPATH guard in every PHP file (incl. build `*.asset.php`, `render.php`, `index.php`); no eval/extract/curl/HEREDOC/sessions/ini_set/WP_PLUGIN_DIR; no custom updater; no remote enqueues; no `time()` versions; admin assets only on the plugin's screens; no activation redirect; no notice hiding (removed earlier today); one submenu under the CPT; shortcode respects passwords and post status; AJAX handler has nonce + capability; text domain literal `animated-text-block`; block `atb/animated-text` apiVersion 3, no template lock; uninstall.php + opt-in data deletion; no Pro locks in plugin code (only AdvertiseCard upsells); readme short description 97 chars, ~1,550 words; Requires at least/PHP identical in header and readme; Plugin Check: no errors; `.distignore` controls the package.

## Left as is (reason)
- `atb`/`ATB` prefix on options, CPT, AJAX action, constants and the `atb-view` handles is 3 characters (the checklist asks for 4+). Renaming the option `atbDeleteDataOnUninstall` or the post type would lose existing users' data/settings; kept for old-user compatibility.
- Google Fonts: loaded only when an editor picks a Google font in the block's Typography (bpl-tools control, on by default once a font is picked); documented in the readme with how to avoid it. Making it opt-in would change existing pages.
- Font Awesome 6.4.2 is not the latest 6.x (earlier decision: keep).
- "Upgrade to Pro" plugin action link is red/bold (existing UI; not an admin-menu item).
- Release items (version bump, SVN tag, clean-site activation on PHP 7.4/8.3) are for the release.

## Tests (no style, functionality or old-user change)
- PHP lint clean. Plugin Check on the release package: no errors.
- Frontend HTML of pages 5 and 241: identical except the `id` attribute of the two renamed tags (`animate-css` → `animated-text-block-animate-css`, `textillate-js` → `animated-text-block-textillate-js`); same files, same order.
- Release build: only `index.js`, `index.asset.php`, `block.json` changed.
- UI baseline compare: only the renamed asset ids and Plugin Check's own plugins-row link; all editor states identical. Screenshots: 26 identical, the rest only the known animation / animated-logo / Pro-card-shine noise (checked side by side).
- debug.log: no new plugin lines. bpl-tools untouched. No version bump or commit.
