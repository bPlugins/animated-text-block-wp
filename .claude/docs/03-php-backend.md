# 03 — PHP Backend

## `plugin.php`
### Header
`Plugin Name: Animated Text Block`, `Version: 1.2.9`, `Requires at least: 6.5`, `Requires PHP: 7.1` (added 2026-12-05; same values as `readme.txt`), `Text Domain: animated-text-block`, `@fs_free_only, /vendor/freemius-lite` (Freemius deploy tag: strip freemius-lite from premium build).

### Bootstrap order
1. `ABSPATH` guard.
1b. PHP guard (2026-12-05): if `PHP_VERSION < 7.1`, hook an escaped `admin_notices` message ("requires PHP 7.1 … not loaded", users with `activate_plugins` only) and `return`. Nothing else, including the SDK, which uses 7.1 syntax, is loaded, so PHP 7.0 never fatals.
2. If `atb_fs()` already exists (another copy — e.g. Pro — loaded first): `atb_fs()->set_basename(true, __FILE__)` → deactivates the free/pro duplicate; nothing else loads.
3. Else define constants:
   - `ATB_VERSION` — `time()` when `HTTP_HOST === 'localhost'` (cache busting in dev), otherwise `'1.2.9'`.
   - `ATB_DIR_URL`, `ATB_DIR_PATH`.
4. `atb_fs()` helper → requires `vendor/freemius-lite/start.php` → `fs_lite_dynamic_init($atbConfig)`; fires `do_action('atb_fs_loaded')`.
   - Config: id `17879`, slug `animated-text-block`, premium_slug `animated-text-block-pro`, public key `pk_64045f2c4e13c86dc40f805c6062b`, `is_premium false`, has paid plans, 7-day trial (no payment), menu slug `edit.php?post_type=animated-text-block`, first-path `...&page=atb_demo_page`, support false.
   - If the real Freemius SDK (`fs_dynamic_init`) exists it's used instead.
5. `class ATBPlugin` (guarded by `class_exists`) → `new ATBPlugin()`.
6. `require_once includes/admin/Deal.php` and `includes/class-atb-promo-banner.php`.
7. `atbpluginActionLinks()` filter on `plugin_action_links_{basename}`.

### `ATBPlugin` hooks (constructor)
| Hook | Method | Purpose |
|---|---|---|
| `enqueue_block_assets` | `enqueueBlockAssets()` | Registers style `animate` (public/css/animate.min.css, v4.1.1) and script `textillate` (public/js/jquery.textillate.min.js, deps `jquery`, footer). Referenced by handle from block.json. |
| `init` | `onInit()` | `register_block_type(__DIR__ . '/build')` |
| `admin_menu` | `addSubmenu()` | Submenu "Help & Demos" (`atb_demo_page`, cap `manage_options`) under the CPT menu |
| `admin_enqueue_scripts` | `adminEnqueueScripts()` | See below |
| `wp_ajax_atbSaveUninstallOption` | `atbSaveUninstallOption()` | Saves dashboard Settings toggle |
| `init` | `atb_animated_text_block_post_type()` | Registers CPT |
| shortcode `animated-text` | `atb_shortcode_handler()` | Renders a CPT post's block |
| `manage_animated-text-block_posts_columns` | `animatedTextManageColumns()` | Adds "ShortCode" column before Date |
| `manage_animated-text-block_posts_custom_column` | `animatedTextManageCustomColumns()` | Prints click-to-copy input `[animated-text id=ID]` calling `copyBPlAdminShortcode(ID)` |

### Custom post type `animated-text-block`
- Labels: menu "Animated Text", all_items "ShortCode Generator", add_new "Add New ShortCode", edit_item "Edit Animated".
- `public => false`, `show_ui => true`, `show_in_rest => true` (needed for block editor).
- `menu_icon`: inline SVG (white version of block icon) base64 data-URI.
- `template => [['atb/animated-text']]`, `template_lock => 'all'` → each post holds exactly one block.

