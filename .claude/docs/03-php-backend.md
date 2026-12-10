# 03 — PHP Backend

## `plugin.php`
### Header
`Plugin Name: Animated Text Block`, `Version: 1.3.1` (1.3.0 until 2026-12-10, 1.2.9 until 2026-12-07), `Requires at least: 6.5`, `Requires PHP: 7.1` (added 2026-12-05; same values as `readme.txt`), `Text Domain: animated-text-block`. The `@fs_free_only` deploy tag was removed with the SDK on 2026-12-06.

### Bootstrap order
1. `ABSPATH` guard.
1b. PHP guard (2026-12-05): if `PHP_VERSION < 7.1`, hook an escaped `admin_notices` message ("requires PHP 7.1 … not loaded", users with `activate_plugins` only) and `return`. Nothing else is loaded, so PHP 7.0 never fatals.
2. Pro guard (2026-12-06, replaces the SDK's `set_basename`): if `animated-text-block-pro/plugin.php` is in `active_plugins` (or network `active_sitewide_plugins`), nothing else loads, so Pro runs alone. The free plugin stays listed as active but does nothing.
3. Else define constants:
   - `ANIMATED_TEXT_BLOCK_VERSION` — always `'1.3.1'` (`'1.3.0'` until 2026-12-10, `'1.2.9'` until 2026-12-07) (the `localhost` → `time()` branch was removed on 2026-12-06, WP.org sheet F6).
   - `ANIMATED_TEXT_BLOCK_DIR_URL`, `ANIMATED_TEXT_BLOCK_DIR_PATH`.
4. (Removed 2026-12-06: the `atb_fs()` Freemius-lite init, config id 17879. No SDK is loaded any more.)
5. `class Animated_Text_Block_Plugin` → `new Animated_Text_Block_Plugin()`. Since 2026-12-10 declared directly, without the `class_exists` wrapper (WP.org review STD-8), and renamed from `AnimatedTextBlockPlugin` (Plugin Check `PrefixAllGlobals.NonPrefixedClassFound`: the name must start with `animated_text_block`). The Pro plugin uses its own `ATBPlugin`, and free does not load while Pro is active, so the names never meet.
6. (Removed 2026-12-06: the `includes/admin/Deal.php` and `includes/class-atb-promo-banner.php` requires; both files are deleted.)
7. `animated_text_block_plugin_action_links()` (named `atbpluginActionLinks()` before 2026-12-06; renamed for the Plugin Check prefix rule) filter on `plugin_action_links_{basename}`.

### `Animated_Text_Block_Plugin` hooks (constructor)
| Hook | Method | Purpose |
|---|---|---|
| `enqueue_block_assets` | `enqueueBlockAssets()` | Registers style `animated-text-block-animate` (was `animate` until 2026-12-06; public/css/animate.min.css, version `ANIMATED_TEXT_BLOCK_VERSION` since 2026-12-06; it was a wrong `4.1.1`) Referenced by handle from block.json. Until 2026-12-10 it also registered the script `animated-text-block-textillate` (public/js/jquery.textillate.min.js, deps `jquery`); removed with Textillate (WP.org review LIB-2). |
| `init` | `onInit()` | `register_block_type(__DIR__ . '/build')` |
| `admin_menu` | `addSubmenu()` | Submenu "Help & Demos" (`atb_demo_page`, cap `manage_options`) under the CPT menu |
| `admin_enqueue_scripts` | `adminEnqueueScripts()` | See below |
| `init` (priority 5) | `maybeAddGoogleFontsOption()` | Adds `animated_text_block_google_fonts` once per site (2026-12-10) |
| `wp_ajax_animated_text_block_save_google_fonts` | `saveGoogleFonts()` | Saves the dashboard "Load Google Fonts" card |
| `enqueue_block_editor_assets` | `printEditorGoogleFonts()` | Prints `window.animatedTextBlockGoogleFonts = {enabled, settingsUrl}` before `atb-animated-text-editor-script` |
| `init` | `registerPostType()` | Registers CPT |
| shortcode `animated-text` | `renderShortcode()` | Renders a CPT post's block |
| `manage_animated-text-block_posts_columns` | `animatedTextManageColumns()` | Adds "ShortCode" column before Date |
| `manage_animated-text-block_posts_custom_column` | `animatedTextManageCustomColumns()` | Prints click-to-copy input `[animated-text id=ID]` (no inline `onclick` since 2026-12-08; `dashboard/post.js` binds the click; since 2026-12-10 the wrapper id is `animated-text-block-shortcode-{ID}` and the input carries `data-animated-text-block-id`) |

### Custom post type `animated-text-block`
- Labels: menu "Animated Text", all_items "ShortCode Generator", add_new "Add New ShortCode", edit_item "Edit Animated".
- `public => false`, `show_ui => true`, `show_in_rest => true` (needed for block editor).
- `menu_icon`: inline SVG (white version of block icon) base64 data-URI.
- `template => [['atb/animated-text']]` → a new post starts with one Animated Text block. `template_lock => 'all'` was removed on 2026-12-06 (WP.org issue #48), so other blocks can be added; the shortcode still renders only the first Animated Text block.

### Shortcode `[animated-text id="X"]` — `renderShortcode($atts)`
1. `shortcode_atts(['id'=>0])`, `absint`.
2. Return `''` unless the post exists AND `post_type === 'animated-text-block'` (security fix 1.2.7).
3. Password protected → `get_the_password_form($post)`.
4. By status:
   - `publish` → `canReadPublishedPost()` then render.
   - `private` → needs `current_user_can( 'read_post', $post_id )` (was `read_private_posts` until 2026-12-07).
   - `draft` / `pending` / `future` → needs `edit_post` on that id.
   - anything else → `''`.
5. `canReadPublishedPost($post)`: allowed if `current_user_can('read_post', ID)`; if the user has the generic read cap but was refused → restricted → false; if logged out (no read cap) → allowed only when `map_meta_cap('read_post', …)` equals `[read cap]` (i.e. no plugin added stricter caps).
6. `displayContent($post)` → renders the first top-level `atb/animated-text` block of `parse_blocks($post->post_content)`, or `''` when there is none (2026-12-06, issue #38; before, it rendered block `[0]` whatever it was, and warned on an empty post). Posts made from the CPT template start with the block, so their output is identical.
- `renderTemplate($content)` (unused duplicate) was removed on 2026-12-06.

### `adminEnqueueScripts()`
- On any screen whose `post_type === 'animated-text-block'`: enqueue style + script `animated-text-block-shortcode` (build/shortcode-js.css, build/shortcode-js.js; the CSS file was build/shortcode-style.css until 2026-12-10; handles were `shortcode-style` / `shortcode-js` until 2026-12-06).
- Always registers (not enqueues): `animated-text-block-view` script (build/view.js, deps react/react-dom), `animated-text-block-view` style (build/view.css, no deps; until 2026-12-10 it depended on the `animated-text-block-font-awesome` style, removed with Font Awesome).
- On `animated-text-block_page_atb_demo_page` only (the `atb-deal` screen went with the Deal page on 2026-12-06):
  - `animated-text-block-dashboard` style (build/dashboard.css, dep `animated-text-block-view`) + script (build/dashboard.js, deps react, wp-api, react-dom, wp-components, wp-util), `wp_set_script_translations(..., 'animated-text-block', languages/)`. The Freemius Checkout JS (`window.FS`) used by the Pricing/Compare buy buttons is bundled into dashboard.js from `bpl-tools/Admin/lib/fs`; the separate `assets/js/fs.js` (handle `fs`) was deleted on 2026-12-06.

### Dashboard page `renderDemoPage()`
Prints `<div id="atbDashboard" data-info='{json}'>` with: `version`, `adminUrl`, `pluginUrl` (`ANIMATED_TEXT_BLOCK_DIR_URL`, for the bundled dashboard images; added 2026-12-06), `googleFonts`, `googleFontsNonce` (`deleteDataOnUninstall` and `uninstallNonce` were removed on 2026-12-10 with the uninstall setting).

### Google Fonts setting (2026-12-10, WP.org review: no request to Google without opt-in)
- Option `animated_text_block_google_fonts` (`1`/`0`), read by `Animated_Text_Block_Plugin::googleFonts()`. Off by default.
- `maybeAddGoogleFontsOption()` (on `init`, priority 5) runs while the option doesn't exist: it adds `1` only if a saved ATB block already shows a Google font, so sites updated from earlier versions look the same; otherwise `0` (every new site). Scan: IDs of posts (not revisions, trash or auto-drafts) whose content contains `<!-- wp:atb/animated-text`, then `parse_blocks()` (incl. inner blocks) and the `widget_block` option. A block counts when its main `typography.fontFamily` is set and not `Default` and `isUploadFont` isn't `false` (same rule as bpl-tools `getTypoCSS()`, which prints the import for the main typography only). Direct query has a `phpcs:ignore` (one-time).
- `printEditorGoogleFonts()`: editor flag; `settingsUrl` (`edit.php?post_type=animated-text-block&page=atb_demo_page#/settings`) only while off and only for `manage_options` users. `onInit()` adds `window.animatedTextBlockGoogleFonts = {enabled}` before `atb-animated-text-view-script`. Where it's missing (dashboard preview) Google Fonts are off.
- `saveGoogleFonts()`: POST `nonce` (`animated_text_block_save_google_fonts`, else 403), `manage_options` (else 403), `enabled` `'true'|'1'`.
- Dashboard data adds `googleFonts`, `googleFontsNonce`.

### AJAX `animated_text_block_save_uninstall_option` — removed 2026-12-10
With the "Delete plugin data on uninstall" setting: the hook, `saveUninstallOption()` and the `deleteDataOnUninstall` / `uninstallNonce` dashboard data are gone. The action now returns WordPress's default `0` (HTTP 400). The options `animated_text_block_delete_data_on_uninstall` and legacy `atbDeleteDataOnUninstall` are no longer read, written or deleted.

### Plugin action links `animated_text_block_plugin_action_links()` (named `atbpluginActionLinks()` before 2026-12-06; renamed for the Plugin Check prefix rule)
- "Upgrade to Pro" → `https://bplugins.com/products/animated-text-block/pricing/?utm_source=admin&utm_medium=plugins` (new tab). Always shown (the BFCM deal link branch was removed on 2026-12-06).

## Deal page and promo banner — removed 2026-12-06
`includes/admin/Deal.php` (`ATB\Admin\Deal`, submenu `atb-deal`), `includes/class-atb-promo-banner.php` (`atb_PromoBanner`) and the banner icon `assets/images/icon.svg` were deleted, with the `#atbDeal` mount and `dealPageInfo` in the dashboard JS. Browsers that dismissed the banner may still hold the localStorage key `atb_promo_banner_dismissed_permanent`; it is harmless and nothing reads it.

## `uninstall.php` — removed 2026-12-10
The file (added 2026-12-05) deleted the shortcode posts and the plugin options on plugin delete, only when the Dashboard setting was on and Pro was not installed. On user request it was removed with the setting. Deleting the plugin now runs no code (`is_uninstallable_plugin()` is false) and keeps all data, as before 1.2.9's setting existed. The Danger Zone is gone from the Settings page.

## `vendor/freemius-lite` — removed 2026-12-06
The whole SDK folder (`vendor/`) was deleted, with the opt-in screen/modal, admin notice, telemetry and AJAX handlers it added. Its old DB options stay in existing sites' databases untouched (user decision).