### Shortcode `[animated-text id="X"]` — `atb_shortcode_handler($atts)`
1. `shortcode_atts(['id'=>0])`, `absint`.
2. Return `''` unless the post exists AND `post_type === 'animated-text-block'` (security fix 1.2.7).
3. Password protected → `get_the_password_form($post)`.
4. By status:
   - `publish` → `canReadPublishedPost()` then render.
   - `private` → needs `read_private_posts`.
   - `draft` / `pending` / `future` → needs `edit_post` on that id.
   - anything else → `''`.
5. `canReadPublishedPost($post)`: allowed if `current_user_can('read_post', ID)`; if the user has the generic read cap but was refused → restricted → false; if logged out (no read cap) → allowed only when `map_meta_cap('read_post', …)` equals `[read cap]` (i.e. no plugin added stricter caps).
6. `displayContent($post)` → `render_block(parse_blocks($post->post_content)[0])`.
- `renderTemplate($content)` is an identical unused helper.

### `adminEnqueueScripts()`
- On any screen whose `post_type === 'animated-text-block'`: enqueue `shortcode-style` (build/shortcode-style.css) + `shortcode-js` (build/shortcode-js.js).
- Always registers (not enqueues): `atb-view` script (build/view.js, deps react/react-dom), `fontAwesome` style, `atb-view` style (build/view.css, dep fontAwesome).
- On `animated-text-block_page_atb_demo_page` or `animated-text-block_page_atb-deal`:
  - `fs` script (assets/js/fs.js, ver = filemtime) — Freemius checkout.
  - `atb-dashboard-help` style (build/dashboard.css, dep `atb-view`) + script (build/dashboard.js, deps react, wp-api, react-dom, wp-components, fs, wp-util), `wp_set_script_translations(..., 'animated-text-block', languages/)`.

### Dashboard page `atb_render_demo_page()`
Prints `<div id="atbDashboard" data-info='{json}'>` with: `version`, `licenseActiveNonce` (nonce `bPlLicenseActivation`), `adminUrl`, `deleteDataOnUninstall` (option `atbDeleteDataOnUninstall`), `uninstallNonce` (nonce `atb_save_uninstall_option`).

### AJAX `atbSaveUninstallOption`
POST `nonce` (verify `atb_save_uninstall_option`, else 403), cap `manage_options` (else 403), `enabled` = `'true'|'1'` → `update_option('atbDeleteDataOnUninstall', bool)`; JSON success `{enabled, message}`. Contract matches `bpl-tools/Admin/Settings` (`useWPAjax`).
> ⚠ No uninstall routine reads this option (see known issues).

### Plugin action links `atbpluginActionLinks()`
- While `Deal::isActive()`: red bold link "Get Pro Now and Save {45%} in this BFCM!" → Deal page.
- Otherwise: "Upgrade to Pro" → `https://bplugins.com/products/animated-text-block/pricing/?utm_source=admin&utm_medium=plugins` (new tab).
- Freemius-lite also adds its own opt-in link.

## `includes/admin/Deal.php` — `ATB\Admin\Deal`
Constants: `SLUG='atb-deal'`, `PARENT='edit.php?post_type=animated-text-block'`, `END='2026-12-07 23:59:59 UTC'`, `DISCOUNT=45`, `UP_TO=0` (set > DISCOUNT for "up to X%" lifetime mode), `COUPON='BFCM2026'`.
Static helpers: `endTime()`, `isActive()` (not past END and not `atb_fs()->can_use_premium_code()`), `isUpTo()`, `offText()` ("45%" / "up to 60%"), `url()` (admin URL of the page).
`adminMenu()` (priority 20) adds submenu "Black Friday" + purple badge "45% OFF". `renderPage()` prints `<div id='atbDeal' data-info='{version,endTime(ms),discount,upTo,coupon,dashboardUrl}'>`, rendered by bpl-tools `DealPage` in dashboard.js.
To run a future sale: update END/DISCOUNT/COUPON (and `utm_campaign` in `dashboard/utils/data.js` `dealPageInfo`).

## `includes/class-atb-promo-banner.php` — `atb_PromoBanner`
- Hooks: `admin_notices` → `render()`, `admin_head` → `enqueue_styles()` (inline `<style>`), `admin_footer` → `enqueue_scripts()` (inline `<script>`).
- `should_skip()`: skip if Deal inactive, if not a plugin screen (`is_plugin_screen()`: screen id/base contains `animated-text-block`, post_type matches, or the current page slug contains `atb`), or on the deal page itself.
- `current_page()` (2026-12-05) reads the page slug from the `$plugin_page` global that `wp-admin/admin.php` sets from `?page=`, so the class doesn't read `$_GET`. It is the same value, and it removed the Plugin Check NonceVerification warnings.
- Banner: brand ribbon (icon bundled at `assets/images/icon.svg`, the same artwork as the WP.org icon, since 2026-12-05; it was `https://ps.w.org/…/icon.svg`, which Plugin Check flagged as offloaded content), headline "…Biggest Black Friday Sale Is Live – Save 45%!", 4 feature chips, CTA "Unlock PRO Features →" → Deal page, dismiss ×.
- Dismissal stored in **browser localStorage** key `atb_promo_banner_dismissed_permanent` (constant `DISMISSED_KEY`), not user meta.

## `uninstall.php` (added 2026-12-05)
WordPress runs this file instead of loading the plugin when the plugin is deleted. Because this file exists, the SDK's `register_uninstall_hook` callback is no longer used.
1. `atb_uninstall_send_event()` sends the SDK uninstall event; the SDK itself checks opt-in, so only opted-in sites send it.
   - It loads `vendor/freemius-lite/require.php` only when no `FSActivate`/`FS_Lite` class is loaded yet.
   - It needs `FSActivate::uninstall_event()`, builds an instance with `{id 17879, slug animated-text-block}`, and wraps everything in `try/catch \Throwable`.
   - It is skipped below PHP 7.1.
2. Data deletion runs only if `atbDeleteDataOnUninstall` is on (set in Dashboard > Settings; the default is off, so data is kept), and only when `animated-text-block-pro/plugin.php` isn't installed, because Pro shares the post type and options. On multisite it runs for every site. It deletes:
   - all `animated-text-block` CPT posts in every status, including trash and auto-draft, with meta and revisions
   - the options `atbDeleteDataOnUninstall`, `animated-text-block-opt_in`, `-info-check`, `-marketing-allowed` and `-redirect`
   - this slug's `plugin_data`/`sites`/`admin_notices` entries inside the shared `fs_lite_accounts`
3. It never touches posts that contain the block, other products' SDK data, or the shared `unique_id`.

## `vendor/freemius-lite` (SDK v2.1.3)
bPlugins' own lightweight Freemius replacement: `BPluginsFSLite` (`can_use_premium_code()` → `is_premium()` → `$this->lc->isPipe`), `FSActivate` (opt-in screen/modal, admin notice, AJAX `fs_init`, `bsdk_fetch_info_17879`, `fs_notice_dismiss_animated-text-block`, activation/deactivation telemetry, uninstall hook that sends an event for opted-in sites only), options `{prefix}-opt_in`, `{prefix}-info-check`, `{prefix}-marketing-allowed`, `{prefix}-redirect`, `fs_lite_accounts`. Normally don't edit, because it's vendor code shared across bPlugins products. Local changes made 2026-12-05 (technical issues fix), which should also go upstream:
- ABSPATH guard at the top of `start.php`, `inc/Base/FS_Lite.php`, `FSActivate.php` and `Freemius_Lite.php`.
- `start.php`: `throw $th;`, which before threw a string.
- `Freemius_Lite`: declares `private $api_endpoint;`.
- `FSActivate`:
  - `get_pending_notice()`. `fs_admin_notice()` prints the `.fs_notice_board` only when this plugin has an `activation_pending` notice, and `enqueue_assets()` loads `admin-notice.js` only then. Opt-in JS/CSS stay on `plugins.php` and the opt-in page only.
  - `initialize_opt_in()` prints its inline script only when `bsdk-opt-in` is enqueued.
  - Deactivation and uninstall use `self::FS_VERSION` (was the undefined `$this->fs_version`).
  - `_uninstall_plugin()` is `static`. WordPress calls it statically, which used to be a fatal error on delete for opted-in sites. It looks up the instance in `self::$uninstall_instances[basename]` (set in the constructor) via `current_filter()` and calls `uninstall_event()`.
